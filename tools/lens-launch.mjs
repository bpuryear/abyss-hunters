// #73 #397. Launch at periscope depth, follow the shot and recover the lens.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/lens-launch'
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
assert.ok(order(s,'mast',true))
record(inputs,s,'mast',true)
until(40)
const priorView=process.argv.includes('--prior-view'),large=process.argv.includes('--large')
const baseline=process.argv.includes('--baseline'),impact=process.argv.includes('--impact')
if(impact){
  assert.ok(order(s,'fire'))
  record(inputs,s,'fire',null)
  until(75)
  assert.equal(s.battle.weapon.end,76)
}
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
const report={priorView,baseline,impact,sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const row={width,height,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:store.raw}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.setDefaultTimeout(90000)
  const use=q=>{console.log(width,q);return p.locator(q+':visible').click()}
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  const track='[data-act=trackWeapon]'
  const frame=()=>p.clock.fastForward(200)
  const reading=()=>p.innerText('#scopeReading')
  async function controls(){
    return p.locator('#opticalControls button, '+track).evaluateAll(buttons=>buttons.map(button=>{
      const r=button.getBoundingClientRect()
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      return {id:button.id||button.dataset.act,label:button.textContent,
        blocked:button.contains(hit)&&!button.disabled?null:hit?.id||hit?.outerHTML.slice(0,90)||'outside'}
    }))
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),impact?'01:15':'00:40')
    assert.equal(await p.innerText('#mastStatus'),'Raised')
    await use('#scopeEnter')
    assert.ok(await p.isVisible('#game.scoping'),'explicit lens entry')
    await frame()
    row.initial=await reading()
    await use('#scopeZoomIn')
    await use('#scopeRight')
    await frame()
    row.aim=await reading()
    const bearing=text=>Number(text.match(/(\d+)°/)[1])
    assert.equal(bearing(row.aim),(bearing(row.initial)+5)%360)
    assert.match(row.aim,/2×$/)
    if(impact){
      await use(track)
      await frame()
      await p.keyboard.press('p')
      assert.ok(await p.isVisible('#game.photo'))
      await p.keyboard.press('Escape')
      assert.equal(await p.textContent(track),'Return to lens · 2× [Home]')
      await use('#contactToggle')
      const neutral='#unitList [data-unit=P8]'
      row.cue=await p.textContent(neutral)
      assert.match(row.cue,/Select & return to lens/)
      await use(neutral)
      await frame()
      assert.ok(await p.isVisible('#game.scoping'))
      assert.equal(await reading(),row.aim)
      await use('#deskClose')
      await use(track)
      await frame()
      for(let tick=76;tick<=82;tick++){
        if(await p.isVisible(paused))await use('[data-act=pause]')
        await p.clock.fastForward(1000)
        assert.equal(await p.innerText('#clock'),'01:'+(tick-60))
        assert.equal(await p.isVisible('#game.scoping'),tick===82)
        if(tick===76){
          row.impact=await p.innerText('#watch')
          assert.match(row.impact,/Impact camera/i)
          await shot('impact')
        }
      }
      row.restored=await reading()
      assert.equal(row.restored,row.aim)
      await shot('expired')
      await p.keyboard.press('Escape')
      assert.ok(await p.isVisible('#game:not(.scoping):not(.exterior)'))
      console.log(row)
      return
    }
    await use('#ownWeapons')
    const fire=p.locator('#weaponDrawer [data-act=fire]')
    assert.match(await fire.innerText(),/Launch · Kelda/i)
    if(!baseline){
      row.preview=await p.innerText('#tubeNote')
      await shot('ready')
      assert.ok(row.preview.includes(priorView?'View stays put':'Lens stays open'),row.preview)
      assert.equal(await fire.getAttribute('aria-describedby'),'tubeNote launchCost')
      const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
      row.helm=await helm()
      assert.ok(await fire.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.left+r.width/2,r.bottom-3))
      }))
    }
    await fire.click()
    await frame()
    assert.ok(await fire.isDisabled())
    assert.equal(await p.innerText('#tubeNote'),'Heavy torpedo in water'+(baseline?'':' · Resume time for report'))
    assert.ok(await p.isVisible('#game.scoping'))
    assert.equal(await reading(),row.aim)
    await use('#ownWeapons')
    await frame()
    assert.ok(await p.isHidden('#weaponDrawer'))
    row.controls=await controls()
    await shot('launch')
    const blocked=row.controls.filter(c=>c.blocked)
    assert.equal(row.controls.length,6)
    if(baseline){
      console.log(row)
      assert.ok(blocked.length,'expected the baseline to obscure optical controls')
      return
    }
    assert.deepEqual(blocked,[])
    assert.equal(await p.textContent(track),'Track weapon [W]')
    row.returns=[]
    for(const mode of ['pointer','keyboard']){
      if(mode==='pointer')await use(track)
      else await p.keyboard.press('w')
      await frame()
      assert.ok(await p.isVisible('#game.exterior:not(.scoping)'))
      assert.ok(await p.isHidden('#glass'))
      assert.equal(await p.textContent(track),'Return to lens · 2× [Home]')
      if(mode==='pointer'){
        await shot('follow')
        await use(track)
      }else await p.keyboard.press('Home')
      await frame()
      assert.ok(await p.isVisible('#game.scoping'))
      assert.equal(await reading(),row.aim)
      assert.equal(await p.textContent(track),'Track weapon [W]')
      assert.deepEqual(await controls(),row.controls)
      row.returns.push(mode)
    }
    assert.deepEqual(await p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value)),row.helm)
    await shot('return')
    await p.keyboard.press('Escape')
    await frame()
    assert.ok(await p.isVisible('#game:not(.scoping):not(.exterior)'))
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),'00:40')
    assert.equal(await p.innerText('#mastStatus'),'Raised')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,[...inputs,[40,'fire',null]])
    assert.equal(state.time,40)
    assert.equal(state.battle.committed,'C05')
    assert.equal(state.battle.committedKind,'heavy')
    assert.equal(state.battle.ammo,5)
    assert.equal(state.battle.career.heavySpent,true)
    row.save=hash(raw)
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    row.inventory=await p.textContent('#tubeStatus')
    assert.equal(row.inventory,'5 torpedoes · 1 VLS round')
    assert.equal(await p.innerText('#tubeNote'),'Heavy torpedo in water'+(baseline?'':' · Resume time for report'))
    assert.equal(await p.innerText('#weaponTarget'),'Launched at Kelda')
    assert.ok(await fire.isDisabled())
    console.log(row)
  }catch(e){row.error=e.message;await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120)
  if(!baseline)await play(1920,1080,large?150:100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
