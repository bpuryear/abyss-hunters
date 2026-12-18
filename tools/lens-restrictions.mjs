// #73 #397. Inspect neutral traffic from the lens with a loaded VLS order.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {defaultKeys,keyLabels} from '../shortcuts.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/lens-restrictions'
const mast=process.argv.includes('--mast')
const gate=process.argv.includes('--gate'),control=process.argv.includes('--control')
const prior=process.argv.includes('--prior-orders')
const identity=process.argv.includes('--identity')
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
assert.ok(order(s,'prepare','vls'))
record(inputs,s,'prepare','vls')
until(36)
assert.equal(s.depth,14)
assert.equal(s.battle.prepared.readyAt,20)
assert.ok(order(s,'mast',true))
record(inputs,s,'mast',true)
until(40)
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
const report={prior,identity,mast,sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--mute-audio'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale){
  const keys=width===1920?{...defaultKeys,scope:'KeyX'}:defaultKeys
  const row={width,height,scale,scope:keyLabels(keys).scope}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true,keys})},{name:captainKey,value:store.raw}
  ]}]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1920?p.locator(q+':visible').press('Enter'):p.locator(q+':visible').click()
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  const paused='[data-act=pause].active'
  const action=name=>'[data-act='+name+']'
  const unit=id=>'#unitList [data-unit='+id+']'
  async function restricted(name){
    const button=p.locator(action(name))
    assert.ok(await button.isVisible())
    assert.ok(await button.isDisabled())
    assert.match(await button.innerText(),name==='fire'?/VLS · Review only/i:/^Leave lens for VLS/i)
  }
  async function view(){
    await p.clock.fastForward(100)
    assert.ok(await p.isVisible('#game.scoping'))
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),'00:40')
    return {
      optics:await p.innerText('#scopeReading'),
      helm:await p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    }
  }
  async function brief(stage){
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const text=row[stage]=await p.innerText('#panel')
    if(stage==='singleBrief'){
      assert.match(text,/Single torpedo · Target Kelda · Preparing · 4 s left/)
      assert.doesNotMatch(text,/leave lens|Review only/i)
    }else if(prior){
      assert.match(text,stage==='loadedBrief'?/Ready to launch/:/Reselect to launch/)
    }else{
      assert.match(text,/VLS · Target Kelda · Loaded · Review only/)
      assert.doesNotMatch(text,/Ready to launch|Reselect to launch/)
      const select=stage==='neutralBrief'?'reselect Kelda in Contacts, then ':'then '
      assert.ok(text.includes('Close Orders, '+select+'leave lens ['+row.scope+']'),text)
    }
    await shot(stage)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.deepEqual(await view(),row.aim)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),store.raw)
  }
  async function bank(stage,expected){
    if(!gate)return
    const info=await p.locator('#ownWeapons').evaluate(el=>{
      const slot=el.querySelector('small'),rect=el.getBoundingClientRect()
      const range=document.createRange()
      range.selectNodeContents(slot)
      const text=range.getBoundingClientRect()
      return {status:slot.textContent,label:el.getAttribute('aria-label'),...slot.dataset,
        targetAboveStatus:+getComputedStyle(slot,'::before').order>+getComputedStyle(slot,'::after').order,
        fits:text.left>=rect.left&&text.right<=rect.right&&text.top>=rect.top&&text.bottom<=rect.bottom,
        hit:el.contains(document.elementFromPoint(text.x+text.width/2,text.y+text.height/2))}
    })
    ;(row.stations??={})[stage]=info
    assert.ok(info.fits&&info.hit,JSON.stringify(info))
    if(!control)assert.ok(info.targetAboveStatus)
    assert.equal(info.detail,'Target · Kelda')
    assert.equal(info.round,'VLS')
    assert.equal(info.status,control&&expected!=='Ready'?'Loaded':expected)
    assert.ok(info.label.includes(info.status))
  }
  async function check(stage,id){
    assert.deepEqual(await view(),row.aim)
    assert.equal(await p.getAttribute(unit(id),'aria-pressed'),'true')
    assert.match(await p.innerText('#weaponTarget'),control?/Order · Kelda/:/Target · Kelda/)
    assert.ok(await p.isVisible(action('standDown')+':enabled'))
    assert.match(await p.innerText(action('standDown')),/Keep round/i)
    assert.ok(!await p.isVisible(action('fire')+':enabled'))
    if(gate&&!control){
      const cue=id==='C05'?'Selected':'Confirm, keep view'
      const button=p.locator(unit('C05'))
      assert.equal(await button.locator('i').innerText(),cue)
      assert.equal(await p.getByRole('button',{name:new RegExp('Kelda · Target.*'+cue)}).and(button).count(),1)
      assert.ok(await button.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
    await bank(stage,id==='C05'?'Review only':'Reselect ship')
    row[stage]=await p.innerText('#tubeNote')
    assert.match(row[stage],/VLS loaded/)
    assert.match(row[stage],/Weapons/)
    assert.ok(row[stage].includes('['+row.scope+']'),row[stage])
    await shot(stage)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#ownWeapons')
    assert.ok(await p.isVisible(action('fire')+':enabled'))
    await use('#closeWeapons')
    if(mast){
      await p.keyboard.press('v')
      await p.clock.fastForward(100)
      await p.waitForSelector('#game.exterior #sea:visible')
      await use('#contactToggle')
      await use(unit('P8'))
      await p.clock.fastForward(100)
      await shot('mast')
      row.access=await p.locator('#mastBank').evaluate(bank=>{
        const r=bank.getBoundingClientRect()
        const desk=document.querySelector('#patrolDesk').getBoundingClientRect()
        return {clearance:desk.top-r.bottom,buttons:[...bank.querySelectorAll('button')].filter(el=>el.checkVisibility()).map(el=>{
          const b=el.getBoundingClientRect()
          return {id:el.id,enabled:!el.disabled,clear:[b.left+3,b.right-3].every(x=>
            [b.top+3,b.bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))}
        })}
      })
      console.log(width,row.access)
      assert.ok(row.access.buttons.find(b=>b.id==='scopeEnter').enabled)
      if(control){
        assert.ok(row.access.clearance<0)
        assert.ok(!row.access.buttons.find(b=>b.id==='scopeEnter').clear)
        return
      }
      assert.ok(row.access.clearance>=7&&row.access.buttons.every(b=>b.clear))
      await use('#scopeEnter')
      await p.waitForSelector('#game.scoping')
      assert.ok(await p.isVisible(paused))
      assert.equal(await p.innerText('#clock'),'00:40')
      assert.equal(await p.innerText('#ownWeapons small'),'Reselect ship')
      await shot('through')
      await use('#scopeExit')
      assert.ok(await p.isVisible('#game.exterior:not(.scoping)'))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),store.raw)
      return
    }
    await use('#scopeEnter')
    await p.waitForSelector('#game.scoping')
    row.initial=await view()
    await use('#scopeZoomIn')
    await use('#scopeRight')
    row.aim=await view()
    assert.match(row.aim.optics,/2×/)
    assert.notEqual(row.aim.optics.split('°')[0],row.initial.optics.split('°')[0])
    await bank('closed','Review only')
    if(gate)await shot('closed')
    await brief('loadedBrief')
    await use('#ownWeapons')
    await use('#contactToggle')
    await restricted('fire')
    await check('loaded','C05')
    await p.keyboard.down(keys.scope)
    await p.clock.fastForward(100)
    row.leftLens=!await p.isVisible('#game.scoping')
    assert.ok(row.leftLens,'Scope key should leave lens with Weapons and Contacts open')
    await p.keyboard.down(keys.scope)
    await p.clock.fastForward(100)
    assert.ok(!await p.isVisible('#game.scoping'))
    assert.ok(await p.isVisible('#game:not(.exterior) #map'))
    assert.ok(await p.isVisible('#weaponDrawer'))
    assert.ok(await p.isVisible(action('fire')+':enabled'))
    assert.ok(await p.isVisible(paused))
    assert.equal(await p.innerText('#clock'),'00:40')
    await bank('chart','Ready')
    await shot('chart-return')
    await p.keyboard.up(keys.scope)
    await p.keyboard.press(keys.scope)
    assert.deepEqual(await view(),row.aim)
    if(!await p.isVisible(unit('P8')))await use('#contactToggle')
    await restricted('fire')
    assert.match(await p.innerText(unit('P8')),/Transit|Traffic/i)
    await use(unit('P8'))
    await check('neutral','P8')
    if(identity){
      row.bank=await p.evaluate(()=>['contactToggle','ownWeapons'].map(id=>{
        const b=document.getElementById(id),small=b.querySelector('small')
        const style=getComputedStyle(small,'::before')
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.font=style.font
        return {label:b.getAttribute('aria-label'),detail:style.content,
          fits:b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&
            ctx.measureText(small.dataset.detail).width<=small.clientWidth+1}
      }))
      assert.ok(row.bank.every(b=>b.fits))
      assert.match(row.bank[0].detail,/Royal Viking Star/)
      assert.match(row.bank[1].detail,/Target · Kelda/)
      assert.match(row.bank[1].label,/VLS · Loaded · Target Kelda/)
    }
    assert.ok(!await p.isVisible(action('fire')))
    await brief('neutralBrief')
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    if(!await p.isVisible(unit('P8')))await use('#contactToggle')
    await use(action('preparedContact'))
    await check('reselected','C05')
    await restricted('fire')
    await use(action('standDown'))
    await restricted('prepareVls')
    if(gate&&!control)assert.equal(await p.innerText(unit('C05')+' i'),'Selected')
    for(const kind of ['Single','Heavy'])assert.ok(await p.isVisible(action('prepare'+kind)+':enabled'))
    if(identity)assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),null)
    await shot('stood-down')
    await use(action('prepareSingle'))
    assert.deepEqual(await view(),row.aim)
    assert.match(await p.innerText('#tubeNote'),/Single/i)
    assert.ok(await p.isVisible(action('fire')+':disabled'))
    if(identity){
      assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Kelda')
      assert.equal(await p.getAttribute('#ownWeapons small','data-round'),'Single torpedo')
    }
    await shot('single')
    if(await p.isVisible('#deskClose'))await use('#deskClose')
    await use('#closeWeapons')
    await brief('singleBrief')
    await use('#scopeExit')
    await p.keyboard.press('Escape')
    await use(action('leaveCareer'))
    await use(action('saveCaptainExit'))
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state,inputs:commands}=loadCaptain({getItem:()=>raw}).replay
    assert.deepEqual(commands,[...inputs,[40,'select','P8'],[40,'select','C05'],
      [40,'prepare','cancel'],[40,'prepare','single']])
    assert.equal(state.time,40)
    assert.equal(state.battle.ammo,6)
    assert.ok(!state.battle.vlsSpent)
    assert.deepEqual(state.battle.prepared,{id:'C05',kind:'single',readyAt:44})
    row.journal=hash(raw)
    row.commands=commands.slice(inputs.length)
    console.log(row)
  }catch(e){row.error=e.message;await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,identity?100:120)
  await play(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
