// #397 #60 #22 #38. Launch from helicopter view, follow the weapon and return to Sable.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {clock} from '../operations.js'
import {captainKey,saveWar} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'

const sinking=process.argv.includes('--sinking')
const outcome=sinking||process.argv.includes('--outcome'),oldLoss=process.argv.includes('--old-loss')
const oldReceipt=oldLoss||process.argv.includes('--old-receipt')
const expiry=outcome||process.argv.includes('--expiry'),oldTimer=process.argv.includes('--old-timer')
const shortChart=expiry&&process.argv.includes('--chart')
const launchTime=expiry?179:136
function fixture(kind){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  record(inputs,s,'survey','Sonar')
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  record(inputs,s,'select','C05')
  s.battle.selected='C05'
  record(inputs,s,'prepare',kind)
  assert.ok(order(s,'prepare',kind))
  until(launchTime)
  assert.equal(s.battle.flight.phase,expiry?'routine':'overhead')
  assert.ok(s.battle.prepared.readyAt<=s.time)
  if(outcome){
    record(inputs,s,'fire')
    assert.ok(order(s,'fire'))
    until(190)
  }
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const prior=process.argv.includes('--prior'),out=process.env.OUT||'results/flight-launch'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sinking,outcome,oldLoss,oldReceipt,prior,expiry,oldTimer,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function run(width,height,scale,kind,renew=false,chase=false){
  const id=[width,kind].join('-')+(renew?'-renew':chase?'-chase':''),row={id,scale}
  report.runs.push(row)
  const options={scale,muted:true,followHits:true,reduceMotion:false}
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:fixture(kind)},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const fire='#weaponDrawer [data-act=fire]'
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=id=>document.getElementById(id)
    return {mode:q('game').classList.contains('exterior')?q('watch').dataset.mode:'chart',
      helm:['heading','speed','depth'].map(id=>q(id).value),time:q('clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),stock:q('tubeStatus').textContent}
  })
  const pause='[data-act=pause]',track='[data-act=trackWeapon]'
  const end=launchTime+(kind==='vls'?24:36)
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function save(){
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    if(outcome)await writeFile(out+'/'+id+(row.reported?'-report':'-expired')+'.json',raw)
    return createHash('sha256').update(raw).digest('hex')
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    if(outcome){
      const weapon=kind==='vls'?'Your VLS':'Your torpedo'
      const running=kind==='vls'?' in flight':' running'
      const initial=await read()
      assert.equal(initial.time,'03:10')
      assert.equal(initial.mode,'chart')
      if(chase){
        await p.keyboard.press('w')
        await p.clock.fastForward(100)
        assert.equal((await read()).mode,'event')
      }
      async function sample(stage,time,mode){
        const state=await read()
        const title=await p.innerText('#wakeTitle'),plan=await p.innerText('#wakePlan')
        const gap=await p.evaluate(()=>document.querySelector('#wakeRun').getBoundingClientRect().left-
          document.querySelector('#patrolTaskNow').getBoundingClientRect().right)
        row[stage]={state,title,plan,gap}
        console.log(id,stage,state.time,state.mode,title,plan,gap)
        await shot(stage)
        assert.equal(state.time,clock(time))
        assert.equal(state.mode,mode)
        assert.deepEqual(state.helm,initial.helm)
        assert.ok(gap>0)
        assert.ok(!await p.isVisible(track))
        const reportTitle=(kind==='vls'?'VLS':'Torpedo')+(oldReceipt?' · Track expired':' report · No live track')
        assert.equal(title,time===end?reportTitle:weapon+(oldLoss?'':running)+' · Track expired')
        const receipt=oldReceipt?'Report logged':'Kelda · '+(sinking?'Confirmed sunk':'Damaged')+' · '+clock(end)
        assert.equal(plan,time===end?receipt:clock(end-time)+' to report')
        if(time===end&&sinking){
          const task=await p.innerText('#patrolTaskNow')
          assert.match(task,/Kelda sunk.*Return.*East exit.*210/s)
          assert.ok(!await p.isVisible('#crewCall'))
          row[stage].task=task
        }else if(time===end){
          row.threat=await p.innerText('#crewCall')
          assert.match(row.threat,kind==='vls'?/Depth charges · 66s/:/Depth charges · 54s/)
          assert.match(row.threat,/Break off/)
          assert.ok(!await p.isVisible('[data-act=trackWeapon]'))
        }
      }
      await advance(2)
      await sample('expired',192,chase?'own':'chart')
      if(chase){
        row.mid=await save()
        await p.reload()
        await use('#continueCareer')
        await sample('reload',192,'chart')
      }
      await advance(end-192)
      await sample('reported',end,'chart')
      row.save=await save()
      if(sinking){
        await p.reload()
        await use('#continueCareer')
        await sample('restored',end,'chart')
        assert.deepEqual(row.restored,row.reported)
        await use('#top [data-act=watchHistory]')
        await p.waitForSelector('#panel[open] #watchHistory')
        row.watch=await p.innerText('#allLog')
        await shot('watch')
        console.log(id,row.watch.slice(0,280))
        assert.equal(row.watch.match(/Kelda · Confirmed sunk/g)?.length,1)
        row.dated=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>r.getAttribute('aria-label')))
        assert.ok(row.dated.includes('Review 03:35 Kelda · Confirmed sunk. Withdraw via East exit.'))
        assert.ok(row.dated.includes('Review 03:12 Kelda · Sonar report expired (issued 00:12)'))
        assert.doesNotMatch(row.watch,/Kelda · Damaged|Depth charges expected/)
      }
      return
    }
    await use('#crewCall [data-act=viewFlight]')
    await p.waitForSelector('#game.exterior #watch[data-mode=observer]')
    await p.clock.fastForward(100)
    row.before=await read()
    assert.ok(row.before.paused)
    assert.equal(row.before.time,clock(launchTime))
    assert.match(row.before.stock,/6 torpedoes · 1 VLS/)
    row.flight=await p.innerText('#watch')
    assert.match(row.flight,/helicopter/i)
    await use('#ownWeapons')
    await p.clock.fastForward(100)
    assert.deepEqual(await read(),row.before)
    row.ready=await p.innerText('#tubeNote')
    await shot('ready')
    console.log(id,row.ready)
    assert.match(row.ready,/Launch keeps time paused/)
    assert.match(row.ready,prior?/View stays put/:/Helicopter view stays/)
    assert.doesNotMatch(row.ready,prior?/Helicopter view stays/:/View stays put|Camera follows/)
    assert.equal(await p.getAttribute(fire,'aria-describedby'),'tubeNote launchCost')
    assert.ok(await p.locator(fire).evaluate(el=>{
      const box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.left+box.width/2,box.bottom-3))
    }))
    await use(fire)
    await p.clock.fastForward(1000)
    row.after=await read()
    row.launched=await p.innerText('#watch')
    await shot('launched')
    assert.match(row.launched,/helicopter/i)
    assert.deepEqual(row.after,{...row.before,stock:row.after.stock})
    assert.match(row.after.stock,kind==='vls'?/6 torpedoes · 0 VLS/:/5 torpedoes · 1 VLS/)
    assert.ok(!await p.isVisible(fire+':enabled'))
    if(expiry){
      async function sample(stage,time,mode){
        const state=await read()
        const plan=await p.innerText('#wakePlan')
        const cue=await p.textContent('#wakeView')
        const title=await p.textContent('#wakeTitle')
        const visible=await p.isVisible(track)
        const clear=await p.locator('#wakeRun').evaluate(el=>[...el.children].filter(c=>c.checkVisibility()&&c.clientWidth>1).every(c=>{
          const r=c.getBoundingClientRect()
          if(getComputedStyle(c).pointerEvents==="none")return r.left>=0&&r.right<=innerWidth&&c.scrollWidth<=c.clientWidth+1
          return [r.left+2,r.right-2].every(x=>c.contains(document.elementFromPoint(x,r.top+r.height/2)))
        }))
        row[stage]={state,plan,cue,title,visible,clear}
        console.log(id,stage,state.time,state.mode,plan,cue,title,clear)
        await shot(stage)
        assert.deepEqual(state,{...row.after,time:clock(time),mode})
        assert.equal(plan,clock(end-time)+' to report')
        assert.equal(cue,oldTimer||time>=192||renew&&stage!=='initial'?'':'Track expires in '+clock(192-time))
        assert.equal(visible,time<192||renew)
        assert.equal(title.includes('Kelda'),visible)
        assert.ok(clear)
      }
      await sample('initial',179,'observer')
      if(shortChart){
        await p.keyboard.press('v')
        await p.waitForSelector('#game:not(.exterior) #map:visible')
        await p.clock.fastForward(100)
        await sample('short',179,'chart')
        row.gaps=await p.evaluate(()=>{
          const rect=q=>document.querySelector(q).getBoundingClientRect()
          const strip=rect('#wakeRun')
          return [strip.left-rect('#patrolTaskNow').right,rect('#top .timer').left-strip.right]
        })
        assert.ok(row.gaps.every(gap=>gap>=0),JSON.stringify(row.gaps))
        return
      }
      if(renew){
        await use('#contactToggle')
        await use('[data-act=updateContact]')
        await use('#deskClose')
      }
      await advance(2)
      await sample('departed',181,'own')
      assert.match(await p.innerText('#crewCall'),/Helicopter departed/i)
      await p.keyboard.press('w')
      await p.clock.fastForward(100)
      await sample('chase',181,'event')
      const cameraCue=await p.innerText('#watch strong')
      assert.equal(cameraCue.includes('Camera ends when track expires'),!renew&&!oldTimer)
      row.cameraCue=cameraCue
      await advance(11)
      await sample('deadline',192,renew?'event':'own')
      if(renew)await p.keyboard.press('Home')
      await p.keyboard.press('v')
      await p.waitForSelector('#game:not(.exterior) #map:visible')
      await sample('chart',192,'chart')
      row.save=await save()
      await p.reload()
      await use('#continueCareer')
      await sample('reload',192,'chart')
      return
    }
    await p.keyboard.press('w')
    await p.clock.fastForward(100)
    row.follow=await read()
    row.weapon=await p.innerText('#watch')
    assert.deepEqual(row.follow,{...row.after,mode:'event'})
    await p.keyboard.press('Home')
    await p.clock.fastForward(100)
    row.home=await read()
    assert.deepEqual(row.home,{...row.after,mode:'own'})
    assert.match(await p.innerText('#watch'),/Sable/i)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  if(outcome){
    for(const [width,height,scale,kind] of [[1440,900,120,sinking?'heavy':'single'],[1920,1080,150,sinking?'heavy':'vls']]){
      await run(width,height,scale,kind)
      await run(width,height,scale,kind,false,true)
      const [a,b]=report.runs.slice(-2)
      assert.deepEqual(b.reload,a.expired)
      assert.deepEqual(b.reported,a.reported)
      assert.equal(b.save,a.save)
      if(sinking)assert.deepEqual(b.dated,a.dated)
    }
  }else for(const renew of expiry&&!shortChart?[false,true]:[false]){
    await run(1440,900,120,'single',renew)
    await run(1920,1080,150,'vls',renew)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
