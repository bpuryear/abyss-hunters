// #457. Trace the visible plot through impact, selection and expiry.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/wreck-label',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const dense=process.argv.includes('--dense')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={dense,baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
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
      if(this.canvas.id==='map'&&/WRECK|KELDA|TERN|IMPACT|SABLE| names/.test(text))
        window.plot.push({text,x,y,width:this.measureText(text).width})
      return fillText.call(this,text,x,y,...args)
    }
  })
  const pause='#top [data-act=pause]'
  async function advance(time){
    for(let ticks=0;await p.innerText('#clock')!==time;ticks++){
      assert.ok(ticks<20,'clock did not advance')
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
    assert.deepEqual(wrecks.map(a=>a.text),expired?[]:[baseline&&!dense?'WRECK':'KELDA · WRECK'])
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
    if(dense){
      await p.focus('#map')
      for(let i=1;i<=3;i++){
        await p.keyboard.press('Minus')
        await p.clock.runFor(80)
        await shot('zoom'+i)
        const labels=row['zoom'+i]=await p.evaluate(()=>window.plot)
        console.log(width,i,labels.map(a=>a.text))
        const grouped=i>=(width===1440?2:3)
        const tern=labels.find(a=>a.text.startsWith('TERN'))
        const wreck=labels.find(a=>a.text==='KELDA · WRECK')
        assert.ok(tern&&labels.some(a=>a.text==='TORPEDO · IMPACT'))
        assert.equal(!!wreck,!baseline||!grouped)
        if(!grouped)continue
        assert.ok(labels.some(a=>a.text==='2 names'&&a.x===tern.x&&Math.abs(tern.y-a.y-18)<.01))
        if(wreck)assert.ok(wreck.x===tern.x&&Math.abs(wreck.y-tern.y-18)<.01)
      }
      // Check that the bottom row is also part of the Names hit area.
      const bottom=row.zoom3.find(a=>baseline?a.text.startsWith('TERN'):a.text==='KELDA · WRECK')
      const map=await p.locator('#map').boundingBox()
      await p.mouse.click(map.x+bottom.x+bottom.width/2,map.y+bottom.y-5)
      await p.clock.runFor(80)
      await shot('names')
      const rows=p.locator('#patrolDesk[data-page=Names] #unitList [data-unit]:visible')
      row.names=await rows.evaluateAll(els=>els.map(el=>el.dataset.unit).sort())
      assert.deepEqual(row.names,['C05','C06'])
      assert.equal(await p.getAttribute('#unitList [data-unit=C06]','aria-pressed'),'true')
      await p.keyboard.press('Escape')
      await p.focus('#map')
      for(let i=0;i<3;i++)await p.keyboard.press('Equal')
      await p.clock.runFor(80)
    }
    if(await p.isVisible('#closeWeapons'))await use('#closeWeapons')
    if(await p.isVisible('#deskClose'))await use('#deskClose')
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
