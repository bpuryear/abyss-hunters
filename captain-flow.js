import {clock} from './operations.js'
import {recentPatchNotice} from './review.js'
import {localKeldaReport} from './contact-watch.js'
import {preparedSummary,withdrawalReport} from './launch-panel.js'
import {crewAssignment} from './integrity.js'
import {evadeSeconds} from './incoming-watch.js'
import {crewCalls} from './crew-call.js'
import {holdingFire} from './escort-response.js'
import {laneReadout} from './watch-line.js'
import {patrolWork} from './patrol-task.js'
import {patchBlocked,patchCause,patchOffer} from './patch.js'
import {yardWork,vlsRule,vlsStock,warOrders,availableOrders,patrolTargets,optionalTargetLine,targets,tourOver,warPatrolLimit,displacement,warInventory,heavyStore} from './war-patrol.js'
import {drawReturnChart} from './return-chart.js'
import {patrolTraffic,campaignStamp,duration,nextMorning,patrolBudget,patrolRemaining} from './captain-calendar.js'
import {diversionAt,reopenAt,utc,recoveryOffered,collectedFreePier,freePierWindow,volunteerPierWindow,reliefNews,atLinden,lindenSecond,inYardAtDeparture,ceasefireAt,missedDeparture,surveyOffered,morrowWindow,ferryUpdate} from './captain-calendar.js'
import {yardSummary,ferryCredit,firstDuty,portUpdate,retrospective,serviceRecord,lossRecord} from './captain-review.js'
import {captainKey,loseCommand,restoreEarlier,saveWar,loadCaptain,saveCaptain,settleCaptain,nextCaptain,endCaptain,stayCaptain,waitCaptain} from './captain-save.js'
import {captainForm,secondBoard} from './captain-ui.js'
import {careerTask,incompleteAssignment,returnProgress,statementNotice} from './captain-watch.js'
import {startWarPatrol,startCareerPatrol,approachCourses,freeHeading} from './captain-patrol.js'

// Operation time starts at 06:00 UTC on 18 June.
const warDay=t=>18+Math.floor((21600+t)/nextMorning)
export const sailingDay=service=>warDay(nextMorning+(service?.delay??0))

const datedUTC=t=>warDay(t)+' Jun '+utc(t,true)+' UTC'

// Patrol entries are headed by the sailing date. Either event can fall
// after midnight, including when the yard delayed the second departure.
export function sightingRecord({time,observed},departure=0){
  const stamp=t=>warDay(departure+t)===warDay(departure)?utc(departure+t,true)+' UTC':datedUTC(departure+t)
  return 'Kelda sighting accepted · '+stamp(time)+(time===observed?'':' · Observed '+stamp(observed))
}

function convoyLog(service){
  const t=service?.arrived
  return t==null?'':'<small>Convoy log · '+datedUTC(t)+' · Fjord reached the pilot station.</small>'
}

export function returnDamage({repairBays,atReturn}){
  if(!atReturn)return ''
  const {trend,level,pumping,cap}=atReturn
  const leaks=repairBays.length?repairBays.join(' and ')+(repairBays.length===1?' leak':' leaks'):'No open leaks'
  const status=pumping&&trend==='Holding'?'Pumps holding water at '+level:
    (pumping?'Pumps on · ':'')+'Water '+level+' '+trend.toLowerCase()
  return leaks+' · '+status+(cap?' · '+cap+' kn limit':'')
}

export function warService(service,departure=false,optional=false,repairBays){
  if(!service)return ''
  const work=yardWork(service,repairBays).map(([name,seconds])=>name+' ('+duration(Math.floor(seconds))+')')
  const stamp=t=>warDay(t)+' Jun '+utc(t,true)
  const sail=nextMorning+service.delay
  const absent=service.repairs.map(id=>targets[id].name).join(' and ')
  const ship=absent?'<small>'+absent+' under repair · Unavailable '+(departure?'on this patrol':'next patrol')+'</small>':''
  const stores=service.ammo+' torpedo'+(service.ammo===1?'':'es')+' retained'
  const heavy=!service.heavy&&service.ammo?'Weapons → Heavy · Firing uses your last upgrade + 1 torpedo':heavyStore(service.heavy,service.ammo)
  const finish=service.returnAt+service.seconds
  // Display elapsed service to the same whole second as the UTC stamps.
  // Retain exact damage and service times for replay and journal validation.
  const delay=duration(Math.floor(service.delay))
  const elapsed=duration(Math.floor(service.seconds))
  const budget=duration(Math.ceil(nextMorning-service.delay))+' at sea'
  const timing=optional?'':finish<sail?' · Wait for scheduled sailing':service.delay?' · Sail immediately':''
  const schedule=optional?'Optional free patrol · Sail '+stamp(sail)+' UTC':
    service.delay?'Service delayed sailing by '+delay:'Scheduled sailing · '+stamp(sail)+' UTC'
  return `<section class="warService">
    <div class="warRow"><strong>${departure?'Faslane service complete':'Sable service · '+elapsed}</strong><span>${departure?elapsed:stores}</span></div>
    ${departure||service.reload?'':'<small>1 VLS round retained</small>'}
    ${departure||optional?'':'<small>'+heavy+'</small>'}
    <small>${departure?'Hull 100% · 2 repair kits'+(service.delay?' · Sailing delayed '+delay:''):work.join(' · ')}</small>
    ${departure?'':'<small>Ready '+stamp(finish)+' UTC'+timing+'</small>'}
    ${departure?'':'<small>'+schedule+' · '+budget+'</small>'}
  </section>${ship}${convoyLog(service)}`
}

