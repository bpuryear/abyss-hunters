import {reportSource} from './contact-watch.js'
import {contactStatus} from './contact-status.js'
import {careerTask} from './captain-watch.js'
import {inside as insideExit} from './battle.js'
import {watchView} from './watch-view.js'
import {holdClock} from './hold-clock.js'
import {unlocked} from './withdrawal.js'
import {dutyText} from './patrol-duty.js'
import {returnState} from './review.js'
import {laneReadout} from './watch-line.js'
import {regionalChart} from './region-ui.js'
import {sailingBoard,regionBrief} from './weather-board.js'
import {operationMap} from './warMap.js'
import {blocked} from './traffic.js'
import {regions,vesselFor,periodOrder} from './regions.js'
import {roster,available,patrolWindow} from './breakwater.js'
import {clock} from './operations.js'
import {hullState} from './campaign.js'

export const theatreOrders=`<p>Breakwater lasts five days. Complete three assignments in any order. Each patrol or refit takes one day. Losing Sable ends the operation.</p>
<p>Select a named unit on the chart or the unit list. Exterior follows the selected unit. Each order is a fictional timed event. Switching the view leaves an existing order unchanged.</p>
<p>Complete the assigned objective and keep Sable inside the gold return circle for 12 seconds. A secondary assignment can be damaged, but only the assigned objective and the escort can be removed. The shore event is available on Dark Coast only.</p>
<p>On patrols with a heat gauge, speeds above 16 kn build heat. Order 16 kn or less to cool down. Overheating forces a 60-second slowdown to 8 kn before the current order resumes.</p>
<p>In historical theatres a ship marked Transit has right of way. Its crossing interrupts the 12-second hold on the main exit. Wait for it to clear or choose the dashed alternate. Calm seas bring both return circles 375 m closer. Gales move both 400 m farther out. Changing routes starts helm assistance and resets the hold. Transit is for observation only.</p>
<p>Units left damaged return damaged. A refit restores Sable, but Kelda also restores enemy survivors while afloat. If the return window closes, the assignment must be repeated.</p>`

function daybook(c){
  if(!c.journal.length)return ''
  return `<details class="daybook"><summary>Patrol log · ${c.journal.length} ${c.journal.length===1?'day':'days'} recorded</summary>
    ${c.journal.map((e,i)=>`<div>Day ${i+1} · ${e.job===-1?'Refit':roster[e.job].title+' · '+clock(e.time)+' · '+(e.won?'Complete':'Failed')+(e.detour?' · Alternate':'')+(e.approach?' · '+e.approach+' passage '+clock(e.sailing):'')}</div>`).join('')}</details>`
}

