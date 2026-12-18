// #73 #397. Carry a prepared Kelda order through mid-travel Continue and ten lens visits.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/patrol-scope'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
function until(t){while(s.time<t){step(s);respond(s)}}
order(s,'depth',14)
record(inputs,s,'depth',14)
assert.ok(order(s,'survey','Sonar'))
record(inputs,s,'survey','Sonar')
until(12)
s.battle.selected='C05'
record(inputs,s,'select','C05')
assert.ok(order(s,'prepare','heavy'))
record(inputs,s,'prepare','heavy')
until(36)
assert.equal(s.depth,14)
assert.equal(s.battle.prepared.readyAt,36)
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
const report={sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const row={width,height,scale,visits:0}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:store.raw}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').click()
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  async function advance(){
    for(let i=0;i<2;i++){
      if(await p.isVisible(paused))await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(paused))await use('[data-act=pause]')
  }
  async function chart(time){
    await p.clock.fastForward(100)
    assert.ok(await p.isVisible(paused))
    assert.ok(!await p.isVisible('#game.scoping'))
    assert.equal(await p.innerText('#clock'),'00:'+time)
    const helm=await p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    const weapon=await p.innerText('#ownWeapons')
    assert.match(weapon,/Kelda/i)
    if(row.start)assert.deepEqual(helm,row.start.helm)
    return {helm,weapon,mast:await p.innerText('#mastStatus')}
  }
  async function save(time){
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,[...inputs,[36,'mast',true]])
    assert.equal(state.time,time)
    assert.equal(state.depth,14)
    assert.equal(state.battle.selected,'C05')
    assert.deepEqual(state.battle.prepared,s.battle.prepared)
    assert.equal(state.battle.ammo,6)
    return hash(raw)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    row.start=await chart(36)
    await use('#mastToggle')
    await advance()
    row.travel=await chart(38)
    assert.ok(!await p.isVisible('#scopeEnter:enabled'))
    row.midSave=await save(38)
    await p.reload()
    await use('#continueCareer')
    row.restored=await chart(38)
    assert.deepEqual(row.restored,row.travel)
    await advance()
    row.ready=await chart(40)
    await shot('default')
    for(let n=0;n<10;n++){
      await use('#scopeEnter')
      await p.waitForSelector('#game.scoping')
      await p.clock.fastForward(200)
      if(!n){
        row.lens=await p.innerText('#scopeReading')
        await shot('lens')
        await use('#scopeZoomIn')
        await p.clock.fastForward(100)
        row.zoom=await p.innerText('#scopeReading')
        assert.notEqual(row.zoom,row.lens)
        await use('#scopeRight')
        await p.clock.fastForward(100)
        row.right=await p.innerText('#scopeReading')
        assert.notEqual(row.right,row.zoom)
        await shot('right')
      }
      if(n%2)await p.keyboard.press('Escape')
      else await use('#scopeExit')
      await p.waitForSelector('#game.scoping',{state:'detached'})
      assert.deepEqual(await chart(40),row.ready)
      row.visits++
    }
    row.finalSave=await save(40)
    await use('#continueCareer')
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior')
    await p.clock.fastForward(200)
    await p.keyboard.press('g')
    assert.equal(await p.getAttribute('[data-act=pinCamera]','aria-pressed'),'true','pin acquired')
    for(let i=0;i<10;i++){
      await p.keyboard.press('f')
      assert.ok(await p.isVisible('#game.scoping'))
      await p.keyboard.press('ArrowLeft')
      await p.keyboard.press('f')
      assert.ok(await p.isVisible('#game.exterior:not(.scoping)'))
      assert.equal(await p.getAttribute('[data-act=pinCamera]','aria-pressed'),'true')
    }
    row.pinnedReturns=10
    await p.keyboard.press('v')
    await use('#scopeEnter')
    await use('#depthEdit')
    await use('[data-shift="1"]')
    await use('[data-commit]')
    assert.equal(await p.inputValue('#depth'),'15')
    await advance()
    assert.ok(await p.isVisible('#game:not(.scoping):not(.exterior)'))
    row.dive=await p.innerText('#mastStatus')
    assert.match(row.dive,/Lowering/)
    await use('#scopeDepth')
    assert.equal(await p.inputValue('#depth'),'14')
    console.log(row)
  }catch(e){row.error=e.message;await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
