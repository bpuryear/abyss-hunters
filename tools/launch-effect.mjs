// #397. Choose the other listed enemy from Sable's own weapons station.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {warReport} from '../war-patrol.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/launch-effect',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const s=startCareerPatrol('wolf')
assert.ok(order(s,'survey','Sonar'))
while(s.time<12){step(s);respond(s)}
let raw=null
const store={getItem:()=>raw,setItem:(_,value)=>raw=value}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar']],null,store).ok)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale){
  const run={width,height,scale},prefix=out+'/'+width+'-'
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=async selector=>{
    const el=p.locator(selector+':visible')
    assert.ok(await el.isEnabled(),selector)
    if(width===1920)return el.press('Enter')
    const {x,y,width:w,height:h}=await el.boundingBox()
    assert.ok(await el.evaluate(n=>{
      const r=n.getBoundingClientRect()
      return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selector)
    await p.mouse.click(x+w/2,y+h/2)
  }
  const pause='[data-act=pause]'
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function sample(name){
    await p.clock.fastForward(100)
    const data=run[name]=await p.evaluate(()=>{
      const read=sel=>document.querySelector(sel).innerText
      return {time:read('#clock'),task:read('#patrolTaskNow'),helm:read('.helmIdentity'),
        rounds:[...document.querySelectorAll('#tubePanel [data-act^=prepare]:enabled:not([hidden])')].map(b=>b.innerText),
        overflow:document.querySelector('#weaponDrawer').scrollHeight-document.querySelector('#weaponDrawer').clientHeight,
        target:read('#weaponTarget'),note:read('#tubeNote'),stock:read('#tubeStatus'),cost:read('#launchCost')}
    })
    console.log(width,name,data)
    await p.screenshot({path:prefix+name+'.jpg',quality:90})
    assert.match(data.helm,/Sable · Manual/i)
    assert.match(data.task,/Sink Petrel/i)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#ownWeapons')
    await use('#contactToggle')
    await use('[data-unit=C05]')
    await sample('selected')
    if(process.argv.includes('--exterior-repeat')){
      const {exteriorRepeat}=await import('./exterior-repeat.mjs')
      return await exteriorRepeat(p,use,run,prefix,baseline)
    }
    if(!baseline){
      assert.match(run.selected.note,/Two hits with Single sink Kelda. VLS can replace one.*Prep waits for resume. Launch manually/)
      assert.equal(run.selected.overflow,0)
      assert.deepEqual(run.selected.rounds.map(label=>label.match(/(Damage|Sink) on hit$/)?.[0]),['Damage on hit','Sink on hit','Damage on hit'])
    }
    if(process.argv.includes('--repeat')){
      const {oneOrder}=await import('./one-order.mjs')
      await oneOrder(p,width,use,run,'C05',()=>sample('repeat'))
      return run.released.hash
    }
    for(const round of [1,2]){
      await use('[data-act=prepareSingle]')
      await advance(4)
      const stage=round===1?'ready':'followup'
      await sample(stage)
      const effect=baseline?'':round===1?' · A hit would leave Kelda damaged and afloat':' · A hit would sink Kelda'
      assert.equal(run[stage].cost,'Launch uses 1 torpedo'+effect)
      if(round===1){
        if(!await p.isVisible('#unitList'))await use('#contactToggle')
        await use('[data-unit=P8]')
        await sample('traffic')
        assert.match(run.traffic.target,baseline?/Order · Kelda · Secondary target/:/Target · Kelda · Secondary target/)
        assert.equal(run.traffic.cost,run.ready.cost)
        assert.ok(!await p.isVisible('[data-act=fire]'))
        await use('[data-act=preparedContact]')
      }
      await use('[data-act=fire]')
      assert.equal(await p.textContent('#launchCost'),'')
      await advance(36)
      await sample(round===1?'damaged':'sunk')
    }
    if(!baseline){
      assert.equal(run.damaged.overflow,0)
      assert.equal(run.damaged.rounds.length,3)
      assert.ok(run.damaged.rounds.every(label=>label.endsWith('Sink on hit')))
    }
    assert.equal(run.sunk.time,'01:32')
    assert.match(run.damaged.task,/Depth charges in 00:54/i)
    assert.doesNotMatch(run.sunk.task,/Counterstrike|Depth charges/i)
    if(await p.isVisible('#deskClose'))await use('#deskClose')
    if(await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    const state=loadCaptain({getItem:()=>saved}).replay.state
    assert.equal(state.battle.secured,undefined)
    assert.equal(state.battle.ammo,4)
    assert.deepEqual(warReport(state).sunk,['C05'])
    await writeFile(prefix+'sunk.json',saved+'\n')
    await p.reload()
    await use('#continueCareer')
    await sample('restored')
    assert.deepEqual(run.restored.task,run.sunk.task)
    return saved
  }catch(e){
    await p.screenshot({path:prefix+'failure.jpg'})
    throw e
  }finally{await p.close()}
}
try{
  assert.equal(await play(1440,900,120),await play(1920,1080,150))
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
