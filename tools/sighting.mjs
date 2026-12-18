// #397. Rebuild the return from the same inputs the browser saves at 00:12.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/sighting',url='http://localhost/play'
await mkdir(out,{recursive:true})
const inspect=process.argv.includes('--inspect'),oldOrders=process.argv.includes('--old-orders')
const vertical=process.argv.includes('--vls-spend')
const spend=vertical||process.argv.includes('--spend'),oldCost=process.argv.includes('--old-cost')
const oldBrief=process.argv.includes('--old-brief')
const oldButtons=oldOrders||oldCost||process.argv.includes('--old-buttons')
const magazine=spend||process.argv.includes('--magazine')
const oldRows=process.argv.includes('--old-rows'),checkSources=magazine||inspect||process.argv.includes('--sources')
const urgent=process.argv.includes('--urgent'),oldReceipt=process.argv.includes('--old-receipt')
const expiry=process.argv.includes('--jump-expiry'),jump=process.argv.includes('--jump')
const navigation=jump||process.argv.includes('--navigation'),priorOwner=process.argv.includes('--prior-owner')
const paired=navigation||process.argv.includes('--paired'),oldPreview=process.argv.includes('--old-preview')
const outgoing=paired||process.argv.includes('--outgoing')
const late=process.argv.includes('--late')
const preparing=process.argv.includes('--preparing')
const prior=process.argv.includes('--prior-brief')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
function checkpoints(mission){
  const s=startCareerPatrol(mission),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
  }
  function tick(){
    step(s)
    assert.ok(!s.result)
    respond(s)
  }
  function checkpoint(){
    const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
    assert.ok(saveWar({name:'Reid',version:2,seed:7},[],s,inputs,null,storage).ok)
    return storage.raw
  }
  issue('survey','Sonar')
  while(s.time<12)tick()
  assert.equal(s.battle.reportUntil.C05,192)
  issue('select','C05')
  if(expiry){
    while(s.time<191)tick()
    return {initial:checkpoint()}
  }
  const start=paired?checkpoint():null
  if(outgoing){
    issue('prepare',mission==='sweep'?'single':'vls')
    while(s.time<s.battle.prepared.readyAt)tick()
  }else if(late)while(s.time<17)tick()
  const submitAt=s.time
  const initial=start??checkpoint()
  if(outgoing)issue('fire')
  else if(preparing)issue('prepare','single')
  const unsent=paired?checkpoint():null
  issue('submitSighting','C05')
  const accepted=checkpoint()
  if(preparing||outgoing)return {initial,accepted,inputs,submitAt,unsent}
  issue('guide')
  while(s.time<2000&&s.battle.plan.seconds!==s.goal.hold-1)tick()
  assert.equal(s.battle.plan.seconds,s.goal.hold-1)
  const returning=checkpoint()
  return {initial,accepted,returning,inputs,time:s.time,submitAt}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={vertical,expiry,jump,navigation,urgent,oldReceipt,paired,oldPreview,outgoing,oldBrief,oldButtons,spend,oldCost,magazine,late,preparing,prior,oldRows,checkSources,inspect,oldOrders,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale,method,hunt=false,departure){
  const mission=departure??(urgent?'raider':method==='pointer'?'raider':'sweep')
  const warning=hunt?'watch-hunt/before':'escort-choice/early-before'
  const {initial,accepted,returning,inputs,time,submitAt,unsent}=urgent?{initial:(await readFile('docs/evidence/'+warning+'.json','utf8')).trim()}:checkSources
    ?{initial:(await readFile('docs/evidence/sighting/'+mission+'-pursuit.json','utf8')).trim()}
    :checkpoints(mission)
  const run={width,height,scale,method,mission,inputs,...(urgent&&{warning})}
  const store=(stage,value)=>writeFile(out+'/'+mission+'-'+stage+'.json',value+'\n')
  if(!urgent&&!checkSources&&!expiry){
    await store('initial',initial)
    await store('accepted',accepted)
    if(returning)await store('returning',returning)
  }
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:initial},{name:'options',value:JSON.stringify({scale,...(expiry&&{keys:{pause:'KeyX',view:'KeyV',log:'KeyK',rate:'KeyT'}}),...(urgent&&{muted:true,captions:true})})}]}
  ]}})
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+(navigation?mission+'-'+method+'-':urgent?method+'-':'')+name+'.jpg',quality:88})
  const keys=navigation&&method==='keyboard'
  if(keys)run.tabs=[]
  async function reach(el){
    if(!navigation)return el.focus()
    const trail=[]
    for(let n=0;n<100;n++){
      if(await el.evaluate(node=>node===document.activeElement)){
        const target=await el.evaluate(node=>node.id||node.dataset.act)
        console.log('Tab',target,n)
        run.tabs.push({target,count:n})
        return
      }
      trail.push(await p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName))
      await p.keyboard.press('Tab')
    }
    assert.fail('Unreachable '+el+' via '+trail.join(' '))
  }
  async function use(q){
    const el=p.locator(q+':visible')
    if(method==='pointer')return el.click()
    if(!navigation)return el.press('Enter')
    await reach(el)
    await p.keyboard.press(q==='#contactToggle'||q==='[data-act=submitSighting]'?'Space':'Enter')
  }
  const raw=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function slot(){
    const value=await raw()
    return loadCaptain({getItem:()=>value})
  }
  async function resume(time){
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  const button=p.locator('[data-act=submitSighting]:visible')
  async function receiptView(){
    const view=await button.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return {bounds:[r.left,r.top,r.width,r.height],visible:r.top>=0&&r.bottom<=innerHeight&&
        [.1,.5,.9].every(x=>[.1,.5,.9].every(y=>el.contains(document.elementFromPoint(r.x+x*r.width,r.y+y*r.height))))}
    })
    assert.ok(view.visible,JSON.stringify(view))
    const weapon=mission==='sweep'?'Your torpedo':'Your VLS'
    const previous=mission==='sweep'?'Torpedo':'VLS'
    assert.equal(await p.innerText('#wakeTitle'),(priorOwner?previous:weapon)+' · Kelda')
    assert.equal(await p.innerText('#wakePlan'),mission==='sweep'?'00:36 to report':'00:24 to report')
    assert.ok(await p.locator('#wakeRun').evaluate(el=>{
      const bar=el.getBoundingClientRect()
      return bar.left>=0&&bar.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1&&
        [...document.querySelectorAll('#top .timer,#patrolTaskNow')].every(node=>{
          const r=node.getBoundingClientRect()
          return r.left>=bar.right||r.right<=bar.left||r.top>=bar.bottom||r.bottom<=bar.top
        })
    }))
    return view
  }
  async function checkAccepted(){
    assert.match(await button.innerText(),/accepted/i)
    if(late)assert.equal((await button.innerText()).includes('Accepted at 00:17'),!oldOrders)
    assert.ok(await button.isDisabled())
    assert.equal(await p.innerText('#clock'),clock(submitAt))
  }
  async function brief(stage){
    const before=await raw(),time=await p.innerText('#clock')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const text=run[stage]=await p.innerText('#panel')
    console.log(width,stage,text.split('\n').slice(-8))
    await shot(stage)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    if(keys)await p.keyboard.press('Escape')
    else await use('#deskClose')
    assert.equal(await raw(),before)
    assert.equal(await p.innerText('#clock'),time)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    if(urgent){
      assert.match(text,/Break off/i)
      assert.match(text,/Your torpedo · Kelda · Report in 36 s/)
      assert.doesNotMatch(text,/unsent|Send Kelda|Fleet accepted/)
      return
    }
    if(outgoing){
      assert.match(text,mission==='sweep'?/Your torpedo · Kelda · Report in 36 s/:/VLS in flight · Kelda · Report in 24 s/)
      assert.match(text,/Track weapon/)
      if(oldOrders)assert.doesNotMatch(text,/unsent|Fleet accepted/)
      else if(stage==='local'||stage==='unsentReload')assert.match(text,/unsent.*Send Kelda sighting to Fleet/)
      else{
        assert.ok(text.includes('Fleet accepted Kelda sighting from 00:12 · Accepted at '+clock(submitAt)))
        assert.doesNotMatch(text,/unsent|Send Kelda/)
      }
      return
    }
    if(preparing){
      assert.match(text,/Single torpedo · Target Kelda · Preparing · 4 s left/)
      assert.match(text,/Launch is manual in Weapons/)
      if(oldOrders)assert.doesNotMatch(text,/unsent|Fleet accepted/)
      else if(stage==='local')assert.match(text,/unsent.*Send Kelda sighting to Fleet/)
      else{
        assert.match(text,/Fleet accepted Kelda sighting from 00:12/)
        assert.doesNotMatch(text,/unsent|Send Kelda/)
      }
      return
    }
    if(stage==='selectedBrief'){
      assert.match(text,/Fleet · Kelda · Track · 180 s left/)
      assert.match(text,oldBrief?/Choose a round/:/Prepare a round in Sable’s Weapons\. Available now · Single, Heavy or VLS/)
      assert.doesNotMatch(text,/Request a report|Send Kelda|Fleet accepted/)
      return
    }
    if(stage==='inspection'){
      assert.equal(text.includes('unsent'),!oldOrders)
      if(!oldOrders){
        assert.match(text,/Selected · Tern · Sonar/)
        assert.match(text,/Sable’s Kelda sighting is unsent.*Select Kelda in Contacts to send it to Fleet/)
      }
    }else if(time==='00:00'){
      if(prior)assert.match(text,/Request a report in Contacts/)
      else{
        assert.match(text,/Fleet · Kelda · Track · 180 s left/)
        assert.match(text,/Select Kelda in Contacts.*Resume time once preparation starts/)
        assert.doesNotMatch(text,/Request a report|Send Kelda|Fleet accepted/)
      }
    }else if(!prior){
      if(stage==='local')assert.match(text,/Send Kelda sighting to Fleet/)
      else{
        assert.match(text,/Fleet accepted Kelda sighting from 00:12/)
        if(late)assert.match(text,/Accepted at 00:17/)
        assert.doesNotMatch(text,/Send Kelda|Accepted at 00:12/)
      }
    }
  }
  async function pursuit(stage){
    const next=await slot(),state=next.replay.state
    assert.equal(state.battle.career.mission,'pursuit')
    assert.equal(state.battle.career.second,true)
    assert.equal(state.battle.reportUntil.C05,180)
    assert.ok(state.contacts.some(v=>v.id==='C05'&&!v.loss))
    assert.equal(state.battle.selected,null)
    await brief(stage+'Brief')
    await use('#contactToggle')
    run[stage]=await p.innerText('#unitList [data-unit=C05]')
    assert.match(run[stage],/Kelda/i)
    assert.match(run[stage],/03:00/)
    await shot(stage)
  }
  async function weaponsFirst(){
    const start=new Date('2026-01-01')
    if(spend)await p.clock.install({time:start})
    await p.goto(url)
    if(spend)await p.clock.pauseAt(new Date(+start+60000))
    await resume(0)
    const roundButton=vertical?'[data-act=prepareVls]':'[data-act=prepareHeavy]'
    const kind=vertical?'vls':'heavy',readyAt=vertical?8:24
    const cost=vertical?'Launch uses 1 VLS round':'Launch uses 1 torpedo + the Heavy upgrade'
    const read=async (stage,t=0)=>{
      assert.equal(await p.innerText('#clock'),clock(t))
      assert.ok(await p.isVisible('[data-act=pause].active'))
      run[stage]=await p.innerText('#weaponDrawer')
      console.log(width,stage,run[stage])
      await shot(stage)
      assert.ok(await p.locator('#weaponDrawer').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
    await use('#ownWeapons')
    await read('inventory')
    async function actions(stage,verb){
      const buttons=p.locator('#tubePanel button:is([data-act=prepareSingle],[data-act=prepareHeavy],[data-act=prepareVls]):visible')
      const names=await buttons.allInnerTexts()
      assert.equal(names.length,3)
      const geometry=await buttons.evaluateAll(nodes=>nodes.map(el=>({
        width:el.clientWidth,height:el.clientHeight,clipped:el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1
      })))
      run[stage+'Buttons']={names,geometry,tree:await p.locator(roundButton).ariaSnapshot()}
      assert.ok(geometry.every(b=>!b.clipped))
      if(!oldButtons)for(const [i,round] of ['Single','Heavy','VLS'].entries()){
        assert.ok(names[i].startsWith(verb+' '+round+'\n'),names[i])
        assert.ok((await buttons.nth(i).ariaSnapshot()).includes(verb+' '+round))
      }
    }
    await actions('inventory','Choose')
    if(method==='keyboard'){
      for(let i=0;i<12&&!await p.locator(roundButton).evaluate(el=>el===document.activeElement);i++)await p.keyboard.press('Tab')
      assert.ok(await p.locator(roundButton).evaluate(el=>el===document.activeElement))
      await p.keyboard.press('Space')
    }else await use(roundButton)
    await read('choice')
    await actions('choice','Choose')
    assert.ok(await p.locator(roundButton).evaluate(el=>el===document.activeElement))
    if(!oldButtons){
      assert.ok(run.choice.includes((vertical?'VLS':'Heavy')+' chosen. No weapon prepared'))
      if(vertical)assert.match(run.choice,/Final patrol · No reload/)
      assert.deepEqual(run.inventoryButtons.names,run.choiceButtons.names)
      assert.equal(await p.getAttribute(roundButton,'aria-describedby'),'launchCost')
      assert.match(run.choiceButtons.tree,/pressed/)
    }
    assert.equal(await p.getAttribute(roundButton,'aria-pressed'),'true')
    for(const text of [run.inventory,run.choice]){
      assert.match(text,/No contact selected/)
      assert.equal(text.includes('Fleet'),!oldOrders)
      if(!oldOrders)assert.match(text,/Select Kelda in Contacts/)
    }
    assert.ok(!await p.isVisible('[data-act=standDown]'))
    assert.equal(await raw(),initial)
    await use('#contactToggle')
    await use('#unitList [data-unit=C05]')
    assert.ok(!await button.isVisible())
    await read('selected')
    await actions('selected','Prepare')
    assert.equal(await p.getAttribute(roundButton,'aria-pressed'),null)
    assert.equal(await p.getAttribute(roundButton,'aria-describedby'),null)
    assert.match(run.selected,/Selected · Kelda/)
    assert.ok(!await p.isVisible('[data-act=standDown]'))
    assert.ok(await p.isEnabled(roundButton))
    await use('#deskClose')
    if(spend&&!oldButtons){
      assert.equal(await p.locator('#tubePanel :is([data-act=prepareSingle],[data-act=prepareHeavy],[data-act=prepareVls]):visible:enabled').count(),3)
      await brief('selectedBrief')
      assert.ok(await p.isEnabled(roundButton))
    }
    await use(roundButton)
    await read('ordered')
    assert.match(run.ordered,oldOrders||oldBrief||oldButtons?/Order · Kelda/:/Target · Kelda/)
    assert.ok(await p.isVisible('[data-act=standDown]'))
    assert.equal(await p.evaluate(()=>document.activeElement.id),'weaponTarget')
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const packet=await raw()
    const {state,inputs}=(await slot()).replay
    run.commands=inputs.slice(1)
    assert.deepEqual(run.commands,[[0,'chooseRound',kind],[0,'select','C05'],[0,'prepare',kind]])
    assert.equal(state.battle.prepared.readyAt,readyAt)
    assert.equal(state.battle.ammo,6)
    run.journal=createHash('sha256').update(packet).digest('hex')
    await p.reload()
    await resume(0)
    await use('#ownWeapons')
    await read('resumed')
    assert.equal(run.resumed,run.ordered)
    assert.equal(await raw(),packet)
    if(!spend)return
    for(const stage of ['choice','selected','ordered','resumed'])assert.equal(run[stage].includes('Launch uses'),!oldCost)
    await use('[data-act=standDown]')
    await read('cancelled')
    assert.ok(await p.isEnabled(roundButton))
    await use(roundButton)
    await p.keyboard.press('n')
    for(let i=0;i<55&&!await p.isVisible('[data-act=pause].active');i++)await p.clock.fastForward(500)
    await read('ready',readyAt)
    for(const stage of ['choice','selected','ordered','resumed','cancelled','ready']){
      assert.match(run[stage],oldCost?/6 torpedoes · 1 VLS/:/6 torpedoes · 1 VLS round/)
    }
    const fire='[data-act=fire]'
    assert.ok(await p.isEnabled(fire))
    assert.equal(run.ready.includes(cost),!oldCost)
    const effect=process.argv.includes('--prior-effect')?'':vertical?' · A hit would leave Kelda damaged and afloat':' · A hit would sink Kelda'
    if(!oldCost&&effect){
      for(const stage of ['selected','ordered','resumed','cancelled','ready'])assert.ok(run[stage].includes(effect))
      assert.doesNotMatch(run.choice,/A hit would/)
    }
    if(!oldCost){
      const description=await p.locator(fire).evaluate(el=>el.getAttribute('aria-describedby').split(' ').map(id=>document.getElementById(id).innerText))
      assert.equal(description.at(-1),cost+effect)
      if(effect&&!process.argv.includes('--prior-clock'))assert.match(description[0],/Launch keeps time paused$/)
    }
    assert.ok(await p.locator(fire).evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('#weaponDrawer').getBoundingClientRect().bottom+1))
    await use(fire)
    await read('launched',readyAt)
    assert.match(run.launched,vertical?/6 torpedoes · 0 VLS rounds/:oldCost?/5 torpedoes · 1 VLS/:/5 torpedoes · 1 VLS round/)
    assert.doesNotMatch(run.launched,/Launch uses/)
    assert.ok(await p.isDisabled(fire))
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await raw(),after=(await slot()).replay
    run.after=after.inputs.slice(inputs.length)
    assert.deepEqual(run.after,[[0,'prepare','cancel'],[0,'prepare',kind],[readyAt,'fire',null]])
    assert.equal(!!after.state.battle.career.heavySpent,!vertical)
    assert.equal(!!after.state.battle.vlsSpent,vertical)
    assert.equal(after.state.battle.ammo,vertical?6:5)
    run.launchedJournal=createHash('sha256').update(saved).digest('hex')
    await p.reload()
    await resume(readyAt)
    await use('#ownWeapons')
    await read('continued',readyAt)
    assert.equal(run.continued,run.launched)
    assert.equal(await raw(),saved)
  }
  async function sources(){
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await resume(0)
    const contacts=async()=>{if(!await p.isVisible('#unitList'))await use('#contactToggle')}
    const row=id=>'#unitList [data-unit='+id+']'
    async function read(stage,source,expiry){
      await contacts()
      const kelda=p.locator(row('C05'))
      const text=await kelda.innerText()
      const tern=await p.innerText(row('C06'))
      const name=await kelda.ariaSnapshot()
      const geometry=await kelda.evaluate(el=>({
        height:el.offsetHeight,next:el.nextElementSibling.offsetTop-el.offsetTop
      }))
      run[stage]={text,tern,name,geometry}
      if(stage==='updated')assert.deepEqual(geometry,run.pending.geometry)
      console.log(width,stage,text,tern)
      assert.equal(await kelda.locator('time').innerText(),expiry)
      assert.equal(text.includes(source),!oldRows)
      assert.equal(name.includes(source),!oldRows)
      assert.equal(tern.includes('Sonar'),!oldRows)
      assert.doesNotMatch(await p.innerText(row('P8')),/Fleet|Sonar|Sable/)
      assert.ok(await kelda.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      await shot(stage)
    }
    async function advance(time){
      await p.keyboard.press('n')
      for(let i=0;i<30&&!await p.isVisible('[data-act=pause].active');i++)await p.clock.fastForward(500)
      assert.equal(await p.innerText('#clock'),clock(time))
      assert.ok(await p.isVisible('[data-act=pause].active'))
    }
    await contacts()
    const sonar=p.getByRole('button',{name:'Sonar',exact:true})
    if(method==='pointer')await sonar.click()
    else await sonar.press('Enter')
    await advance(12)
    await read('mixed','Fleet','02:48')
    await use(row('C05'))
    assert.ok(!await button.isVisible())
    await use('[data-act=updateContact]')
    await read('pending','Fleet','02:48')
    await advance(24)
    await read('updated','Sable','03:00')
    if(inspect){
      await use(row('C06'))
      assert.ok(!await button.isVisible())
      await use('#deskClose')
      await brief('inspection')
      await contacts()
      assert.equal(await p.getAttribute(row('C06'),'aria-pressed'),'true')
      assert.ok(!await button.isVisible())
      await use(row('C05'))
    }
    assert.ok(await button.isEnabled())
    await use('[data-act=submitSighting]')
    assert.ok(await button.isDisabled())
    await use('#deskClose')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const packet=await raw(),next=await slot()
    run.commands=next.replay.inputs.slice(1)
    const selection=inspect?[[24,'select','C06'],[24,'select','C05']]:[]
    assert.deepEqual(run.commands,[[0,'survey','Sonar'],[12,'select','C05'],[12,'updateContact','C05'],...selection,[24,'submitSighting','C05']])
    run.journal=createHash('sha256').update(packet).digest('hex')
    await p.reload()
    await resume(24)
    await read('restored','Sable','03:00')
    assert.deepEqual(run.restored,run.updated)
    assert.ok(await button.isDisabled())
    assert.equal(await raw(),packet)
  }
  async function urgentDecision(){
    const start=hunt?144:60
    const stop='#crewCall [data-act=breakOff]'
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await resume(start)
    const original=(await slot()).replay.inputs
    const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    run.helm=await helm()
    async function check(stage){
      assert.equal(await p.innerText('#clock'),clock(start+4))
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.deepEqual(await helm(),run.helm)
      const crew=await p.innerText('#crewCall')
      const box=await p.locator(stop).evaluate(el=>{
        const r=el.getBoundingClientRect()
        const clear=[.1,.5,.9].every(x=>[.1,.5,.9].every(y=>
          el.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y))))
        return {x:r.x,y:r.y,width:r.width,height:r.height,clear}
      })
      const receipt=await button.evaluate(el=>{
        const r=el.getBoundingClientRect(),style=getComputedStyle(el)
        const next=document.querySelector('[data-act=convoyReport]').getBoundingClientRect()
        return {label:el.innerText,opacity:style.opacity,color:style.color,align:style.textAlign,
          rect:[r.x,r.y,r.width,r.height],next:[next.x,next.y,next.width,next.height],
          visible:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      })
      run[stage]={crew,box,receipt,focus:await p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act)}
      console.log(width,stage,run[stage])
      await shot(stage)
      assert.ok(box.clear&&receipt.visible)
      if(!oldReceipt){
        assert.equal(await p.innerText(stop),'Break off · No launches until port')
        assert.match(crew, hunt?/Launched weapons continue/:/Weapons in flight continue/)
      }
      if(stage!=='before'&&!oldReceipt){
        assert.equal(receipt.opacity,'1')
        assert.equal(receipt.align,'left')
      }
      assert.match(crew,hunt?/helicopter/i:/depth charges/i)
      assert.match(await p.innerText('#weaponDrawer'),/Report in 00:36/)
    }
    await use('#ownWeapons')
    await use('[data-act=prepareSingle]')
    for(let i=0;i<4;i++){
      if(await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    await use('[data-act=fire]')
    await use('#contactToggle')
    assert.ok(await button.isEnabled())
    await button.scrollIntoViewIfNeeded()
    await check('before')
    if(method==='pointer')await button.click()
    else await button.press('Enter')
    assert.ok(await button.isDisabled())
    await check('receipt')
    assert.equal(run.receipt.focus,'deskClose')
    assert.equal(await p.innerText('#crewCaption'),'Crew · Kelda sighting accepted')
    assert.match(await button.innerText(),/Fleet accepted Kelda sighting from 00:12/)
    assert.deepEqual(run.receipt.box,run.before.box)
    if(!oldReceipt){
      assert.deepEqual(run.receipt.receipt.rect,run.before.receipt.rect)
      assert.deepEqual(run.receipt.receipt.next,run.before.receipt.next)
    }
    await use('#deskClose')
    await use('#closeWeapons')
    await brief('urgentBrief')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await raw(),after=(await slot()).replay
    assert.deepEqual(after.inputs,[...original,[start,'prepare','single'],[start+4,'fire',null],[start+4,'submitSighting','C05']])
    run.commands=after.inputs.slice(original.length)
    run.journal=createHash('sha256').update(saved).digest('hex')
    await p.reload()
    await resume(start+4)
    await use('#ownWeapons')
    await use('#contactToggle')
    assert.ok(await button.isDisabled())
    await check('continued')
    assert.equal(await raw(),saved)
    assert.deepEqual(run.continued.box,run.receipt.box)
    assert.deepEqual(run.continued.receipt,run.receipt.receipt)
    if(method==='keyboard'){
      for(let i=0;i<90&&!await p.locator(stop).evaluate(el=>el===document.activeElement);i++)await p.keyboard.press('Tab')
      assert.ok(await p.locator(stop).evaluate(el=>el===document.activeElement))
      await p.keyboard.press('Space')
    }else{
      const {x,y,width,height}=run.before.box
      await p.mouse.click(x+width/2,y+height/2)
    }
    await shot('withdrawn')
    assert.equal(await p.innerText('#clock'),clock(start+4))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await helm(),run.helm)
    assert.ok(!await p.isVisible(stop))
    assert.equal(await p.innerText('#crewCaption'),'Crew · Break off · Hold fire')
    assert.match(await p.innerText('#weaponDrawer'),/Report in 00:36/)
    assert.ok(!await p.isVisible('#patrolDesk'))
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const final=(await slot()).replay
    assert.deepEqual(final.inputs,[...after.inputs,[start+4,'breakOff',null]])
    run.withdrawnJournal=createHash('sha256').update(await raw()).digest('hex')
    assert.equal(final.state.battle.pending,start+40)
  }
  async function saveAndPreview(stage,expected){
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    assert.equal(await raw(),expected)
    await p.reload()
    const entry=p.locator('#continueCareer:visible')
    if(method==='pointer')await entry.hover()
    else await reach(entry)
    await p.waitForSelector('#continueCareer.preferred')
    run[stage]=await p.innerText('#menuHint')
    console.log(stage,run[stage])
    const hint=p.locator('#menuHint')
    assert.ok(await hint.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.bottom<=innerHeight&&r.right<=innerWidth&&el.scrollHeight<=el.clientHeight+1
    }))
    if(oldPreview)assert.doesNotMatch(run[stage],/Kelda sighting/)
    else assert.ok(run[stage].endsWith('Kelda sighting · '+(stage==='privatePreview'?'Unsent':'Fleet accepted')))
    await shot(stage)
    const replay=(await slot()).replay
    assert.equal(replay.state.time,submitAt)
    assert.equal(replay.state.battle.pending-submitAt,mission==='sweep'?36:24)
    await resume(submitAt)
    return replay.inputs
  }
  async function expireJump(){
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await resume(191)
    const key=name=>p.keyboard.press(name)
    const active=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act)
    await p.locator('#contactToggle').press('Space')
    assert.equal(await active(),'deskClose')
    assert.ok(await p.isVisible('#fleetJump'))
    run.sensors=await p.locator('#surveyStations').boundingBox()
    await key('Shift+ArrowDown')
    assert.equal(await active(),'deskClose')
    await key('Tab')
    assert.notEqual(await active(),'submitSighting')
    await key('Shift+Tab')
    assert.equal(await active(),'deskClose')
    await key('ArrowDown')
    assert.equal(await active(),'submitSighting')
    await shot('last')
    await key('x')
    await p.clock.fastForward(1000)
    assert.equal(await p.innerText('#clock'),clock(192))
    assert.ok(!await button.isVisible())
    assert.ok(!await p.isVisible('#fleetJump'))
    run.restored=await active()
    assert.equal(run.restored,'deskClose')
    await key('ArrowDown')
    assert.equal(await active(),'deskClose')
    assert.deepEqual(await p.locator('#surveyStations').boundingBox(),run.sensors)
    await shot('expired')
    await key('Space')
    assert.equal(await active(),'contactToggle')
    assert.equal(await p.innerText('#clock'),clock(192))
    assert.equal(await raw(),initial)
  }
  try{
    if(expiry)return await expireJump()
    if(urgent)return await urgentDecision()
    if(magazine)return await weaponsFirst()
    if(checkSources)return await sources()
    if(paired)await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    if(paired)await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await resume(paired?12:submitAt)
    if(preparing||outgoing){
      await use('#ownWeapons')
      if(paired){
        await use(mission==='sweep'?'[data-act=prepareSingle]':'[data-act=prepareVls]')
        await p.keyboard.press('n')
        for(let i=0;i<25&&!await p.isVisible('[data-act=pause].active');i++)await p.clock.fastForward(500)
        assert.equal(await p.innerText('#clock'),clock(submitAt))
        assert.ok(await p.isVisible('[data-act=pause].active'))
      }
      await use(outgoing?'[data-act=fire]':'[data-act=prepareSingle]')
      if(keys)await p.keyboard.press('Escape')
      else await use('#closeWeapons')
    }
    await brief('local')
    if(paired){
      run.privateInputs=await saveAndPreview('privatePreview',unsent)
      run.privateJournal=createHash('sha256').update(unsent).digest('hex')
      await store('unsent',unsent)
      await brief('unsentReload')
      assert.equal(run.unsentReload,run.local)
    }
    await use('#contactToggle')
    assert.match(await button.innerText(),/Send Kelda sighting/i)
    assert.ok(await button.isEnabled())
    if(navigation)run.offer=await receiptView()
    await shot('contacts')
    if(jump&&keys){
      const active=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act)
      const stations=()=>p.locator('#surveyStations').boundingBox()
      const sensors=await stations()
      assert.equal(await active(),'deskClose')
      assert.ok(await p.isVisible('#fleetJump'))
      await p.keyboard.press('ArrowDown')
      assert.equal(await active(),'submitSighting')
      assert.ok(!await p.isVisible('#fleetJump'))
      await p.keyboard.press('ArrowUp')
      assert.equal(await active(),'deskClose')
      await p.keyboard.press('ArrowDown')
      assert.equal(await active(),'submitSighting')
      assert.deepEqual(await stations(),sensors)
      assert.deepEqual(await receiptView(),run.offer)
      assert.equal(await raw(),unsent)
      assert.equal(await p.innerText('#clock'),clock(submitAt))
      await shot('focused')
      run.jump={sensors,focus:await active()}
    }
    await use('[data-act=submitSighting]')
    await checkAccepted()
    run.accepted=await button.innerText()
    if(navigation){
      run.receipt=await receiptView()
      assert.deepEqual(run.receipt,run.offer)
      assert.equal(await p.evaluate(()=>document.activeElement.id),'deskClose')
    }
    if(jump&&keys){
      assert.ok(!await p.isVisible('#fleetJump'))
      await p.keyboard.press('ArrowDown')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'deskClose')
      assert.deepEqual(await p.locator('#surveyStations').boundingBox(),run.jump.sensors)
    }
    await shot('accepted')
    if(keys)await p.keyboard.press('Escape')
    else await use('#deskClose')
    if(navigation)assert.equal(await p.evaluate(()=>document.activeElement.id),'contactToggle')
    await brief('sent')
    if(paired){
      const actual=await saveAndPreview('acceptedPreview',accepted)
      assert.equal(run.acceptedPreview,oldPreview?run.privatePreview:run.privatePreview.replace('Unsent','Fleet accepted'))
      assert.deepEqual(actual,[...run.privateInputs,[submitAt,'submitSighting','C05']])
    }else{
      await p.keyboard.press('Escape')
      await use('[data-act=leaveCareer]')
      await use('[data-act=saveCaptainExit]')
      await p.waitForSelector('#continueCareer')
      assert.equal(await raw(),accepted)
      await p.reload()
      await resume(submitAt)
    }
    await brief('sentReload')
    assert.equal(run.sent,run.sentReload)
    await use('#contactToggle')
    await checkAccepted()
    if(navigation)assert.deepEqual(await receiptView(),run.receipt)
    await shot('restored')
    if(preparing||outgoing){
      assert.equal(await raw(),accepted)
      run.journal=createHash('sha256').update(accepted).digest('hex')
      return
    }
    await p.evaluate(([key,value])=>localStorage.setItem(key,value),[captainKey,returning])
    await p.reload()
    await resume(time)
    await use('[data-act=pause]')
    await p.waitForSelector('#nextWar')
    run.port=await p.innerText('#panel')
    await shot('port')
    assert.match(run.port,/Kelda/i)
    assert.ok(run.port.includes('Kelda sighting accepted · 06:'+clock(submitAt)+' UTC'))
    if(late)assert.equal(run.port.includes('Observed 06:00:12 UTC'),!oldOrders)
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    if(mission==='raider')assert.match(run.port,/Intercept Kelda incomplete/)
    assert.match(run.port,/0 t confirmed/)
    await store('port',await raw())
    const port=await slot()
    assert.equal(port.reports[0].time,time+1)
    assert.deepEqual(port.reports[0].sunk,[])
    await use('#nextWar')
    assert.equal(await p.locator('[data-war=raider]').count(),0)
    await use('[data-war=pursuit]')
    run.orders=await p.innerText('#panel')
    if(oldOrders||prior)assert.ok(run.orders.includes('From your 06:'+clock(submitAt)+' report'))
    else assert.match(run.orders,/Sighted 18 Jun 06:00:12 UTC/)
    assert.match(run.orders,/expires three minutes after departure/)
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    await shot('orders')
    assert.match(run.orders,/Pursue Kelda/i)
    await use('#sailWar')
    assert.deepEqual((await slot()).reports,port.reports)
    assert.equal(await p.innerText('#clock'),'00:00')
    await pursuit('sailed')
    const saved=await raw()
    await store('pursuit',saved)
    await p.reload()
    await resume(0)
    assert.equal(await raw(),saved)
    await pursuit('reloaded')
    assert.equal(run.reloaded,run.sailed)
    assert.equal(run.sailedBrief,run.reloadedBrief)
    await use('#unitList [data-unit=C05]')
    assert.ok(!await button.isVisible())
    await use('#deskClose')
    await use('#ownWeapons')
    assert.ok(await p.isEnabled('[data-act=prepareSingle]'))
    assert.equal(await raw(),saved)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  if(navigation){
    for(const mission of ['raider','sweep']){
      for(const size of [[1440,900,120],[1920,1080,150]])
        for(const method of ['keyboard','pointer'])await play(...size,method,false,mission)
      for(const key of ['privateJournal','journal','accepted','privatePreview','acceptedPreview'])
        assert.equal(new Set(report.runs.slice(-4).map(r=>r[key])).size,1,key)
    }
  }else{
    await play(1440,900,120,'keyboard')
    await play(1920,1080,150,'pointer',urgent)
  }
  if(urgent){
    await play(1440,900,120,'pointer',true)
    await play(1920,1080,150,'keyboard')
    for(const [a,b] of [[0,3],[1,2]]){
      assert.equal(report.runs[a].journal,report.runs[b].journal)
      assert.equal(report.runs[a].withdrawnJournal,report.runs[b].withdrawnJournal)
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
