import {impactLine} from './contact-status.js'
import {crewChanges,crewRows,crewCaption} from './crew-history.js'
import {depthInterval} from './depth-interval.js'
import {depthStrip} from './depth-strip.js'
import {clock} from './operations.js'

// Shared by the sidebar and the full log. Never insert contact events into the saved patrol log.
export function watchEntries(state,last,frames){
  const reports=state.battle?.reports166
  // Full Watch can reconstruct missed decisions from the replay. The live
  // sidebar has no frame history and keeps its bounded log.
  if(!reports&&!frames)return {lines:state.log,times:state.logTimes}
  // Only full Watch has replay frames. Keep the live sidebar and saved log intact.
  const career=state.battle?.career
  const warWatch=frames&&career?.war
  const entries=state.log.map((line,i)=>({line,time:state.logTimes[i]}))
  if(warWatch){
    // Consume matches from the live tail once. A tick may straddle the
    // 32-line boundary, and two identical announcements can both be real.
    const history=state.battle.combatReports??[]
    const recent=entries.slice()
    for(let i=history.length-1;i>=0;i--){
      const event=history[i]
      const match=recent.findIndex(e=>e.time===event.time&&e.line===event.line)
      if(match>=0){
        const [entry]=recent.splice(match,1)
        if(event.duty)entry.duty=event.duty
        if(event.orderExpired)entry.orderExpired=true
      }
      else entries.push(event)
    }
    for(const skip of state.battle.patchSkips??[])entries.push(skip)
  }
  frames?.forEach((frame,i)=>{
    if(frame.patchExpiry)entries.push({time:frame.time,line:frame.patchExpiry})
    // Record the public approach once, regardless of time compression.
    // A gap or a first sighting inside the area cannot date an arrival.
    const prior=frames[i-1]
    if(frame.bergenNear&&prior?.bergenNear===false&&prior.time+1===frame.time)
      entries.push({time:frame.time,line:'Traffic · Bergen near '+state.battle.traffic.alternate.name})
  })
  for(const r of reports??[]){
    // Reports are newest first. A same-tick renewal therefore sorts above
    // its predecessor's expiry, matching the order the crew saw them.
    // Automatic cancellation runs before survey delivery. In newest-first
    // Watch, put the fresh sighting between later orders and that cancellation.
    const sighting={time:r.time,line:r.station+' · '+r.name+' reported'}
    const prior=warWatch?entries.findIndex(e=>e.time===r.time&&e.orderExpired):-1
    if(prior<0)entries.push(sighting)
    else entries.splice(prior,0,sighting)
    const expiry=warWatch?r.station+' report expired (issued '+clock(r.time)+')':'report expired'
    entries.push({time:r.time+180,line:r.name+' · '+expiry})
  }
  const visible=entries.filter(e=>e.time<=last).sort((a,b)=>b.time-a.time)
  return {lines:visible.map(e=>warWatch?impactLine(career,e.line,e.time)+(e.duty?' '+e.duty:''):e.line),times:visible.map(e=>e.time)}
}

// Only the combat journal records delivery order. A shared second with
// inferred traffic, expiry or other reports has no reliable tie-breaker.
export function reportOrder(times,history){
  const order=[]
  if(!history?.length)return order
  const counts=new Map()
  for(const {time} of history)counts.set(time,(counts.get(time)??0)+1)
  for(let start=0;start<times.length;){
    const time=times[start]
    let end=start+1
    while(end<times.length&&times[end]===time)end++
    const size=end-start
    if(size>1&&size===counts.get(time)){
      for(let i=start;i<end;i++)order[i]={position:end-i,size}
    }
    start=end
  }
  return order
}

// A delivery may outlive its schedule revision in the rolling patrol log.
// Keep the revision attached to that report, outside the live message stream.
export function earlierChange(frames,lines,times,index){
  const delivery=frames[times[index]]
  const time=delivery?.shuttleDelivery
  if(!Number.isInteger(time)||time>=delivery.time||delivery.convoy!==lines[index])return
  const change=frames[time]
  if(!change?.shuttleChange||!change.convoy||change.time!==time)return
  if(times.some((t,i)=>t===time&&lines[i]===change.convoy))return
  return clock(time)+' · '+change.convoy
}

// Search only the text available to the captain. A query may mix a stamp,
// a station and a name in any order without changing chronological order.
export function reportFilter(query){
  const words=query.toLowerCase().trim().split(/\s+/)
  return text=>{
    const value=text.toLowerCase()
    return words.every(word=>value.includes(word))
  }
}