const assignment=c=>({ferry:'Ferry request',onward:'Island mail',replacement:'Pier supplies',recovery:'Recorder recovery',survey:'Weather survey'})[c.mission]??'Free patrol'
const date=(c,elapsed)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'UTC'}).format(Date.parse(c.departure)+1000*elapsed).replace(',',' ·')+' UTC'
function escapeName(name){
  return name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

// Keep the original West departure pose for old journals. New patrols
// carry an explicit manual heading order that can be edited before unpausing.
export function prepareDeparture(c,approach=false){
  const {mission,events,seed}=c
  const state=startCareerPatrol(mission,events.includes('lark-sailing'),seed,events.includes(morrowWindow),atLinden(c),events.includes(freePierWindow),events.includes(volunteerPierWindow))
  const inputs=[[0,'ocean207-2',0,'manual']]
  const free=mission==='free'||mission==='explore'
  if(free||approach){
    state.targetHeading=free?freeHeading(atLinden(c)):approachCourses[mission].heading
    inputs.push([0,'heading',state.targetHeading])
  }
  return {state,inputs}
}

function waitDuration(seconds){
  const m=Math.floor(seconds/60),s=seconds%60
  return m&&s?m+'m '+s+'s':m?m+'m':s+'s'
}

export function campaignHint({career,loss,ended,inPort,replay}){
  if(!career)return 'Campaign checkpoint unreadable.'
  const elapsed=loss?.time??(Date.parse(career.calendar)-Date.parse(career.departure))/1000
  const status=loss?'Command lost':ended?'Ceasefire':inPort?'In port · Faslane':assignment(career)
  const summary=['Commander '+career.name,career.boat,status,date(career,elapsed)]
  if(!replay)return summary.join(' · ')
  const {state}=replay
  const {task,deadline}=careerTask(state,waitDuration)
  const watch=[state.goal.name+' selected']
  // Closures and holds take priority on Watch. Keep the patrol result
  // independently so the same route warning can't hide a different outcome.
  const {pickup,survey,suppliesAt,ferry}=state.battle.career
  const resolved=pickup&&(pickup.at!=null||state.time>=pickup.due)
  const closed=task===state.goal.name+' closed'
  const holding=state.battle.plan.seconds>0
  if(suppliesAt)summary[2]=survey?'Report sent · Supplies aboard':'Recorder + supplies aboard'
  else if(resolved)summary[2]=pickup.maxSpeed?(pickup.at?'Weather recorder aboard':'Recorder signal lost'):(career.mission==='explore'?pickup.cargo:status)+(pickup.at!=null?' aboard':' · Transfer missed')
  else if(closed||holding){
    if(survey?.at)summary[2]='Weather report sent'
    else if(survey&&state.time>=survey.due)summary[2]='Survey expired'
    else if(ferry?.responder)summary[2]=ferry.responder==='Sable'?'Passengers aboard':
      ferry.responder==='Lark'?'Lark covered Morrow':'Morrow still waiting'
  }
  if(closed)watch.push('Closed')
  else if(!holding){
    if(task.startsWith(status+' · '))summary[2]=task
    else if(!resolved&&task!==status&&task!==summary[2])watch.push(task)
  }
  if(!deadline.startsWith('Return via '))watch.push(deadline)
  const notice=statementNotice(state)
  if(notice)watch.push(notice)
  watch.push('Chart paused')
  return summary.join(' · ')+'\n'+watch.join(' · ')
}

// A temporary absence changes the port decision, never journal validity.
export function standingDown({reports,replay}){
  return !replay&&reports.length===1&&!!reports[0].exit&&!tourOver(reports)&&
    patrolTargets(reports[0]).length===0
}

// Match the playable board. A receipt alone cannot guarantee another departure.
function pursuitLead(reports){
  if(reports.length!==1||tourOver(reports))return ''
  const first=reports[0]
  return availableOrders(first.sunk,first).includes('pursuit')?
    'Your sighting unlocked Pursue Kelda. Choose it for a 3-minute Fleet track starting at departure.':''
}

export function warHint({career,replay,reports}){
  const boat='Commander '+career.name+' · HMS Sable · '
  if(standingDown({reports,replay}))return boat+'Standing down at Faslane\nOperation report available · No further assignment'
  if(!replay){
    const status=!reports.at(-1)?.exit?'Command lost':tourOver(reports)?'Operation report':'Faslane · Patrol report'
    return [boat+status,reports.at(-1)?.loss,pursuitLead(reports)].filter(Boolean).join('\n')
  }
  const s=replay.state,b=s.battle
  const {work,blockedRoom}=patrolWork(s)
  const withdrawn=holdingFire(b)
  const vls=vlsStock(b)+' aboard'
  const selected=b.traffic.diverted?'alternate':'main'
  const reserved=b.exitBooking?.lane
  // A booking fixes the hold duration. Traffic may still block either circle.
  const lane=laneReadout(s,selected,patrolTraffic(s))
  const route=lane.title+' selected'+(reserved===selected?' and booked for Sable':'')
  const paused='Chart and timers paused'
  const summary=[]
  if(!reserved&&!lane.closed)summary.push(paused+' · '+route+' · '+vls)
  else{
    summary.push(paused+' · '+vls)
    const reason=lane.text.replace(/^(Blocked|Closed) · /,'')
    summary.push(route+(lane.closed?' · Hold blocked · '+reason:''))
    if(reserved&&reserved!==selected){
      const other=laneReadout(s,reserved,patrolTraffic(s))
      summary.push(other.title+' booked for Sable'+(other.closed?' · '+other.text:''))
    }
  }
  const offer=patchOffer(s)
  const threats=[]
  if(offer){
    const seconds=Math.min(offer.left,Math.ceil(s.deadline-s.time))
    const name=offer.key[0].toUpperCase()+offer.key.slice(1)
    const cause=patchCause(b)
    const decision=offer.unsafe?name+' · '+patchBlocked+' · Window closes in '+seconds+' s':
      name+' patch · Decide in '+seconds+' s'
    threats.push(cause==='Sable'?decision:cause+' · '+decision)
  }else if(b.patch?.remaining){
    work.push({seconds:b.patch.remaining,text:crewAssignment(s)})
  }else if(s.repairing){
    work.push({seconds:s.repairing,text:crewAssignment(s)+' · '+(b.repairResume?'16 kn queued':'Stay stopped')})
  }
  const jobs=work.sort((a,b)=>a.seconds-b.seconds).map(job=>job.text)
  if(blockedRoom)jobs.push(blockedRoom+' blocked')
  if(b.pumping)jobs.push('Pumps running')
  // Keep concurrent warnings distinct. Only the crew's public calls may
  // reveal a splash, a miss or the purpose of an aircraft overhead.
  const {call,escort,flight,incoming}=crewCalls(s)
  // Lead with the chart's primary call and retain every other public report once.
  for(const report of new Set([call,incoming,escort,flight])){
    if(!report)continue
    const [title,detail,decision]=report
    if(offer&&decision){
      threats.push(title+' · Resolve the patch decision first.')
      continue
    }
    const cost=!decision?'':report===incoming?' Evade blocks fire '+evadeSeconds+'s.':
      withdrawn?'':' Break off blocks new launches until port.'
    threats.push(title+' · '+detail+cost)
  }
  const holdExplained=escort&&b.response.withdrawn&&b.response.outcome!=='interrupted'||
    flight&&b.flight.phase==='hunt'&&b.flight.withdrawn
  const status=b.plan.seconds&&incompleteAssignment(b)&&(!withdrawn||b.pending)?' incomplete':''
  // The booked lane can differ from the circle earning return credit.
  const progress=returnProgress(s)
  const notice=recentPatchNotice(s,replay.review??[])
  // An accepted sighting remains on file after the local track expires.
  let sighting=''
  if(b.committed&&work.some(job=>job.shown)&&!threats.length&&!withdrawn&&!notice){
    if(b.career.sighting)sighting='Kelda sighting · Fleet accepted'
    else if(localKeldaReport(s))sighting='Kelda sighting · Unsent'
  }
  return [
    boat+warOrders[b.career.mission].title+status+' · '+campaignStamp(s),
    ...threats,preparedSummary(s,!offer&&incoming?.[2]?evadeSeconds:0),...withdrawalReport(s),
    ...summary,patrolRemaining(s),
    withdrawn&&!holdExplained&&'Hold fire until port',
    progress&&progress+' to end patrol via '+s.goal.name,jobs.join(b.pending?'\n':' · '),
    notice,sighting
  ].filter(Boolean).join('\n')
}

export function captainFlow(show,launch,button,home){
  let captain,expected,preview
  function dismissPreview(){preview=undefined}
  function refresh(){
    dismissPreview()
    const slot=loadCaptain()
    if(slot.career?.version===2)preview=slot
    const resume=document.getElementById('continueCareer')
    resume.hidden=!slot.career&&!(slot.error&&slot.raw)
    resume.dataset.hint=preview?warHint(slot):campaignHint(slot)
  }
  function takePreview(){
    // Launch mutates the replay. Transfer ownership only once and only if
    // storage still contains the exact journal validated for the title.
    const slot=preview
    dismissPreview()
    if(!slot)return loadCaptain()
    let raw
    try{raw=globalThis.localStorage.getItem(captainKey)}
    catch{return {}}
    return raw===slot.raw?slot:loadCaptain({getItem:()=>raw})
  }
  let war
  function create(name='',priorSeed=7,back){
    captainForm(show,(entered,seed)=>{
      const prior=loadCaptain()
      const fresh={career:{version:2,name:entered,seed},raw:prior.raw,reports:[],journal:[]}
      function choices(){
        orders(fresh,mission=>{
          if(!prior.raw)return depart(fresh,mission)
          const priorName=prior.career?'Commander '+escapeName(prior.career.name)+'’s campaign':'the unreadable campaign checkpoint'
          show('Replace saved campaign?','<p>Starting this patrol will replace '+priorName+'.</p><button id="replaceCareer">Replace and sail</button><button id="keepCareer" data-keep-board>Keep campaign</button>','')
          document.getElementById('replaceCareer').onclick=()=>depart(fresh,mission)
          const keep=document.getElementById('keepCareer')
          keep.onclick=choices
          keep.focus()
        },()=>create(entered,seed,back))
      }
      choices()
    },name,priorSeed)
    if(back){
      const cancel=document.querySelector('#panel [data-act=close]')
      cancel.dataset.keepBoard=''
      cancel.onclick=e=>{e.stopPropagation();back()}
    }
  }
  function letterhead(stamp,name){
    return `<div class="warStamp"><svg aria-hidden="true"><use href="#sable"/></svg>${stamp}</div>
      <div class="warRow"><strong>HMS Sable</strong><span>Commander ${escapeName(name)}</span></div>`
  }
  function heading(){
    const title=document.getElementById('panelTitle')
    document.querySelector('.warOrders .warStamp').after(title)
  }
  function assignmentState(slot,mission){
    return startWarPatrol(slot,mission)
  }
  function orders(slot,sail,cancel){
    const sunk=slot.reports.flatMap(r=>r.sunk)
    const choices=availableOrders(sunk,slot.reports[0])
    const preview=assignmentState(slot,choices[0])
    const patrol=slot.reports.length+1
    const title=patrol===1?'War orders':'Patrol '+patrol+' of '+warPatrolLimit
    const optional=patrol===warPatrolLimit&&standingDown(slot)
    const sailLabel=optional?'Sail on final free patrol':patrol===warPatrolLimit?'Lock final assignment and sail':'Accept and sail'
    show(title,`<div class="warOrders departure">
      ${letterhead((slot.reports.length?'Sail · ':'')+campaignStamp(preview,true),slot.career.name)}
      ${sunk.length?'<p>'+targets[sunk[0]].name+' confirmed sunk on the previous patrol.</p>':''}
      ${warService(slot.reports[0]?.service,true)}
      <div class="warChoices" role="group" aria-label="Assignment">${choices.map(key=>'<button data-war="'+key+'">'+warOrders[key].title+(key==='pursuit'?'<small>Sighted '+datedUTC(slot.reports[0].sighting.observed)+'</small>':'')+'</button>').join('')}</div>
      <p id="warBrief" aria-live="polite"></p>
      <div class="warRow"><strong>Return via either exit</strong><span>${patrolBudget(preview)} available</span></div>
      <p>${warInventory(preview.battle,true)}</p>
      <small id="verticalOrder"></small>
      <button class="sail" id="sailWar"${optional?' aria-label="'+sailLabel+'"':''}>${sailLabel}</button>
      <button id="warBack" data-keep-board>${optional?'Back to port':'Back'}</button></div>`,'',false,'captain')
    heading()
    const buttons=document.querySelectorAll('[data-war]')
    function choose(key){
      for(const el of buttons)el.setAttribute('aria-pressed',String(el.dataset.war===key))
      const assignment=warOrders[key]
      const listed=patrolTargets(preview.battle.career)
      const secondary=listed.find(id=>id!==assignment.id)
      document.getElementById('warBrief').textContent=key==='sweep'?
        optionalTargetLine(listed)+'. '+assignment.brief+(optional?' Sailing skips to departure.':''):
        assignment.brief+(secondary?' Sinking '+targets[secondary].name+' earns tonnage only.':'')
      document.getElementById('verticalOrder').textContent='VLS · '+vlsRule(preview.battle,listed)+
        (listed.includes('C05')?'. Can damage Kelda. W tracks the launch.':'.')
      document.getElementById('sailWar').onclick=()=>sail(key)
    }
    for(const el of buttons)el.onclick=()=>choose(el.dataset.war)
    document.getElementById('warBack').onclick=cancel
    choose(choices[0])
    buttons[0].focus()
  }
  function depart(slot,mission){
    const state=assignmentState(slot,mission)
    const inputs=[[0,'ocean207-2',0,'manual']]
    const saved=saveWar(slot.career,slot.journal,state,inputs,slot.raw)
    if(!saved.ok)return failed(saved.reason,false)
    war=saved
    captain=slot.career
    launch(state,inputs)
  }
  function warPort(viewReport=false,focus='.sail'){
    const {reports}=war,last=reports.at(-1)
    const done=tourOver(reports)
    const names=ids=>ids.map(id=>targets[id].name).join(' and ')
    const sunk=reports.flatMap(r=>r.sunk)
    const total=displacement(sunk).toLocaleString('en-GB')
    const standby=standingDown(war)
    const header=`<canvas id="returnChart" aria-hidden="true" width="1600" height="1000"></canvas>
      ${letterhead((last.exit?'Faslane':'At sea')+' · '+last.stamp,captain.name)}`
    function display(title,body){
      show(title,`<div class="warOrders return">${header}${body}</div>`,'',false,'captain')
      heading()
      drawReturnChart(document.getElementById('returnChart'),last)
      document.querySelector('.warOrders '+focus).focus()
    }
    function reviewOrders(){
      orders(war,mission=>depart(war,mission),()=>warPort(false,'#nextWar'))
    }
    if(standby&&!viewReport){
      display('Standing down at Faslane',`
        <div class="warRow"><strong>${sunk.length?names(sunk)+' sunk':'No confirmed sinking'}</strong><span>${total} t confirmed</span></div>
        <p>${names(last.service.repairs)} under repair · No further assignment</p>
        <button class="sail" id="operationReport">Operation report</button>
        <div class="portChoices">
          <button id="nextWar">Preview free patrol · No assigned targets</button>
          ${button('home','Title screen')}
        </div>`)
      document.getElementById('operationReport').onclick=()=>warPort(true)
      document.getElementById('nextWar').onclick=reviewOrders
      return
    }
    // Reconstruct the offer before the second patrol changed the roster.
    const first=reports[0]
    const pursuitOffered=reports.length===2&&availableOrders(first.sunk,first).includes('pursuit')
    const record=reports.map((r,i)=>{
      const assignment=warOrders[r.mission]
      const incidents=r.incidents?.map(e=>clock(e.at)+' '+escapeName(e.line)).join(' · ')
      const outcome=r.exit?'Returned via '+r.exit+' · Hull integrity '+Math.floor(r.hull)+'%'+(r.repairBays?.length?' (excludes systems)':''):
        r.hull?'Overdue. Command ended.':'HMS Sable lost.'+(r.loss?' '+escapeName(r.loss):'')
      const damage=returnDamage(r)
      const assignedLoss=assignment.id&&r.sunk.includes(assignment.id)
      const status=!assignment.id?'':!assignedLoss?' incomplete':r.exit?' complete':' · Target sunk'
      return `<section>
      <div class="warRow"><strong>${i?sailingDay(reports[0].service):18} Jun · ${assignment.title}${status}</strong><span>${duration(r.time)}</span></div>
      <small>${r.sighting?sightingRecord(r.sighting,i?nextMorning+(first.service?.delay??0):0)+'<br>':''}${!i&&pursuitOffered?'Your sighting replaced Intercept Kelda with Pursue Kelda in the next orders.<br>':''}${incidents?'Elapsed '+incidents+'<br>':''}${outcome}${damage?'<br>'+escapeName(damage):''}</small>
      <p>${r.sunk.length?names(r.sunk)+' confirmed sunk · '+displacement(r.sunk).toLocaleString('en-GB')+' t.':'No confirmed sinking.'}${assignment.id&&!assignedLoss&&r.sunk.length?' Secondary target only.':''} ${r.damaged.length?names(r.damaged)+' damaged. No tonnage credited.':''}</p>
    </section>`
    }).join('')
    const next=!last.exit?'No further orders.':last.service?.delay>=86400?'Operation ended during repairs.':done?sunk.length===2?'Convoy route clear. HMS Sable stands down.':'Operation ended. No further patrols.':
      pursuitLead(reports)||'New orders await at Faslane.'
    const homeButton=button('home','Title screen')
    const actions=standby?
      `<button class="sail" id="reportBack" data-keep-board>Back</button>
       <div class="portChoices"><button id="newCampaignWar">New campaign</button>${homeButton}</div>`:
      (done?'<button id="newCampaignWar" class="sail">New campaign</button>':'<button id="nextWar" class="sail">Review next orders</button>')+homeButton
    display(!last.exit?'Command lost':done||standby?'Operation report':'Patrol report',`
      ${record}
      <div class="warRow total"><strong>${done||standby?'Total enemy tonnage sunk':'Enemy tonnage sunk this patrol'}</strong><span>${total} t confirmed</span></div>
      ${done?convoyLog(first.service):warService(last.service,false,standby,last.repairBays)}
      ${done||last.service?'':'<small>Sable’s stores · '+heavyStore(last.heavySpent)+'</small>'}
      ${standby?'':'<p>'+next+'</p>'}
      ${actions}`)
    if(standby)document.getElementById('reportBack').onclick=()=>warPort()
    if(done||standby)document.getElementById('newCampaignWar').onclick=()=>create('',7,()=>warPort(standby,'#newCampaignWar'))
    else document.getElementById('nextWar').onclick=reviewOrders
  }
  function resume(){
    const slot=takePreview()
    if(!slot.career)return show('Campaign unavailable','<p>The saved patrol is missing or unreadable. No checkpoint has been changed.</p>')
    captain=slot.career
    expected=slot.raw
    if(captain.version===2){
      war=slot
      return slot.replay?launch(slot.replay.state,slot.replay.inputs,slot.replay):warPort()
    }
    if(slot.loss)return lost(slot)
    if(slot.ended)return retrospective(show,captain,home)
    if(captain.waiting)return awaitNews()
    if(slot.inPort)return port()
    launch(slot.replay.state,slot.replay.inputs,slot.replay)
  }
  function record(s){
    if(s.battle.career.war)return '<p>Commander '+escapeName(captain.name)+' · HMS Sable<br>'+campaignStamp(s)+' · '+warOrders[s.battle.career.mission].title+'</p>'
    return '<p>Commander '+escapeName(captain.name)+' · Royal Navy<br>HMS Sable · Faslane<br>'+date(captain,s.time)+' · '+assignment(captain)+'</p>'+(reliefNews(captain)?'<p>'+reliefNews(captain)+'</p>':'')
  }
  function pause(s){
    show('Patrol paused',record(s)+button('close','Resume')+button('saveCaptain','Save patrol')+button('settings','Settings')+button('leaveCareer','Leave'),'',false,'pause')
  }
  function failed(reason,atSea){
    const message=reason==='changed'?'Another tab changed the campaign. The newer save was kept.':reason==='invalid'?'This patrol could not be verified. The previous save was kept.':'Browser storage is unavailable. Check free space and try again.'
    show('Patrol not saved','<p>'+message+'</p>'+button(atSea?'menu':'close',atSea?'Back to patrol menu':'Back'),'')
  }
  function save(s,inputs,leave){
    const combat=s.battle.career.war
    const result=combat?saveWar(captain,war.journal.slice(0,-1),s,inputs,war.raw):saveCaptain(captain,s,inputs,expected)
    if(combat&&result.ok)war=result
    if(!result.ok)return failed(result.reason,true)
    expected=result.raw
    if(leave)return home()
    show('Patrol saved',record(s)+button('close','Resume')+button('home','Title screen'),'')
  }
  function sailAgain(mission,linden,approach){
    const next=nextCaptain(captain,mission,linden)
    if(!next)return port()
    const {state,inputs}=prepareDeparture(next,approach)
    const saved=saveCaptain(next,state,inputs,expected)
    if(!saved.ok)return portError(saved.reason)
    captain=next
    expected=saved.raw
    launch(state,inputs)
  }
  function portError(reason){
    const message=reason==='changed'?'Another tab changed the campaign. Its save was kept.':'Could not save this return or departure. Continue campaign opens the last saved checkpoint.'
    show('Campaign not saved','<p>'+message+'</p>'+button('home','Title screen'),'')
  }
  function conclude(state){
    const saved=endCaptain(captain,state,expected)
    if(!saved.ok)return portError(saved.reason)
    captain=saved.career
    expected=saved.raw
    retrospective(show,captain,home)
  }
  function awaitNews(){
    const start=Date.parse(captain.calendar.slice(0,10)+'T06:00:00Z')
    const elapsed=(Date.parse(captain.calendar)-start)/1000
    show('Faslane · Radio watch','<p>19 June 1984 · <span id="radioTime"></span> UTC</p>'+
      (reliefNews(captain)?'<p>'+reliefNews(captain)+'</p>':'')+
      (captain.stayed?'<p>HMS Sable remained in port. '+portUpdate(captain)+'</p>':'')+
      (ferryUpdate(captain)?'<p>'+ferryUpdate(captain)+'</p>':'')+
      '<p>North Haven traffic cleared East at 06:35. Both delegations will report from Reykjavík at 06:45.</p>'+
      '<button id="waitNormal">Listen at 1×</button><button id="waitFast">Listen at 32×</button>'+button('home','Title screen'),'')
    const clock=document.getElementById('radioTime')
    const stamp=t=>clock.textContent=new Date(start+t*1000).toISOString().slice(11,19)
    stamp(elapsed)
    const normal=document.getElementById('waitNormal'),fast=document.getElementById('waitFast')
    function listen(rate){
      normal.disabled=fast.disabled=true
      let time=elapsed
      function tick(){
        if(!clock.isConnected||!clock.closest('dialog')?.open)return
        stamp(++time)
        if(time>=ceasefireAt)return conclude(null)
        setTimeout(tick,1000/rate)
      }
      setTimeout(tick,1000/rate)
    }
    normal.onclick=()=>listen(1)
    fast.onclick=()=>listen(32)
  }
  function wait(){
    const saved=captain.secondReport||missedDeparture(captain)?waitCaptain(captain,expected):stayCaptain(captain,expected)
    if(!saved.ok)return portError(saved.reason)
    captain=saved.career
    expected=saved.raw
    awaitNews()
  }
  function port(focus){
    const first=captain.portReport,second=captain.secondReport
    const late=missedDeparture(captain)
    const yard=inYardAtDeparture(first)
    const waitOnly=second||late||yard
    const archived=second&&second.time>=ceasefireAt
    const passengers=ferryCredit(first)
    const sailing=!first.reliefAvailable?'Lark was unavailable. West Pier supply pickup is optional.'+
      (surveyOffered(captain)?'<br>Passengers still waiting. Morrow requests a weather report.':''):
      first.responder==='Sable'?'Your transfer freed Lark to carry the island mail.':
      first.responder==='Lark'?'Sable made no transfer, so Lark cancelled its supply run to cover the ferry. West Pier pickup is optional.':'Lark is due to cover Morrow at 06:15 UTC. West Pier pickup will be optional.'
    const delivery=second&&(second.volunteeredAt&&second.suppliesAt?
      'Weather report sent to Morrow. West Pier supplies delivered. One free patrol assist and one West Pier assist credited.':
      second.volunteeredAt?
      (second.reportedAt?'Free patrol assist · Weather report sent to Morrow.':'Free patrol · No weather report sent.'):
      captain.mission==='survey'&&second.suppliesAt?'Weather report sent to Morrow. West Pier supplies delivered. One assignment and one West Pier assist credited.':
      captain.mission==='survey'?(second.reportedAt?'Weather report sent to Morrow.':'No weather report sent.'):
      collectedFreePier(captain)?'Pier supplies delivered. One free patrol assist credited.':
      second.suppliesAt?'Weather recorder and pier supplies delivered. One assignment and one West Pier assist credited.':
      captain.mission==='recovery'?(second.collectedAt?'Weather recorder delivered.':'Returned without the weather recorder.'):
      second.collectedAt?(captain.mission==='explore'?'Island mail':assignment(captain))+' delivered.':captain.mission==='explore'?(captain.events.includes(lindenSecond)?'Linden Roads':'West Sound')+' patrol complete.':'Returned without cargo.')
    const next=late?'Still at sea for the 19 June 06:00 departure. No further sailing this morning.':
      second?(archived?'Archived patrol · This return predates the accord update.':'Reykjavík talks continue. A joint statement is due at 06:45 UTC.'):
      yard?'Yard work rules out the 19 June 06:00 departure. No later sailing this morning.':
      sailing+(recoveryOffered(captain)?(first.time<1200?' A storm could dislodge the weather recorder.':' The storm also left a weather recorder adrift.'):'')
    const local=yard&&first.responder==='Sable'&&first.reliefAvailable?
      'Your transfer freed Lark to carry the island mail on 19 June.':ferryUpdate(captain)||reliefNews(captain)
    const storm=first.time>=1200||second?'18 June · 06:20 UTC · Storm closed North Haven through Thursday.':'Storm forecast for North Haven at 06:20 UTC.'
    const diversion=second&&(second.time<diversionAt?'East will close at '+utc(diversionAt)+' UTC for diverted traffic.':
      second.time<reopenAt?'Diverted traffic has closed East until '+utc(reopenAt)+' UTC.':'East reopened at '+utc(reopenAt)+' UTC after the diversion.')
    const nextHeading=archived?'Archive':waitOnly?'Next report':'Next departure · 19 June · 06:00 UTC'
    const primary=archived?'serviceRecord':waitOnly?'waitAccord':'reviewOrders'
    show('HMS Sable · Patrol '+(second?2:1),`
      <div id="portReport">
        <header>
          <div>At departure · ${second?assignment(captain):firstDuty(first)}<br>Faslane · ${date(captain,(second??first).time)}</div>
          <span>Returned to port</span>
        </header>
        <section id="portOutcome">
          <h3>${delivery||passengers}</h3>
          ${local?`<p>${local}</p>`:''}
        </section>
        ${(second??first).yard?`<p class="portYard">${yardSummary(second??first,second?19:18)}</p>`:''}
        <section id="portNext">
          <h3>${nextHeading}</h3>
          <p>${next}</p>
          ${waitOnly?'':`<div class="portChoices">
            <button class="sail" id="reviewOrders">Review orders</button>
            <button id="previewFree">Preview free patrol</button>
          </div>`}
        </section>
        <section id="portWorld">
          <h3>Elsewhere · North Haven</h3>
          <p>${storm}${diversion?'<br>19 June · '+diversion:''}</p>
        </section>
        <footer>
          ${waitOnly&&!archived?'<button class="sail" id="waitAccord">Wait for the '+(yard?'19 June ':'')+'06:45 report</button>':''}
          <button id="serviceRecord">Service record</button>
          ${button('home','Title screen')}
        </footer>
      </div>`,'',false,'captain')
    if(waitOnly&&!archived)document.getElementById('waitAccord').onclick=wait
    if(!waitOnly){
      const preview=(id,choice)=>secondBoard(show,captain,sailAgain,()=>port(id),wait,choice)
      document.getElementById('reviewOrders').onclick=()=>preview('reviewOrders')
      document.getElementById('previewFree').onclick=()=>preview('previewFree','explore')
    }
    document.getElementById('serviceRecord').onclick=()=>serviceRecord(show,captain,()=>port('serviceRecord'))
    document.getElementById(focus??primary).focus()
  }
  function lost(slot){
    const {career:c,loss,raw}=slot
    const checkpoint=date(c,(Date.parse(c.calendar)-Date.parse(c.departure))/1000)
    show('Command lost',`
      <div class="captainDate">${date(c,loss.time)}</div>
      <p>Commander ${escapeName(c.name)} · HMS Sable<br>Patrol ${c.portReport?2:1} · ${assignment(c)}</p>
      <p id="lossReason"></p>
      <p>This command has ended. Continue campaign reopens this report.</p>
      <button class="sail" id="lossRecord">Service record</button>
      <div class="captainStamp">Earlier save</div>
      <p>${checkpoint} · At sea<br>Loading rewinds this patrol and clears the loss.</p>
      <button id="loadEarlier">Load earlier save</button>
      <p>A new campaign replaces this report and the earlier save only when you confirm departure.</p>
      <button id="lossNew">New campaign</button>
      ${button('home','Title screen')}`,'',false,'captain')
    document.getElementById('lossReason').textContent=loss.reason
    document.getElementById('lossRecord').onclick=()=>lossRecord(show,c,date(c,loss.time),assignment(c),()=>{
      lost(slot)
      document.getElementById('lossRecord').focus()
    })
    document.getElementById('loadEarlier').onclick=()=>{
      const restored=restoreEarlier(raw)
      if(!restored.ok)return show('Earlier save unavailable','<p>'+
        (restored.reason==='changed'?'Another tab changed the campaign. Its save was kept.':'Could not restore the earlier patrol. Check browser storage and try again.')+
        '</p>'+button('home','Title screen'),'')
      resume()
    }
    document.getElementById('lossNew').onclick=()=>create('',7,()=>lost(slot))
    const title=document.getElementById('panelTitle')
    title.tabIndex=-1
    title.focus()
  }
  function result(s,inputs){
    if(s.battle.career.war){
      const saved=saveWar(captain,war.journal.slice(0,-1),s,inputs,war.raw)
      if(!saved.ok)return portError(saved.reason)
      war=saved
      return warPort()
    }
    if(s.result==='loss'&&s.hull===0){
      const saved=loseCommand(captain,s,expected)
      if(saved.ok)return lost(saved)
      return show('Command lost',record(s)+'<p>'+escapeName(s.reason)+'</p><p>'+
        (saved.reason==='changed'?'Another tab changed the campaign. Its save was kept.':'Could not save the loss. Check the earlier checkpoint on the title screen.')+
        '</p>'+button('home','Title screen'),'')
    }
    if(s.result==='ceasefire')return conclude(s)
    if(s.result!=='win')return show(s.reason,record(s)+'<p>Continue campaign restores the last at-sea checkpoint.</p>'+button('home','Title screen'),'')
    const saved=settleCaptain(captain,s,expected)
    if(!saved.ok)return portError(saved.reason)
    captain=saved.career
    expected=saved.raw
    if(captain.ending)return retrospective(show,captain,home)
    port()
  }
  return {create,resume,refresh,dismissPreview,pause,save,result,record,get commander(){return captain.name}}
}
