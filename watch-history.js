import {crewChanges,crewRows,crewCaption} from './crew-history.js'
import {depthInterval} from './depth-interval.js'
import {depthStrip} from './depth-strip.js'
import {clock} from './operations.js'

// Shared by the sidebar and the full log. Never insert contact events into the saved patrol log.
export function watchEntries(state,last){
  const reports=state.battle?.reports166
  if(!reports)return {lines:state.log,times:state.logTimes}
  const entries=state.log.map((line,i)=>({line,time:state.logTimes[i]}))
  for(const r of reports){
    // Reports are newest first. A same-tick renewal therefore sorts above
    // its predecessor's expiry, matching the order the crew saw them.
    entries.push({time:r.time,line:r.station+' · '+r.name+' reported'})
    entries.push({time:r.time+180,line:r.name+' · report expired'})
  }
  const visible=entries.filter(e=>e.time<=last).sort((a,b)=>b.time-a.time)
  return {lines:visible.map(e=>e.line),times:visible.map(e=>e.time)}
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

export function watchHistory(show,rows,state,frames,paused,rate,seeking,initialTime){
  const last=frames.length-1
  const {lines,times}=watchEntries(state,last)
  const changes=crewChanges(frames)
  const resume=seeking?'Resume to next event':'Resume at '+rate+'×'
  let compact=true,right=true
  show('Watch log',`<section id="watchHistory" data-side="right">
    <div class="logTools"><button data-log-edge>Move left</button><button data-log-size>Expand</button></div>
    <header><b>SABLE</b>　/　Depth record <span>Paused ${clock(last)} · ${frames[last].depth} m</span></header>
    <div id="depthRecord"></div>
    <input id="logClock" type="range" min="0" max="${last}" value="${last}" step="1" aria-label="Review elapsed time">
    <div id="watchReading">
      <output for="logClock"><b></b><span></span><span></span></output>
      <div class="logDetails"><span></span><button type="button">Latest</button></div>
    </div>
    <div class="logMarks"><button data-first></button><button data-end></button></div>
    ${changes.length?`<section id="crewRecord">
      <div><b></b><button data-prev-crew aria-label="Previous crew change"></button><button data-next-crew aria-label="Next crew change"></button></div>
      <table><thead><tr><th>Support</th><th>Flooding</th><th>Spent</th><th>Left</th><th>State</th></tr></thead><tbody></tbody></table>
      <small></small>
    </section>`:''}
    <h3>Reports<small id="reportCount"></small> <span>Newest first · ${state.battle?.reports166?'Patrol and contacts':'Keeps last 32'}</span></h3>
    <div id="allLog"></div>
    <footer>Select a report to review depth. Orders appear one second later.</footer>
    </section>`,paused?'Close · Stay paused':'Close · '+resume)
  const root=document.getElementById('watchHistory')
  const range=root.querySelector('input')
  const graph=root.querySelector('#depthRecord')
  const readout=root.querySelector('output')
  const list=root.querySelector('#allLog')
  const count=root.querySelector('#reportCount')
  const latest=root.querySelector('#watchReading button')
  const [position,actual,ordered]=readout.children
  const edge=root.querySelector('[data-log-edge]')
  const size=root.querySelector('[data-log-size]')
  const first=root.querySelector('[data-first]')
  const end=root.querySelector('[data-end]')
  const details=root.querySelector('.logDetails span')
  rows(list,lines,lines.length,times)
  const reports=Array.from(list.children)
  const crewPanel=root.querySelector('#crewRecord')
  function showCrew(f){
    crewPanel.querySelector("small").textContent=crewCaption(f,state)
    const c=f.crew
    crewPanel.querySelector('b').textContent=c?'Crew '+clock(f.time)+' · '+c.left+' s left':'Before first breach'
    crewPanel.querySelector('tbody').innerHTML=c?crewRows(c):'<tr><td colspan="5">No support assignment yet</td></tr>'
    const prev=changes.findLast(t=>t<f.time)
    const next=changes.find(t=>t>f.time)
    for(const [button,time,label] of [[crewPanel.querySelector('[data-prev-crew]'),prev,'‹ Prev'],[crewPanel.querySelector('[data-next-crew]'),next,'Next ›']]){
      button.disabled=time==null
      button.textContent=label+(time==null?'':' '+clock(time))
      button.onclick=()=>select(time)
    }
  }
  function select(time){
    const f=frames[time]
    if(crewPanel)showCrew(f)
    range.value=time
    range.setAttribute('aria-valuetext',clock(time))
    graph.innerHTML=depthStrip(frames,time,compact)
    position.textContent='Review '+clock(time)
    actual.textContent='Actual '+f.depth+' m'
    ordered.textContent='Ordered '+Number(f.orderedDepth.toFixed(1))+' m'
    details.textContent=[f.speed.toFixed(1)+' kn',String(f.heading).padStart(3,'0')+'°','Water '+f.water+'%'].join('　·　')
    const {start,reached,changed}=depthInterval(frames,time)
    first.textContent='First sample '+clock(start)
    first.onclick=()=>select(start)
    end.textContent=reached!=null?'Reached '+clock(reached):changed!=null?'Replaced '+clock(changed):'Not yet reached'
    end.disabled=reached==null&&changed==null
    end.onclick=()=>select(reached??changed)
    latest.disabled=time===last
    // Reports jump to a sample. The time is shared, keyboard focus is not.
    let matches=0
    for(const row of reports){
      const stamp=Number(row.dataset.time)
      if(stamp===time)matches++
      row.classList.toggle('reviewTime',stamp===time)
      row.classList.toggle('laterReport',stamp>time)
    }
    count.textContent=matches>1?' · '+matches+' at '+clock(time):''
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
    }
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
  function layout(){
    root.dataset.side=compact?(right?'right':'left'):'wide'
    edge.textContent=right?'Move left':'Move right'
    edge.disabled=!compact
    size.textContent=compact?'Expand':'Compact'
    select(Number(range.value))
  }
  edge.onclick=()=>{right=!right;layout()}
  size.onclick=()=>{compact=!compact;layout()}
  range.oninput=()=>select(Number(range.value))
  graph.onclick=e=>{
    const svg=graph.firstElementChild
    const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
    const {left,right}=svg.dataset
    select(Math.round(last*Math.max(0,Math.min(1,(x-left)/(right-left)))))
  }
  latest.onclick=()=>{
    select(last)
    list.scrollTop=0
    range.focus()
  }
  const time=Number.isInteger(initialTime)&&initialTime>=0&&initialTime<=last?initialTime:last
  select(time)
  if(time!==last)list.querySelector('.reviewTime')?.scrollIntoView({block:'nearest'})
  range.focus({preventScroll:true})
}
