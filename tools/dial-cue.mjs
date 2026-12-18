// Resume with one second on the patch clock. Opening a dial must not spend it.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/dial-cue',url='http://localhost/play'
const save=(await readFile('docs/evidence/patch-water/before.json','utf8')).trim()
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  for(const [width,height,scale,pointer] of [[1440,900,120,true],[1920,1080,100,false],[1920,1080,150,true]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:save}]}
    ]}})
    p.setDefaultTimeout(10000)
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const use=sel=>pointer?p.locator(sel).click():p.locator(sel).press('Enter')
    const read=()=>p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,task:document.querySelector('#crewTask').innerText,
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value)
    }))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await use('#continueCareer')
    await p.waitForSelector('#game.patrolShell [data-act=pause].active')
    const start=await read()
    assert.match(start.task,/Decide in 1s/)
    for(const view of ['chart','exterior']){
      if(view==='exterior'){
        await use('[data-act=external]:visible')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      const cue=p.locator('#helm .helmIdentity')
      const info=await cue.evaluate(el=>{
        const r=el.getBoundingClientRect(),center=document.querySelector('#centerSable').getBoundingClientRect()
        const style=getComputedStyle(el,'::after')
        return {mode:el.innerText,cue:style.content,visible:style.visibility,clearance:center.width?center.left-r.right:null}
      })
      if(view==='exterior'){
        const mast=await p.locator('#mastBank').boundingBox()
        const crew=await p.locator('#crewCall').boundingBox()
        info.mastGap=crew.y-mast.y-mast.height
        assert.ok(info.mastGap>=8)
        assert.ok(crew.y+crew.height<height-180)
      }
      console.log(scale,view,info)
      await p.screenshot({path:out+'/'+scale+'-'+view+'.jpg',quality:90})
      report.runs.push({width,height,scale,pointer,view,start,info})
      assert.match(info.mode,/Sable · Manual/i)
      assert.equal(info.cue,'"Select a dial"')
      assert.equal(info.visible,'visible')
      if(view==='chart'){
        assert.ok(info.clearance>0)
        await p.locator('#centerSable').click({trial:true})
      }
      for(const key of ['heading','speed','depth']){
        const id='#'+key+'Edit'
        assert.match(await p.getAttribute(id,'aria-description'),/Open Sable/)
        await use(id)
        assert.equal(await p.getAttribute(id,'aria-expanded'),'true')
        assert.equal(await cue.evaluate(el=>getComputedStyle(el,'::after').visibility),'hidden')
        await p.keyboard.press('Escape')
        assert.equal(await p.getAttribute(id,'aria-expanded'),'false')
        assert.deepEqual(await read(),start)
      }
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),save)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
