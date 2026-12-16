// npm run build && npm run offline && OUT=/tmp/crossing-live node tools/crossing-watch.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const out=process.env.OUT||'results/crossing-watch'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,names,
  limits:'Paused chart, seven other vessels and Skeld site. Five historical Visual reports, not simultaneous alerts. Canvas draw and center hit checks cannot establish full text legibility.',
  runs:[],errors:[]}

async function check(viewport){
  const url='http://localhost/play'
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:fixture}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Observe only public map captions, never the underlying simulation.
  await p.addInitScript(names=>{
    const proto=CanvasRenderingContext2D.prototype
    const {setTransform,fillText}=proto
    window.labels=[]
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.labels=[]
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'){
        const name=names.find(n=>text===n||text.startsWith(n+' '))
        if(name){
          const m=this.measureText(text)
          const point=this.getTransform().transformPoint(new DOMPoint(
            x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
            y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2))
          window.labels.push({name,text,x:point.x,y:point.y})
        }
      }
      return fillText.call(this,text,x,y,...args)
    }
  },[...names,'SABLE'])
  const run={viewport,states:{}}
  report.runs.push(run)
  async function capture(stage){
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+viewport.width+'-'+stage+'.jpg',quality:88})
    const controls=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText.split(' ')[0],
      paused:!!document.querySelector('[data-act=pause].active'),
      rate:document.querySelector('[data-rate].active')?.dataset.rate,
      orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value))
    }))
    run.states[stage]=controls
    assert.deepEqual(controls,{clock:'03:24',paused:true,rate:'1',orders:[36,0,38]},stage)
  }
  async function measure(stage){
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await capture(stage)
    const labels=await p.locator('#map').evaluate(el=>{
      const r=el.getBoundingClientRect()
      return window.labels.map(({name,text,x,y})=>{
        x=r.left+el.clientLeft+x*el.clientWidth/el.width
        y=r.top+el.clientTop+y*el.clientHeight/el.height
        return {name,text,x,y,hit:document.elementFromPoint(x,y)===el}
      })
    })
    const missing=names.filter(n=>!labels.some(l=>l.name===n))
    const blocked=labels.filter(l=>!l.hit).map(l=>l.name)
    run[stage]={labels,missing,blocked}
    console.log(viewport.width,stage,{missing,blocked})
    assert.deepEqual(missing,[])
    assert.deepEqual(blocked,[])
    assert.ok(labels.some(l=>l.name==='SABLE'))
    return labels
  }
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('[data-act=pause].active')
    if(await p.locator('#game.patrolShell').count()){
      await p.click('#patrolTaskNow')
      assert.match(await p.innerText('#orderDetails'),/Patrol 116:36 left/)
      await p.keyboard.press('Escape')
    }else assert.equal(await p.innerText('#clock'),'03:24 / 120:00')
  const labels=await measure('chart')
  const civilian=['PUFFIN','BERGEN','FJORD'].map(name=>labels.find(l=>l.name===name&&l.hit)).find(Boolean)
  assert.ok(civilian,'No civilian caption to inspect')
  await p.mouse.click(civilian.x,civilian.y)
  await p.waitForSelector('#convoySheet:visible')
  run.clicked=civilian.name
  run.inspection=await p.innerText('#memberReport')
  await capture('inspection')
  assert.ok(run.inspection.toUpperCase().startsWith(civilian.name+' ·'),run.inspection)
  await p.click('#convoySheet [data-act=close]')
  await p.keyboard.press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  await capture('exterior')
  await p.keyboard.press('k')
  await p.waitForSelector('#allLog:visible')
  run.history=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(row=>[Number(row.dataset.time),row.innerText]))
  await capture('watch')
  await p.click('#allLog [data-time="12"]')
  await capture('review')
  assert.equal(await p.inputValue('#logClock'),'12')
  assert.equal(await p.textContent('#watchAge'),'03:12 earlier')
  assert.equal(await p.innerText('#panel [data-act=close]'),'Back to 03:24 · Stay paused')
  assert.deepEqual(run.history.filter(([,line])=>/^Visual · .* reported$/.test(line)).map(([time])=>time),[204,120,96,72,12])
  await p.keyboard.press('Escape')
  await p.waitForSelector('#allLog',{state:'hidden'})
  await p.waitForSelector('#game.exterior #sea:visible')
  await p.keyboard.press('v')
  const back=await measure('returned')
  const same=back.find(l=>l.name===civilian.name)
  assert.deepEqual([same.x,same.y],[civilian.x,civilian.y])
  // A report is inspection only. Follow is an explicit camera change.
  await p.mouse.click(same.x,same.y)
  await p.waitForSelector('#convoySheet:visible')
  assert.match(await p.innerText('#cameraName'),/Sable/i)
  await p.click('#convoySheet [data-act=followCivilian]')
  await p.waitForSelector('#game.exterior #sea:visible')
  await capture('following')
  await p.keyboard.press('k')
  await p.waitForSelector('#allLog:visible')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#allLog',{state:'hidden'})
  await p.keyboard.press('i')
  await p.waitForSelector('#convoySheet:visible')
  run.followed=await p.innerText('#cameraName')
  assert.ok(run.followed.toUpperCase().includes(civilian.name),run.followed)
  await p.click('#convoySheet [data-act=close]')
  await p.keyboard.press('Home')
  await p.keyboard.press('i')
  await p.waitForSelector('#convoySheet:visible')
  run.returnedCamera=await p.innerText('#cameraName')
  assert.match(run.returnedCamera,/Sable/i)
  await p.click('#convoySheet [data-act=close]')
  await capture('home')
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),fixture)
  await p.context().close()
}
try{
  for(const viewport of [{width:1440,height:900},{width:1280,height:720}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.interactionPassed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
