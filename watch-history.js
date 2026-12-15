import {depthStrip} from './depth-strip.js'
import {clock} from './operations.js'

export function watchHistory(show,rows,state,frames,paused,rate,seeking){
  const last=frames.length-1
  const resume=seeking?'Resume to next event':'Resume at '+rate+'×'
  show('Watch log',`<section id="watchHistory">
    <header><b>SABLE</b>　/　Depth record <span>Clock held · ${clock(last)}</span></header>
    <div id="depthRecord"></div>
    <input id="logClock" type="range" min="0" max="${last}" value="${last}" step="1" aria-label="Review elapsed time">
    <div id="watchReading"><output for="logClock"></output><button type="button">Latest</button></div>
    <h3>Reports <span>Newest first · Keeps last 32</span></h3>
    <div id="allLog"></div>
    <footer>Select a report or a time on the trace. Readings precede orders at that second.</footer>
    </section>`,paused?'Close · Stay paused':'Close · '+resume)
  const root=document.getElementById('watchHistory')
  const range=root.querySelector('input')
  const graph=root.querySelector('#depthRecord')
  const readout=root.querySelector('output')
  const list=root.querySelector('#allLog')
  const latest=root.querySelector('button')
  rows(list,state.log)
  function select(time){
    const f=frames[time]
    range.value=time
    range.setAttribute('aria-valuetext',clock(time))
    graph.innerHTML=depthStrip(frames,time)
    readout.textContent=['At '+clock(time),f.depth+' m',f.speed.toFixed(1)+' kn',String(f.heading).padStart(3,'0')+'°','Water '+f.water+'%'].join('　·　')
    latest.disabled=time===last
    for(const row of list.children)row.setAttribute('aria-pressed',String(Number(row.dataset.time)===time))
  }
  for(const [i,row] of Array.from(list.children).entries()){
    const time=state.logTimes[i]
    row.dataset.time=time
    row.tabIndex=0
    row.setAttribute('role','button')
    row.setAttribute('aria-label',clock(time)+' '+row.textContent)
    row.onclick=()=>select(time)
    row.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault()
        select(time)
      }
    }
  }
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
  select(last)
  range.focus({preventScroll:true})
}