export function clockReturn(paused,rate,seeking){
  return paused?'Stay paused':seeking?'Resume to next event':'Resume at '+rate+'×'
}

export function watchBack(paused,rate,seeking){
  return 'Close Watch · '+clockReturn(paused,rate,seeking)
}

// Replay records the speed target before accepting commands for that second.
// Only the newest reading may mention a change still waiting for a sample.
export function watchSpeed(frame,currentTarget){
  const actual=frame.speed.toFixed(1)+' kn'
  if(!Number.isFinite(frame.orderedSpeed))return actual
  const pending=Number.isFinite(currentTarget)&&currentTarget!==frame.orderedSpeed
  const target=pending?currentTarget:frame.orderedSpeed
  if(!pending&&target.toFixed(1)===frame.speed.toFixed(1))return actual
  return actual+(pending?' · Pending ':' · Order ')+Number(target.toFixed(1))+' kn'
}

// Protect Sable first, then the current decision, then the inspected contact.
export function watchOverlap(panel,{own,decision,selected}){
  const covered=box=>box&&box.left<panel.right&&box.right>panel.left&&
    box.top<panel.bottom&&box.bottom>panel.top
  return (covered(own)?4:0)+(covered(decision)?2:0)+(covered(selected)?1:0)
}

export function watchHistory(show,rows,state,frames,paused,rate,seeking,initialTime,marks){
  const last=frames.length-1
  const {lines,times}=watchEntries(state,last,frames)
  const changes=crewChanges(frames)
  let compact=true,right=true
  show('Watch log',`<section id="watchHistory" data-side="right">
    <div class="logTools"><button data-log-edge>Move left</button><button data-log-size>Expand</button></div>
    <header><b>SABLE</b>　/　<strong id="watchAge"></strong> <span>Paused ${clock(last)} · ${frames[last].depth} m</span></header>
    <div id="depthRecord"></div>
    <input id="logClock" type="range" min="0" max="${last}" value="${last}" step="1" aria-label="Review elapsed time" aria-describedby="watchDetails">
    <div id="watchReading">
      <output for="logClock"><b></b><span></span><span></span></output>
      <div class="logDetails"><span id="watchDetails"></span><button type="button">Latest</button></div>
    </div>
    <div class="logMarks"><button data-first></button><button data-end></button></div>
    ${changes.length?`<section id="crewRecord">
      <div><b></b><button data-prev-crew></button><button data-next-crew></button></div>
      <table><thead><tr><th>Support</th><th>Flooding</th><th>Spent</th><th>Left</th><th>State</th></tr></thead><tbody></tbody></table>
      <small></small>
    </section>`:''}
    <div class="reportPane">
    <div class="reportTools">
      <h3>Reports<small id="reportCount"></small></h3>
      <span id="searchCount" role="status"></span>
      <input id="reportSearch" type="search" placeholder="Find report  /" aria-label="Find reports by time, source or name" aria-keyshortcuts="/" aria-controls="allLog" autocomplete="off" spellcheck="false">
    </div>
    <div id="allLog" role="group" aria-label="Reports, newest first"></div>
    <footer>Select a report to review depth.</footer>
    </div>
    </section>`,watchBack(paused,rate,seeking))
  const root=document.getElementById('watchHistory')
  const range=root.querySelector('#logClock')
  const age=root.querySelector('#watchAge')
  const graph=root.querySelector('#depthRecord')
  const crewPanel=root.querySelector('#crewRecord')
  // Start with reports in crew histories. The timeline and its crew jumps
  // remain adjacent in Tab order even when a voyage has hundreds of rows.
  if(crewPanel)graph.before(root.querySelector('.reportPane'))
  const short=matchMedia(crewPanel?'(max-height:800px)':'(max-height:579px)')
  const plot=()=>{graph.innerHTML=depthStrip(frames,Number(range.value),compact,short.matches)}
  short.addEventListener('change',plot)
  root.closest('dialog').addEventListener('close',()=>short.removeEventListener('change',plot),{once:true})
  const readout=root.querySelector('output')
  const list=root.querySelector('#allLog')
  const count=root.querySelector('#reportCount')
  const search=root.querySelector('#reportSearch')
  const results=root.querySelector('#searchCount')
  const footer=root.querySelector('footer')
  const instructions=footer.textContent
  const latest=root.querySelector('#watchReading button')
  const [position,actual,ordered]=readout.children
  const edge=root.querySelector('[data-log-edge]')
  const size=root.querySelector('[data-log-size]')
  const first=root.querySelector('[data-first]')
  const end=root.querySelector('[data-end]')
  const details=root.querySelector('.logDetails span')
  rows(list,lines,lines.length,times)
  const reports=Array.from(list.children)
  const sequence=reportOrder(times,state.battle?.combatReports)
  const revisions=[]
  const reportRows=()=>list.querySelectorAll('[data-time]')
  function showCrew(f){
    crewPanel.querySelector("small").textContent=crewCaption(f,state)
    const c=f.crew
    crewPanel.querySelector('b').textContent=c?'Crew '+clock(f.time)+' · '+c.left+' s left':'Before first breach'
    crewPanel.querySelector('tbody').innerHTML=c?crewRows(c):'<tr><td colspan="5">No support assignment yet</td></tr>'
    const prev=changes.findLast(t=>t<f.time)
    const next=changes.find(t=>t>f.time)
    for(const [button,time,label,name] of [
      [crewPanel.querySelector('[data-prev-crew]'),prev,'‹ Prev','Previous'],
      [crewPanel.querySelector('[data-next-crew]'),next,'Next ›','Next']
    ]){
      // Move directly to the updated sample before disabling the focused control.
      if(time==null&&document.activeElement===button)range.focus()
      button.disabled=time==null
      button.textContent=label+(time==null?'':' '+clock(time))
      button.setAttribute('aria-label',name+' crew change'+(time==null?'':' at '+clock(time)))
      button.onclick=()=>select(time)
    }
  }
  function select(time){
    const f=frames[time]
    range.value=time
    const past=time!==last
    root.toggleAttribute('data-past',past)
    age.textContent=past?clock(last-time)+' earlier':'Current depth'
    // The last frame predates commands accepted at this same second.
    // Never rewrite the sampled trace or project an order onto an earlier report.
    const pending=!past&&state.targetDepth!==f.orderedDepth
    const order=(pending?'Pending ':'Ordered ')+Number((pending?state.targetDepth:f.orderedDepth).toFixed(1))+' m'
    range.setAttribute('aria-valuetext',clock(time)+(past?', '+age.textContent+', patrol held at '+clock(last):', current')+
      (pending?', '+order:''))
    if(crewPanel)showCrew(f)
    plot()
    position.textContent=(past?'Review ':'Now ')+clock(time)
    actual.textContent='Actual '+f.depth+' m'
    ordered.textContent=order
    details.textContent=[watchSpeed(f,past?undefined:state.targetSpeed),String(f.heading).padStart(3,'0')+'°','Water '+f.water+'%'].join(' · ')
    const {start,reached,changed}=depthInterval(frames,time)
    const same=reached===start
    const sampled=pending?Number(f.orderedDepth.toFixed(1))+' m · ':''
    first.textContent=sampled+(same?'Reached at first sample · ':'First sample ')+clock(start)
    // A replacement can collapse both jumps or leave the new order in progress.
    const unavailable=reached==null&&changed==null
    if((same||unavailable)&&document.activeElement===end)first.focus()
    end.hidden=same
    first.onclick=()=>select(start)
    end.textContent=reached!=null?'Reached '+clock(reached):changed!=null?'Replaced '+clock(changed):'Not yet reached'
    end.disabled=unavailable
    end.onclick=()=>select(reached??changed)
    markReports(time)
  }
  function markReports(time){
    latest.disabled=time===last&&!search.value
    // Reports jump to a sample. The time is shared, keyboard focus is not.
    let matches=0
    for(const row of reportRows()){
      const stamp=Number(row.dataset.time)
      if(!row.hidden&&stamp===time)matches++
      row.classList.toggle('reviewTime',stamp===time)
      row.classList.toggle('laterReport',stamp>time)
    }
    count.textContent=matches>1?' · '+matches+' at '+clock(time):''
  }
  function bindReport(row,time){
    row.dataset.time=time
    row.tabIndex=0
    row.setAttribute('role','button')
    row.setAttribute('aria-label','Review '+clock(time)+' '+row.textContent)
    row.onclick=()=>select(time)
    row.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault()
        select(time)
      }
    }
  }
  for(const [i,row] of reports.entries()){
    const time=times[i]
    const earlier=earlierChange(frames,lines,times,i)
    if(earlier){
      const link=document.createElement('details')
      link.className='earlierChange'
      const summary=document.createElement('summary')
      summary.textContent='Earlier change'
      link.append(summary,earlier)
      row.after(link)
      // Search can review the public change at its own time without
      // adding another entry to the unfiltered patrol log.
      const stamp=frames[time].shuttleDelivery
      const hit=document.createElement('div')
      hit.dataset.stamp=clock(stamp)
      hit.textContent=frames[stamp].convoy
      bindReport(hit,stamp)
      revisions.push({link,hit})
    }
    bindReport(row,time)
    if(sequence[i]){
      const {position,size}=sequence[i]
      row.dataset.sequence=position+'/'+size
      row.setAttribute('aria-description','Report '+position+' of '+size+' at '+clock(time))
    }
  }
  function filter(){
    const query=search.value.trim()
    const match=reportFilter(query)
    // Hold the original list height so filtering cannot move the input.
    if(!query)list.style.height=''
    else if(!crewPanel&&!list.style.height)list.style.height=list.getBoundingClientRect().height+'px'
    for(const {hit} of revisions)hit.remove()
    let visible=0
    for(const row of reports){
      row.hidden=!match(row.dataset.stamp+' '+row.textContent)
      const link=row.nextElementSibling
      if(link?.classList.contains('earlierChange'))link.hidden=row.hidden
      if(!row.hidden)visible++
    }
    for(const {link,hit} of revisions){
      if(!query||!match(hit.dataset.stamp+' '+hit.textContent))continue
      link.hidden=true
      const older=Array.from(reportRows()).find(row=>Number(row.dataset.time)<Number(hit.dataset.time))
      list.insertBefore(hit,older??null)
      visible++
    }
    results.textContent=query?(visible?visible+' of '+(reports.length+revisions.length):'No matches'):'Newest first'
    footer.textContent=!query?instructions:visible?'Newest first · Enter to review · Esc clears search':
      'No matching reports. Press Esc to show all '+reports.length+'.'
    markReports(Number(range.value))
    list.scrollTop=0
  }
  search.oninput=filter
  // Back and the title sit outside the history section. Handle the whole
  // dialog, including focus on its background. show() resets this handler.
  root.closest('dialog').onkeydown=e=>{
    if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='/'&&e.target!==search){
      e.preventDefault()
      search.focus()
      search.select()
    }else if(e.key==='Escape'&&search.value){
      e.preventDefault()
      search.value=''
      filter()
      list.querySelector('.reviewTime')?.scrollIntoView({block:'nearest'})
      search.focus()
    }else if(e.target===search&&e.key==='Enter'){
      e.preventDefault()
      const first=list.querySelector('[data-time]:not([hidden])')
      if(first){
        first.focus()
        select(Number(first.dataset.time))
      }
    }
  }
  function layout(){
    root.dataset.side=compact?(right?'right':'left'):'wide'
    edge.textContent=right?'Move left':'Move right'
    edge.hidden=edge.disabled=!compact
    size.textContent=compact?'Expand':'Compact'
    select(Number(range.value))
  }
  edge.onclick=()=>{
    root.dataset.manual=''
    right=!right
    layout()
  }
  size.onclick=()=>{compact=!compact;layout()}
  range.oninput=()=>select(Number(range.value))
  graph.onclick=e=>{
    const svg=graph.firstElementChild
    const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
    const {left,right}=svg.dataset
    select(Math.round(last*Math.max(0,Math.min(1,(x-left)/(right-left)))))
  }
  latest.onclick=()=>{
    search.value=''
    filter()
    select(last)
    range.focus()
  }
  const time=Number.isInteger(initialTime)&&initialTime>=0&&initialTime<=last?initialTime:last
  results.textContent='Newest first'
  select(time)
  // Compare once, with the real report height. Search and review never
  // move the panel again, and a manual choice survives Expand.
  if(marks){
    const panel=root.closest('dialog')
    const {own,selected,crew}=marks
    if(crew){
      root.dataset.decision=paused?'paused':'running'
      const note=document.createElement('span')
      note.id='watchDecision'
      note.hidden=true
      note.textContent=crew.innerText+(paused?' Close Watch to respond while paused.':' Close Watch to respond.')
      root.append(note)
      range.setAttribute('aria-describedby','watchDetails watchDecision')
    }
    const decision=crew?.getBoundingClientRect()
    const cost=()=>watchOverlap(panel.getBoundingClientRect(),{own,selected,decision})
    const original=cost()
    if(original){
      root.dataset.side='left'
      right=cost()>=original
      if(right)root.dataset.side='right'
      else edge.textContent='Move right'
    }
  }
  if(time!==last)list.querySelector('.reviewTime')?.scrollIntoView({block:'nearest'})
  range.focus({preventScroll:true})
}
