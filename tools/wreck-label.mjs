// #457. Trace the visible plot through impact, selection and expiry.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/wreck-label',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
async function run(width,height,scale){
  const raw=await readFile('docs/evidence/withdrawal-credit/raider-out-end.json','utf8')
  const row={width,height,scale,original:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1920?p.click(q):p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const {setTransform,fillText}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.plot=[]
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/WRECK|KELDA|TERN|IMPACT|SABLE/.test(text))
        window.plot.push({text,x,y,width:this.measureText(text).width})
      return fillText.call(this,text,x,y,...args)
    }
  })
  const pause='#top [data-act=pause]'
  async function advance(time){
    while(await p.innerText('#clock')!==time){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      assert.ok(await p.innerText('#clock')<=time)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function inspect(stage,time){
    assert.equal(await p.innerText('#clock'),time)
    await shot(stage)
    const labels=row[stage]=await p.evaluate(()=>window.plot)
    console.log(width,stage,labels.map(a=>a.text))
    const wrecks=labels.filter(a=>a.text.includes('WRECK'))
    const expired=time==='03:12'
    assert.deepEqual(wrecks.map(a=>a.text),expired?[]:[baseline?'WRECK':'KELDA · WRECK'])
    assert.equal(labels.some(a=>a.text.includes('IMPACT')),time==='02:53')
    assert.ok(labels.some(a=>a.text.startsWith('TERN')))
    if(expired)assert.ok(!labels.some(a=>a.text.includes('KELDA')))
    for(const a of wrecks){
      assert.ok(a.x>0&&a.x+a.width<width)
      for(const b of labels)if(b!==a)assert.ok(Math.abs(a.y-b.y)>=18||a.x+a.width<b.x||b.x+b.width<a.x)
    }
  }
  try{
    const epoch=new Date('2026-01-01')
    await p.clock.install({time:epoch})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+epoch+60000))
    await use('#continueCareer')
    await inspect('impact','02:53')
    await use('#contactToggle')
    await use('#unitList [data-unit=C06]')
    await use('#ownWeapons')
    await inspect('tern','02:53')
    await use('#closeWeapons')
    await use('#deskClose')
    await advance('02:59')
    await inspect('clear','02:59')
    await advance('03:12')
    await inspect('expired','03:12')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    const replay=value=>loadCaptain({getItem:()=>value}).replay
    assert.deepEqual(replay(saved).inputs,[...replay(raw).inputs,[173,'select','C06']])
    await p.reload()
    await use('#continueCareer')
    await inspect('continued','03:12')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])await run(...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
