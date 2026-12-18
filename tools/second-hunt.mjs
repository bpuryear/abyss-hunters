// #397 #22 #6. Continue the second patrol after Lynn spent Heavy against Kelda.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'
import {clock} from '../operations.js'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
// --camera compares follow and skip with the frozen chart journals.
// --film samples the two seconds between warning and impact at 10 Hz.
const pumps=process.argv.includes('--pumps')
const breach=pumps||process.argv.includes('--breach')
const reveal=process.argv.includes('--reveal')
const parallel=process.argv.includes('--parallel')
const film=process.argv.includes('--film')
const camera=film||process.argv.includes('--camera')
const reference=camera&&JSON.parse(await readFile('docs/evidence/second-hunt/report.json','utf8'))
async function trackCheckpoint(){
  const {startCareerPatrol}=await import('../captain-patrol.js')
  const {order,step}=await import('../sim.js')
  const {respond}=await import('../combat-watch.js')
  const {saveWar}=await import('../captain-save.js')
  const s=startCareerPatrol('wolf'),inputs=[[0,'ocean207-2',0,'manual']]
  while(s.time<215){
    if(s.time<48&&s.time%12===0){
      inputs.push([s.time,'survey','Sonar'])
      assert.ok(order(s,'survey','Sonar'))
    }
    step(s);respond(s)
  }
  s.battle.selected='C04'
  inputs.push([215,'select','C04'])
  const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
  return store.raw
}
const raw=parallel?await trackCheckpoint():await readFile(camera||breach?'docs/evidence/second-hunt/1440-0-warning.json':'docs/evidence/expired-sinking/wolf.json','utf8')
const hash=x=>createHash('sha256').update(x).digest('hex')
const out=process.env.OUT||(pumps?'results/second-pumps':breach?'results/second-breach':reveal?'results/reveal-contact':parallel?'results/parallel-track':process.argv.includes('--orders')?'results/wolf-orders':film?'results/second-film':camera?'results/second-camera':'results/second-hunt')
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:hash(body),fixture:hash(raw),errors:[],runs:[],passed:false}
async function play(width,height,scale,delay,mode='chart'){
  const base=width+'-'+delay,id=camera?base+'-'+mode:base,row={id,scale}
  const prior=camera&&reference.runs.find(r=>r.id===base)
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,followHits:false})}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const act=name=>use('[data-act='+name+']')
  const shot=name=>p.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:88})
  const saved=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const paused=()=>p.isVisible('#top [data-act=pause].active')
  const text=q=>p.innerText(q)
  async function advance(time,rate=4){
    for(let i=0;i<6&&await text('[data-act=rate]')!==rate+'×';i++)await p.keyboard.press('t')
    for(let i=0;i<100;i++){
      if(await p.isVisible('#newCampaignWar'))return
      const [m,s]=(await text('#clock')).split(':').map(Number)
      const left=time-60*m-s
      assert.ok(left>=0,'past '+time)
      if(!left){
        if(camera&&time===130){
          assert.ok(await paused(),'confirmation must interrupt accelerated play')
          assert.equal(await text('[data-act=rate]'),'1×')
        }
        if(!await paused())await act('pause')
        return
      }
      if(await paused())await act('pause')
      await p.clock.fastForward(Math.min(1000,Math.ceil(left*1000/rate)))
    }
    assert.fail('timeout advancing to '+time)
  }
  async function checkHull(expected){
    if(!process.argv.includes('--hull'))return
    const tag=p.locator('#chaseHull')
    assert.equal(await tag.isVisible(),expected)
    if(!expected)return
    const result=await text('#clock')==='02:10'?'damaged at 01:28':'confirmed sunk at 02:12'
    assert.equal((await tag.innerText()).toLowerCase(),'target · petrel\n'+result)
    assert.ok(await tag.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return getComputedStyle(el).pointerEvents==='none'&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&
        ['crewCall','helm','watch','wakeRun'].every(id=>{
          const b=document.getElementById(id).getBoundingClientRect()
          return r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom
        })
    }))
  }
  async function capture(stage,time){
    const data=row[stage]={time:await text('#clock'),task:await text('#patrolTaskNow'),
      crew:await p.isVisible('#crewCall')?await text('#crewCall'):'',
      weapon:await p.isVisible('#wakeRun')?await text('#wakeRun'):'',
      helm:await p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))}
    console.log(id,stage,data)
    await shot(stage)
    assert.equal(data.time,clock(time))
    return data
  }
  async function close(){
    for(const q of ['#deskClose','#closeWeapons'])if(await p.isVisible(q))await use(q)
  }
  async function store(stage){
    await close()
    await p.keyboard.press('Escape')
    await act('leaveCareer')
    await act('saveCaptainExit')
    await p.waitForSelector('#continueCareer:visible')
    const packet=await saved()
    row[stage]=hash(packet)
    await writeFile(out+'/'+id+'-'+stage+'.json',packet)
    await p.reload()
    await use('#continueCareer')
    return loadCaptain({getItem:()=>packet}).replay
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    if(breach){
      const {secondBreach}=await import('./second-breach.mjs')
      return await secondBreach({p,delay,row,advance,use,act,capture,store,close,shot,text,saved,hash})
    }
    if(parallel){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      row.orders=await text('#panel')
      await shot('orders')
      await p.keyboard.press('Escape')
      await close()
      await use('#contactToggle')
      await use('#ownWeapons')
      row.note=await text('#tubeNote')
      await shot('contact')
      assert.match(row.note,/update Petrel now .*12 s.*alongside/)
      assert.ok(row.orders.includes(row.note))
      if(delay)await act('updateContact')
      await act('prepareSingle')
      await advance(219)
      await act('fire')
      await close()
      await advance(228)
      row.track=await text('#wakeRun')
      await shot('track')
      const {state}=await store('running')
      assert.equal(state.battle.pending,255)
      assert.equal(state.battle.reportUntil.C04,delay?407:undefined)
      await advance(255)
      const result=await store('impact')
      assert.equal(result.state.contacts.find(v=>v.id==='C04').loss,1)
      return
    }
    if(camera){
      assert.equal(hash(raw),prior.warning)
      assert.deepEqual(await capture('restored',88),prior.restored)
    }else{
      for(const t of [24,36,48]){
        if(!await p.isVisible('#unitList'))await use('#contactToggle')
        await p.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
        await advance(t)
      }
      if(!await p.isVisible('#unitList'))await use('#contactToggle')
      if(process.argv.includes('--orders')){
        assert.ok(await p.getByRole('button',{name:'Sonar',exact:true}).isDisabled())
        await close()
        await use('#patrolTaskNow')
        await use('#patrolDesk [data-act=brief]')
        row.orders=await text('#panel')
        await shot('orders')
        assert.match(row.orders,/Petrel · Track · 180 s left · Select Petrel in Contacts/i)
        assert.doesNotMatch(row.orders,/Request a report/i)
        await p.keyboard.press('Escape')
        await close()
        await use('#contactToggle')
      }
      await use('[data-unit=C04]')
      await use('#ownWeapons')
      assert.match(await text('#weaponDrawer'),/Heavy spent/)
      if(reveal){
        const {revealCheck}=await import('./reveal-check.mjs')
        return await revealCheck({p,width,row,use,shot,act,saved,advance,store})
      }
      if(process.argv.includes('--orders')){
        row.preview=await text('#tubeNote')
        assert.match(row.preview,/Two hits with Single sink Petrel.*Prep waits for resume. Launch manually/)
        assert.equal(await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight-el.clientHeight),0)
      }
      await shot('contact')
      if(process.argv.includes('--repeat')){
        const {oneOrder}=await import('./one-order.mjs')
        return await oneOrder(p,width,use,row,'C04',()=>shot('repeat'))
      }
    }
    for(const t of camera?[92+delay]:[52,92+delay]){
      if(t>52&&delay)await advance(88+delay)
      if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
      await act('prepareSingle')
      if(process.argv.includes('--orders')){
        await p.clock.fastForward(5000)
        assert.equal(await text('#clock'),'00:48')
        row.waiting=await text('#weaponDrawer')
        assert.match(row.waiting,/Preparing · 4 s/)
        await advance(t)
        assert.ok(await p.locator('[data-act=fire]:visible').isEnabled())
        row.ready=await text('#weaponDrawer')
        await shot('ready')
        return
      }
      await advance(t)
      if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
      await act('fire')
      await close()
      if(camera){
        await p.keyboard.press('w')
        await p.waitForSelector('#game.exterior #watch[data-mode=event]')
        await p.clock.fastForward(100)
        assert.ok(await paused())
        await checkHull(false)
        await shot('launch')
        if(mode==='skip'){
          await p.keyboard.press('Home')
          await p.waitForSelector('#watch[data-mode=own]')
          await p.keyboard.press('v')
          await p.waitForSelector('#game:not(.exterior) #map:visible')
        }
        await advance(130)
        await checkHull(mode==='follow')
        const alert=await capture('alert',130)
        assert.match(alert.crew,/Incoming torpedo · Sable.*24s.*Launched weapon continues/s)
        assert.match(alert.weapon,/Your torpedo · Petrel.*00:02 to report/s)
        assert.deepEqual(alert.helm,prior.second.helm)
        assert.equal(await p.isVisible('#game.exterior #watch[data-mode=event]'),mode==='follow')
      }
      if(film){
        await act('pause')
        for(let i=1;i<=20;i++){
          await p.clock.fastForward(100)
          await shot('frame'+String(i).padStart(2,'0'))
        }
        if(!await paused())await act('pause')
        if(await text('#clock')!==clock(t+36))await advance(t+36,1)
      }else await advance(t+36)
      if(t===52){
        const first=await capture('first',88)
        assert.match(first.crew,/Possible torpedo/i)
        const replay=await store('warning')
        assert.equal(replay.state.battle.ammo,4)
        assert.deepEqual(await capture('restored',88),first)
      }
    }
    const result=await capture('second',128+delay)
    assert.match(result.weapon,/Petrel.*Confirmed sunk/s)
    assert.match(result.crew,delay?/Incoming torpedo confirmed|Incoming torpedo · Sable/:/Warning ended/)
    if(camera){
      await checkHull(mode==='follow')
      assert.match(result.crew,/Evade within 22s/)
      assert.equal(await p.isVisible('#game.exterior #watch[data-mode=event]'),mode==='follow')
      const action=p.locator('[data-act=evade]:visible')
      assert.equal(await action.innerText(),process.argv.includes('--prior')?'Evade · Block fire 45s':'Evade · Hold fire 45s')
      assert.ok(await action.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return [r.left+3,r.right-3].every(x=>el.contains(document.elementFromPoint(x,r.top+r.height/2)))
      }))
    }
    if(delay)await act('evade')
    if(camera){
      assert.deepEqual(result.helm,prior.second.helm)
      assert.ok(await paused())
      assert.match(await text('#crewCall'),/You still steer · Launch hold 45s left/)
      if(mode==='follow'){
        await p.clock.fastForward(100)
        await shot('evading')
        if(film)return
        await p.keyboard.press('Home')
        await p.waitForSelector('#watch[data-mode=own]')
        await checkHull(false)
        await p.keyboard.press('v')
        await p.waitForSelector('#game:not(.exterior) #map:visible')
      }
    }
    await use('#headingEdit')
    for(let i=0;i<16;i++)await p.keyboard.press('ArrowLeft')
    await p.keyboard.press('Enter')
    assert.equal(await p.inputValue('#heading'),'20')
    await advance(156)
    await capture('clear',156)
    const replay=await store('return')
    assert.equal(replay.state.battle.ammo,3)
    assert.equal(replay.state.battle.incoming.phase,delay?'miss':'ended')
    if(camera){
      assert.equal(row.return,prior.return)
      assert.deepEqual(row.clear,prior.clear)
    }
    await advance(1272,32)
    await p.waitForSelector('#newCampaignWar:visible')
    row.end=await text('#panel')
    await shot('port')
    assert.match(row.end,/11,600 t confirmed/)
    const packet=await saved()
    await writeFile(out+'/'+id+'-port.json',packet)
    if(camera){
      assert.equal(packet,await readFile('docs/evidence/second-hunt/1440-4-port.json','utf8'))
      // The archived operation report predates the hull integrity label.
      assert.equal(row.end,prior.end.replaceAll('Hull 100%','Hull integrity 100%'))
    }
    const slot=loadCaptain({getItem:()=>packet})
    assert.deepEqual(slot.reports.map(r=>r.sunk),[['C05'],['C04']])
    assert.equal(slot.reports[1].time,1272)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await text('#panel'),row.end)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  if(film)await play(1440,900,120,4,'follow')
  else for(const size of [[1440,900,120],[1920,1080,150]]){
    if(pumps)await play(...size,2)
    else if(breach)for(const patch of [0,1])await play(...size,patch)
    else if(parallel)for(const update of [0,1])await play(...size,update)
    else if(reveal||process.argv.includes('--orders'))await play(...size,0)
    else if(camera)for(const mode of ['follow','skip'])await play(...size,4,mode)
    else for(const delay of [0,4])await play(...size,delay)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