export function operationBrief(c,i){
  const job=roster[i]
  return `<div class="lineDuty">
    <span>Assignment ${i+1} · ${job.name}</span><h3>${job.title}</h3>
    <div>${job.task}</div>
  </div>
  <div class="lineForecast">
    <div>Patrol limit <b>${clock(patrolWindow(c,i))}</b></div>
    <p>Hold the marked exit for 12 seconds.</p>
    <strong>On completion</strong><p>${job.effect}</p>
  </div>
  <button data-job="${i}">Sail · ${job.title}</button>`
}
function operationSheet(c,complete,spare,saved,area){
  const first=c.result?-1:c.fleet.slice(0,3).findIndex(loss=>loss!==2)
  const tern=['Patrolling','Damaged','Lost'][c.fleet[3]]
  return `<div class="lineMeta">${area?`<span>${area.year} · ${area.name} · ${vesselFor(c,'Sable').name}</span>`:''}${complete} of 3 complete <b>DAY ${c.turn} / 5</b></div>
    <div class="lineLayout${area?' regional':''}">
      <section class="lineChart">
        ${area?regionalChart(c,roster,first):operationMap(c,roster,first)}
        <div class="lineScore"><span>Tern · ${tern}${c.fleet[3]===2?'':' (optional)'}</span>${c.result?'':`<b>${spare} spare ${spare===1?'day':'days'}</b>`}</div>
        ${c.result?'':'<p class="linePush"><b>One day per patrol or refit</b> Select an assignment · ← →</p>'}
      </section>
      <div class="orderDesk">
      <section id="lineBrief" aria-live="polite" aria-atomic="true">
        ${c.result?`<h3>Operation ${c.result==='win'?'complete':'lost'}</h3><p>${c.reason}</p><p>Sable · ${hullState(c)}</p>`:area?regionBrief(c,first):operationBrief(c,first)}
      </section>
      ${area&&!c.result?sailingBoard(c,first):''}
      </div>
    </div>
    <div class="lineFoot">
      <p class="lineReport">${saved?'':'<strong>Storage unavailable. Progress is temporary.</strong> '}${c.result?'':c.report}</p>
      ${c.result?'':`<section class="linePort operationPort" aria-label="Port">
        <div><strong>Sable · ${hullState(c)}</strong>
          <span>${c.ammo} ${c.ammo===1?'torpedo':'torpedoes'} · ${c.repairs} ${c.repairs===1?'kit':'kits'}</span></div>
        <div>Refit restores hull and stores. ${c.fleet[1]===2?'Only Sable benefits.':'Kelda also repairs damaged enemy units.'}</div>
        <button data-act="refitTheatre">Refit · ${spare?'1 day':'Defeat'}<small>${spare?'Day '+(c.turn+1)+' / 5':'Too few days left'}</small></button>
      </section>`}
      <div class="ports">${daybook(c)}<details><summary>Operation rules</summary>
        <p>Complete three assignments in five days. Losing Sable ends the operation. A missed return costs a day and leaves the assignment open.
        ${c.fleet[3]===2?'Tern is out of the operation.':'Tern is optional. Removing the escort reduces pressure on later patrols.'}</p></details>
        ${area?'<button data-act="periods">Theatre chart</button>':''}
        <button data-act="resetTheatre">New operation</button><button data-act="home">Title screen</button>
      </div>
    </div>`
}
export function theatreSheet(c,saved=true){
  const area=regions[c.region]
  const complete=c.fleet.slice(0,3).filter(v=>v===2).length
  const spare=6-c.turn-(3-complete)
  return operationSheet(c,complete,spare,saved,area)
}
export const currentUnit=s=>watchView(s).contacts.find(v=>v.id===s.battle.selected)
export function subjectName(s,id){
  const member=s.battle?.convoy?.members.find(v=>v.id===id)
  if(member)return member.name
  const contact=watchView(s).contacts.find(v=>v.id===id)
  if((s.battle?.reports166||s.battle?.c?.transit)&&contact?.role==='Traffic')return vesselFor(s.battle.c,id)?.name??'Traffic'
  return contact?.name.split(' · ').at(-1)||(s.battle?.survey164&&id&&id!=='Sable'?'Unknown contact':'Sable')
}
export function renderUnits(s,focusId,$,act,showSidebar=true,contactCamera=null){
  s=watchView(s)
  const b=s.battle,selected=s.contacts.find(v=>v.id===b.selected)
  const assignment=roster[b.index]
  const t=b.traffic
  if(t){
    if(b.report===assignment.task+'. Then clear '+t.main.name+'.')$('report').textContent=''
    const notice=$('traffic')
    const lane=laneReadout(s,t.diverted?'alternate':'main')
    notice.classList.toggle('occupied',!!lane.closed)
    notice.firstElementChild.textContent=lane.title+' · '+lane.text
    const to=t.diverted?t.main:t.alternate
    const change=act('switchLane')
    change.disabled=!!s.repairing
    change.textContent=(b.civilianCrossing?'Compare ':'Steer to ')+to.name+' · '+(Math.hypot(s.x-to.x,s.y-to.y)/1000).toFixed(1)+' km'
  }
  let task=b.secured?withdrawal(s):assignment.task+'. Return via '+s.goal.name+'.'
  if(s.single){
    const passage=returnState(s)
    task=b.reports166?patrolOrders(s):b.secured?b.rival+' complete · '+withdrawal(s):openingOrders(s)
    const inside=insideExit(s)
    if(b.reports166&&!b.patrol204&&!unlocked(b)&&inside)task=assignment.task+'. Finish this first to use the exit.'
    if(['Locked','Closed'].includes(passage)&&inside)
      $('eta').textContent=b.reports166?(passage==='Closed'?'Exit closed':'Step 1 active'):'Hold '+passage.toLowerCase()
    if(!inside&&$('eta').textContent==='No entry before deadline')$('eta').textContent='No entry in time'
    if(s.deadline-s.time<s.goal.hold-b.plan.seconds)task=b.reports166?'Too little time left to complete the exit.':'Time remaining is too short for the '+s.goal.hold+' s hold.'
  }
  if(b.cargo&&!unlocked(b)){
    const state=b.cargo.state
    task=state==='Delivered'?'Kelda delivered · Withdraw via Orders':state==='Diverted'?'Kelda diverted · File report or withdraw in Orders':state==='Stopped'?'Kelda stopped · Delivery suspended':'Kelda · '+state+' · Prevent delivery by 11:00'
  }
  if(b.cargo?.watchAt!=null){
    const state=b.cargo.state
    task=b.secured?'Arrival logged · '+withdrawal(s):
      state==='Stopped'||state==='Diverted'?'Arrival watch failed · Withdraw via Orders':
      'Arrival watch · Await Kelda at East Quay by 11:00'
  }
  if(b.withdrawnAt!=null)task='Withdrawing · '+withdrawal(s)
  if(b.duty&&!b.secured)task=dutyText(s)
  if(b.duty?.handedAt)task='Watch forfeited · '+withdrawal(s)
  if(b.duty?.permit&&b.secured)task='Pilot booked · '+withdrawal(s)
  const keldaClock=b.kelda145&&holdClock(s)
  if(keldaClock?.margin<0)task=keldaClock.lane+' hold · '+(-keldaClock.margin)+' s short · Compare exits'
  const objective=b.reports166&&!b.waypoint?task.split('\n')[0]:task
  if(showSidebar){
    $('objective').textContent=objective
    const phase=b.expiredAt?'Free patrol':s.single?(unlocked(b)?'Step 2 of 2':'Step 1 of 2'):'Day '+b.c.turn+' / 5'
    $('phase').textContent=phase
    $('liveLeg').querySelector('p').textContent=(s.single&&!b.duty&&(!b.reports166||b.expiredAt)?phase+' · ':'')+task
  }
  updateUnitList(s,focusId,$,act,selected,contactCamera)
  return objective
}
const contactActions={
  member:'View',observe:'Select & view',keep:'Select only',
  lens:'Select & return to lens',home:'Select & return to Sable',leave:'Select & leave chase'
}
const selectedActions={
  keep:'Selected',lens:'Selected · Return to lens',home:'Selected · Return to Sable',leave:'Selected · Leave chase'
}
function updateUnitList(s,focusId,$,act,selected,contactCamera){
  const b=s.battle
  $('progress').hidden=true
  $('count').textContent=b.career?'Public reports':b.expiredAt?'Free patrol':unlocked(b)?'Return ordered':b.rival+' assigned'
  const box=$('unitList')
  let keepVisible
  if(box.children.length!==s.contacts.length||s.contacts.some((v,i)=>box.children[i].dataset.unit!==v.id)){
    // Public reports can expire while the player is reading a different row.
    // Keep the focused button connected and never transfer its action to a peer.
    const previous=new Map(Array.from(box.children,row=>[row.dataset.unit,row]))
    const active=box.ownerDocument.activeElement
    const current=s.contacts.map(v=>{
      const retained=previous.get(v.id)
      if(retained){
        previous.delete(v.id)
        if(retained===active)keepVisible=retained
        return retained
      }
      const row=box.ownerDocument.createElement('button')
      row.dataset.unit=v.id
      const note=v.role==='Traffic'?'<em>Observation only</em>':''
      row.innerHTML='<div><strong></strong><i></i></div><span></span><time hidden aria-live="off"></time>'+note+'<small></small>'
      return row
    })
    for(const row of previous.values()){
      if(row===active){
        const fallback=box.closest('#patrolDesk')?$('deskClose'):box.closest('.exterior')?act('chart'):$('map')
        fallback.focus()
      }
      row.remove()
    }
    for(const [i,row] of current.entries()){
      const here=box.children[i]
      if(here===row)continue
      if(row===active){
        // A reorder may put the focused row earlier. Move its siblings instead.
        for(const sibling of current.slice(i+1))box.append(sibling)
        break
      }
      box.insertBefore(row,here??null)
    }
  }
  s.contacts.forEach((v,i)=>{
    const row=box.children[i]
    const name=b.reports166&&v.role==='Traffic'?'Traffic':(b.withdrawnAt==null&&b.assigned===v.id?'◆ ':'')+v.name
    const vessel=vesselFor(b.c,v.id)?.name??v.role
    const distance=(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(2)+' km'
    const detail=b.offshore&&!v.loss?distance:contactStatus(s,v)
    const title=b.offshore?name+' · '+contactStatus(s,v)+' · '+distance:''
    const timer=row.children[2]
    const left=b.reportUntil?.[v.id]-s.time
    // The watch header describes the last discovery, which may be a
    // different ship. Keep each live report's source on its own row.
    const source=reportSource(s,v)
    const role=source?source+' · '+vessel:vessel
    timer.hidden=!(left>0)
    if(!timer.hidden){
      const value=clock(left)
      if(timer.textContent!==value){
        timer.textContent=value
        timer.setAttribute('aria-label',left+' seconds until report expires')
        timer.title='Report expires at '+clock(b.reportUntil[v.id])
        timer.classList.toggle('ending',left<=30)
      }
    }
    const pressed=String(v.id===b.selected)
    const [label,cue]=row.firstElementChild.children
    // A selected ship can still move the camera, especially during a chase.
    const camera=contactCamera?.(v.id)
    const effect=(pressed==='true'?selectedActions[camera]:null)??contactActions[camera]??''
    // A prepared target survives inspection of another report. Selection
    // and camera effects still belong to this row, launch stays in Weapons.
    const target=!!effect&&b.prepared?.id===v.id&&b.seen164?.[v.id]===true
    const selectTarget=target&&camera==='keep'&&pressed==='false'
    const action=selectTarget?'Confirm, keep view':effect
    const heading=target?name+' · Target':name
    if(target&&!row.dataset.target)row.dataset.target='true'
    else if(!target&&row.dataset.target)delete row.dataset.target
    if(label.textContent!==heading)label.textContent=heading
    if(cue.textContent!==action)cue.textContent=action
    if(row.children[1].textContent!==role)row.children[1].textContent=role
    if(row.lastElementChild.textContent!==detail)row.lastElementChild.textContent=detail
    if(row.title!==title)row.title=title
    if(row.getAttribute('aria-pressed')!==pressed)row.setAttribute('aria-pressed',pressed)
  })
  keepVisible?.scrollIntoView({block:'nearest'})
  act('foeCam').disabled=!selected
  if(!selected){
    act('foeCam').textContent=b.reports166?'Contact':'No contact selected'
    act('foeCam').classList.toggle('active',false)
    const action=act('fire')
    action.disabled=true
    if(b.reports166&&s.contacts.length)action.hidden=true
    action.textContent=s.contacts.length?'Select a contact':'No contacts reported'
    return
  }
  act('foeCam').textContent=b.reports166&&selected.role==='Traffic'?'Traffic':selected.name
  act('foeCam').classList.toggle('active',focusId===selected.id)
  const button=act('fire')
  button.disabled=!available(s,selected)
  button.textContent=b.pending?subjectName(s,b.committed)+' · '+clock(b.pending-s.time):
    selected.role==='Traffic'?(b.reports166?'Traffic · observation only':'Transit · observation only'):
    selected.loss===2?selected.name+' · '+contactStatus(s,selected):
    selected.kind==='site'?(b.index===2?periodOrder(b.c)+' · Skeld':'Dark Coast only'):
    !b.ammo?'Torpedoes depleted':button.disabled?'Secondary objective disabled':'Fire torpedo · '+selected.name+' · '+b.ammo+' left'
}

export function withdrawal(s){
  const {goal:g,battle:b}=s
  if(s.single){
    const state=laneReadout(s,b.traffic.diverted?'alternate':'main')
    if(state.closed)return state.title+(state.text.startsWith('Closed')?'':' closed')+' · '+state.text
  }
  if(blocked(s))return g.name+' closed · traffic clears in '+clock(b.traffic.opens-s.time)+' · alternate '+b.traffic.alternate.name
  const gap=Math.hypot(s.x-g.x,s.y-g.y)-g.radius
  if(gap>0)return g.name+' · '+Math.ceil(gap)+' m to circle · hold inside for '+g.hold+' s'
  return g.name+' · stay inside · '+(g.hold-b.plan.seconds)+' s remaining'
}

export function openingOrders(s){
  const b=s.battle,assignment=roster[b.index]
  if(s.single&&!unlocked(b)){
    // A camera or roster selection can point at a different subject.
    if(!s.result&&!b.duty&&b.assigned===assignment.id&&assignment.id==='C04'&&
      watchView(s).contacts.some(v=>v.id===b.assigned&&v.loss===1))
      return 'Petrel damaged. Sink Petrel to unlock the exit hold.'
    if(!b.patrol204&&!b.reports166&&insideExit(s))return assignment.task+'. Return hold locked until complete.'
  }
  return assignment.task+'. Then stay in the '+s.goal.name+' for '+s.goal.hold+'\u00a0s.'
}

// Keep the same priorities in the chart, folded strip and exterior.
// A deadline warning or a locked exit takes precedence over routine text.
export function patrolOrders(s){
  if(s.battle.career)return careerTask(s).task
  if(s.battle.expiredAt)return 'Optional return · '+withdrawal(s)
  if(s.battle.patrol204&&!unlocked(s.battle)){
    const task=roster[s.battle.index].task+' by '+clock(s.battle.assignmentDue)
    return insideExit(s)?task+' · Hold locked':task+'\nThen · '+s.goal.name+' · Hold '+s.goal.hold+' s'
  }
  if(unlocked(s.battle))return 'Now · '+withdrawal(s)
  return 'Now · '+roster[s.battle.index].task+'\nReturn · '+s.goal.name+' · Hold '+s.goal.hold+' s'
}
