import {depthInterval} from './depth-interval.js'
import {depthStrip} from './depth-strip.js'
import {clock} from './operations.js'

export function watchHistory(show,rows,state,frames,paused,rate,seeking){
  const last=frames.length-1
  const resume=seeking?'Resume to next event':'Resume at '+rate+'×'
  let compact=true,right=true
  show('Watch log',`<section id="watchHistory" data-side="right">
    <div class="logTools"><button data-log-edge>Move left</button><button data-log-size>Expand</button></div>
    <header><b>SABLE</b>　/　Depth record <span>Scene held ${clock(last)} · ${frames[last].depth} m</span></header>
    <div id="depthRecord"></div>
    <input id="logClock" type="range" min="0" max="${last}" value="${last}" step="1" aria-label="Review elapsed time">
    <div id="watchReading">
      <output for="logClock"><b></b><span></span><span></span></output>
      <div class="logDetails"><span></span><button type="button">Latest</button></div>
    </div>
    <div class="logMarks"><button data-first></button><button data-end></button></div>
    <h3>Reports <span>Newest first · Keeps last 32</span></h3>
    <div id="allLog"></div>
    <footer>Only the log moves. Orders appear at the next second. Depth readings use whole metres.</footer>
    </section>`,paused?'Close · Stay paused':'Close · '+resume)
  const root=document.getElementById('watchHistory')
  const range=root.querySelector('input')
  const graph=root.querySelector('#depthRecord')
  const readout=root.querySelector('output')
  const list=root.querySelector('#allLog')
  const latest=root.querySelector('#watchReading button')
  const [position,actual,ordered]=readout.children
  const edge=root.querySelector('[data-log-edge]')
  const size=root.querySelector('[data-log-size]')
  const first=root.querySelector('[data-first]')
  const end=root.querySelector('[data-end]')
  const details=root.querySelector('.logDetails span')
  rows(list,state.log)
  function select(time){
    const f=frames[time]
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
  select(last)
  range.focus({preventScroll:true})
}
