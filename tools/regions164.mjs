import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core164/regions'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const report={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),regions:[],errors:[]}
try{
 for(const i of [2,0,1,3]){
  const p=await browser.newPage({viewport})
  try{
    p.setDefaultTimeout(30000)
    p.on('pageerror',e=>report.errors.push([i,e.message]))
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype,fill=proto.fillText
      window.chartText=new Set()
      proto.fillText=function(t,...args){if(this.canvas.id==='map')window.chartText.add(t);return fill.call(this,t,...args)}
    })
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.goto('http://localhost/play')
    await p.clock.pauseAt(new Date(+now+60000))
    const tick=ms=>p.clock.fastForward(ms)
    async function click(selector){
      const el=p.locator(selector+':visible')
      const r=await el.boundingBox()
      assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      await p.mouse.move(2,2)
      await tick(125)
    }
    const shot=async name=>{
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.screenshot({path:out+'/'+i+'-'+name+'.jpg',quality:77})
    }
    const act=key=>click('[data-act='+key+']')
    await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
    await p.reload()
    await act('planner')
    await p.fill('#encounterNumber','1987')
    await click('[data-helm=manual]')
    await click('#areaMap')
    await click('[data-area="'+i+'"]')
    const coast=await p.innerText('#areaSheet h3:first-child')
    await click('#sailArea')
    const selection=await p.innerText('#areaMap')
    await act('launchPlan')
    await act('chart')
    await tick(1000)
    if(process.env.PROFILE){await click('#toggleAhead');assert.ok(await p.isVisible('#aheadGraph svg'))}
    await shot('chart')
    const depth=await p.innerText('#depthVal')
    const helm=await p.innerText('#helmColumn')
    assert.equal(await p.innerText('#mission').then(s=>s.toLowerCase()),selection.split(' · ')[0].toLowerCase())
    await p.evaluate(()=>window.chartText.clear())
    await act('coast')
    await shot('overview')
    const texts=await p.evaluate(()=>[...window.chartText])
    const log={i,coast,selection,depth,helm,matched:texts.includes(coast.toUpperCase())}
    console.log(log)
    report.regions.push(log)
    if(!log.matched)console.log(texts.slice(-12))
  }catch(e){report.errors.push([i,e.message]);console.log(i,e.message)}
  finally{await p.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2))}
 }
 assert.deepEqual(report.errors,[])
 assert.ok(report.regions.every(r=>r.matched))
}finally{await browser.close()}
