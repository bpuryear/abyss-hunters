import {convoyEvent} from './convoy.js'
import {supportState,workrooms} from './support.js'
import {clock} from './operations.js'
import {waterReadout} from './integrity.js'
import {blocked,convoyAtOuter} from './traffic.js'
import {escortAt} from './crossing.js'
import {coursePlot} from './course-plot.js'

export function returnState(s){
  const b=s.battle,g=s.goal
  if(!b.secured)return 'Locked'
  if(blocked(s)||escortAt(s,b.traffic.diverted?'alternate':'main'))return 'Closed'
  const gap=Math.ceil(Math.hypot(g.x-s.x,g.y-s.y)-g.radius)
  if(gap>0)return gap+' m outside'
  return b.plan.seconds+'/'+g.hold+' s'
}

// Copy only own-boat readings and public mission events, once per simulation second.
export function reviewFrame(s){
  const b=s.battle,m=b.own,g=s.goal
  const water=waterReadout(m,s.repairing,b.pumping)
  const incident=b.lastOwn===s.time&&m.latest
  return {time:s.time,x:s.x,y:s.y,gx:g.x,gy:g.y,radius:g.radius,alternate:!!b.traffic.diverted,
    gate:g.name,hold:b.plan.seconds,passage:returnState(s),secure:b.secured||0,
    trend:water.trend,water:m.water&&!water.percent?'<1':water.percent,
    patch:b.patch?.finished===s.time,repair:s.repairing,completed:b.support.progress.map((v,i)=>v>0&&supportState(s,i).done),depth:Math.round(s.depth),
    status:s.hull&&water.trend!=='Lost'?water.summary:'Lost',
    outerTraffic:convoyAtOuter(s)?.name,
    convoy:convoyEvent(b.convoy,s.time),
    incident:incident?incident[0].toUpperCase()+incident.slice(1)+' breach':''}
}

export function outcomeLine(s,frames){
  const last=frames.at(-1)
  if(s.result==='win')return 'Mission complete. Sable cleared '+last.gate+' after '+last.hold+' consecutive seconds.'
  if(!s.hull){
    if(last.incident&&last.water===100)return 'A '+last.incident+' overwhelmed Sable. Water was at '+frames.at(-2).water+'% at '+clock(frames.at(-2).time)+'.'
    return last.water===100?'Flooding overwhelmed Sable.':s.reason
  }
  if(!last.secure)return 'The '+s.battle.rival+' objective remained incomplete. Time in the return circle could not count.'
  if(last.passage==='Closed')return last.gate+' was closed when time ran out. A closure resets the hold.'
  if(last.passage.endsWith('outside'))return 'Sable finished '+last.passage+' the return circle.'
  return 'Sable held '+last.gate+' for '+last.hold+' of the required '+s.goal.hold+' consecutive seconds.'
}

export function reviewMarkup(s,frames,departure=''){
  const last=frames.at(-1),won=s.result==='win'
  const best=Math.max(...frames.filter(f=>f.alternate===last.alternate).map(f=>f.hold))
  return `<section id="review">
    <div class="reviewHead">Norwegian Sea &nbsp; / &nbsp; Sable &nbsp; / &nbsp; ${s.battle.c.seed}${departure?' · '+departure:''}<span>${clock(s.time)} of ${clock(s.deadline)}</span></div>
    <p><strong>Final · ${clock(last.time)}</strong> <span id="reason"></span></p>
    <div class="reviewGrid">
      <div id="reviewChart"></div>
      <div class="reviewNotes">
        <h3>Mission record</h3>
        <div><span>01 &nbsp; ${s.battle.rival}</span><b>${last.secure?'Complete · '+clock(last.secure):'Incomplete'}</b></div>
        <div><span>02 &nbsp; ${last.gate}</span><b>${won?'Clear · '+clock(last.time):!last.secure?'Locked':'Best hold · '+best+'/'+s.goal.hold+' s'}</b></div>
        <div><span>Repair kits left</span><b>${s.repairs}</b></div>
        <h3>Watch log</h3>
        <div id="reviewLog"></div>
      </div>
    </div>
    <div id="reviewReadout" aria-live="polite"></div>
    <div class="reviewTransport"><button data-review="previous">‹ Previous event</button>
      <input id="reviewTime" type="range" aria-label="Review elapsed time" min="0" max="${frames.length-1}" value="${frames.length-1}">
      <button data-review="next">Next event ›</button></div>
  </section>`
}

export function bindReview(panel,frames){
  const get=id=>panel.querySelector('#'+id),slider=get('reviewTime')
  const events=[]
  frames.forEach((f,i)=>{
    const prev=frames[i-1],notes=[]
    if(!i)notes.push('Under way')
    if(f.incident)notes.push(f.incident)
    if(f.secure===f.time&&i)notes.push('Objective complete')
    if(prev&&prev.alternate!==f.alternate)notes.push(f.gate)
    if(prev)f.completed.forEach((done,j)=>{if(done&&!prev.completed[j])notes.push(workrooms[j]+' complete')})
    if(f.convoy)notes.push(f.convoy)
    if(f.outerTraffic&&!prev?.outerTraffic)notes.push(f.outerTraffic+' entering Outer reach')
    if(!f.outerTraffic&&prev?.outerTraffic)notes.push('Convoy traffic clear of Outer reach')
    if(f.patch)notes.push('Patch complete')
    if(prev?.repair===1&&!f.repair&&f.status!=='Lost')notes.push('Repair complete')
    if(prev?.hold&&f.hold<prev.hold)notes.push('Hold reset')
    if(i===frames.length-1)notes.push(f.status==='Lost'?'Lost':'End')
    if(notes.length)events.push({index:i,text:notes.join(' · ')})
  })
  const previous=panel.querySelector('[data-review=previous]'),next=panel.querySelector('[data-review=next]')
  const rows=events.map(e=>{
    const row=document.createElement('button')
    row.textContent=clock(frames[e.index].time)+'   '+e.text
    row.onclick=()=>draw(e.index)
    return row
  })
  get('reviewLog').replaceChildren(...rows)
  function draw(i){
    const f=frames[i]
    slider.value=i
    slider.setAttribute('aria-valuetext',clock(f.time))
    get('reviewChart').innerHTML=coursePlot(frames,i)
    const fields=['Selected · '+clock(f.time),f.depth+' m','Water '+f.water+'%'+(f.trend==='Dry'||f.trend==='Lost'?'':' · '+f.trend),f.status,f.gate+' · '+(f.passage==='Locked'?'Hold locked':f.passage)]
    get('reviewReadout').replaceChildren(...fields.map(value=>{
      const field=document.createElement('span')
      field.textContent=value
      return field
    }))
    const current=events.findLastIndex(e=>e.index<=i)
    for(const [n,row] of rows.entries())row.setAttribute('aria-current',events[n].index===i?'time':'false')
    const log=get('reviewLog'),row=rows[current]
    if(row.offsetTop<log.scrollTop||row.offsetTop+row.offsetHeight>log.scrollTop+log.clientHeight)
      log.scrollTop=row.offsetTop-(log.clientHeight-row.offsetHeight)/2
    previous.disabled=i===0
    next.disabled=i===frames.length-1
  }
  slider.oninput=()=>draw(+slider.value)
  previous.onclick=()=>draw(events.findLast(e=>e.index<+slider.value).index)
  next.onclick=()=>draw(events.find(e=>e.index>+slider.value).index)
  draw(frames.length-1)
}
