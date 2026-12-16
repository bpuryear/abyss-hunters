import './ahead.css'
import {distanceLabel} from './chart-measure.js'
import {depthAhead} from './depth-ahead.js'
import {aheadGraph,aheadIndex,scrubAhead,firstHazard} from './ahead-graph.js'
import {keel} from './seabed.js'

const time=t=>t?'+'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Now'
const metres=v=>Math.round(v)+' m'
const gap=v=>(v>0&&v<1?'<1':Math.floor(v))+' m'

export function mountAhead(panel,toggle,refresh,link){
  panel.innerHTML=`<div><strong>Depth forecast</strong><span id="aheadEnd"></span>
    <small title="Clearance is rounded down to whole metres.">Least clearance</small><b></b><button type="button" id="aheadJump" aria-pressed="false" title="Track the first forecast hazard" hidden><span id="aheadAlert"></span></button><button type="button" id="closeAhead" aria-label="Close depth forecast">Close · Y</button></div>
    <div id="aheadGraph" tabindex="0" role="slider" aria-label="Time ahead" title="Hover over the profile or chart forecast to inspect depth. Chart clicks still control the helm. Arrow keys move one second." aria-valuemin="0"></div>
    <div><strong></strong>
    <span title="Distance over ground from now to the selected time, including turns and drift.">Along track <span id="aheadDistance"></span></span>
    <span>Keel (+${keel} m) <output></output></span><span title="Shallowest seabed under the projected hull">Seabed <output></output></span>
    <span title="Clearance is rounded down to whole metres.">Clearance <output></output></span><span title="Hull stress starts below this helm depth. The dashed line shows the corresponding keel depth.">Hull limit <output></output></span></div>`
  const graph=panel.querySelector('#aheadGraph'),minimum=panel.querySelector('b')
  const stamp=panel.querySelector('div:last-child strong'),alert=panel.querySelector('#aheadAlert')
  const distance=panel.querySelector('#aheadDistance')
  const fields=panel.querySelectorAll('output')
  let open=false,session,points,index,least,riskIndex
  let prior=null,tracking=false
  const jump=panel.querySelector('#aheadJump')
  function track(active){
    if(active===tracking)return
    tracking=active
    jump.setAttribute('aria-pressed',String(active))
    jump.title=active?'Stop tracking the first forecast hazard':'Track the first forecast hazard'
  }
  function inspect(i){
    if(i>=0){
      prior??=index
      if(index!==i)select(i)
    }else if(prior!==null){
      const restore=tracking?riskIndex:document.activeElement===graph?Math.min(prior,points.length-1):least
      prior=null
      select(restore)
    }
  }
  jump.onclick=()=>{
    if(riskIndex<0||panel.hidden)return
    prior=null
    track(!tracking)
    select(riskIndex)
    graph.focus({preventScroll:true})
  }
  function select(i){
    index=i
    const p=points[i]
    const values=[metres(p.depth+keel),metres(p.floor),gap(p.clearance),metres(p.limit)]
    distance.textContent=distanceLabel(p.trackMetres)
    stamp.textContent=time(p.t)+' · Depth '+metres(p.depth)
    fields.forEach((el,j)=>el.textContent=values[j])
    graph.setAttribute('aria-valuenow',p.t)
    graph.setAttribute('aria-valuetext',p.t+' seconds ahead, '+values[2]+' under keel, '+distance.textContent+' along track')
    scrubAhead(graph.firstElementChild,points,i)
    link.select(points,i,inspect)
  }
  const close=panel.querySelector('#closeAhead')
  let opener
  close.onclick=()=>toggle.click()
  toggle.onclick=()=>{
    const shell=panel.closest('.patrolShell')
    const active=document.activeElement
    if(!open){
      opener=shell&&active!==document.body&&!active.closest('#patrolDesk')?active:null
    }else if(panel.contains(active)){
      const fallback=shell?document.getElementById('stationsToggle'):toggle
      const target=opener?.getClientRects().length&&!opener.disabled?opener:fallback
      target.focus({preventScroll:true})
    }
    open=!open
    refresh()
    if(open&&shell)graph.focus({preventScroll:true})
  }
  let lastX,lastY
  graph.onpointermove=e=>{
    // Replacing the SVG can dispatch a move beneath a stationary pointer.
    // Only a new pointer position takes control from hazard tracking.
    if(tracking&&e.clientX===lastX&&e.clientY===lastY)return
    lastX=e.clientX
    lastY=e.clientY
    const rect=graph.getBoundingClientRect()
    const i=aheadIndex((e.clientX-rect.left)/rect.width,points)
    prior=null
    track(false)
    if(i!==index)select(i)
  }
  graph.onpointerleave=()=>{
    lastX=lastY=undefined
    if(!tracking&&document.activeElement!==graph)select(least)
  }
  graph.onkeydown=e=>{
    const to={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:points.length-1}[e.key]
    if(to===undefined)return
    prior=null
    track(false)
    e.preventDefault()
    e.stopPropagation()
    select(Math.max(0,Math.min(points.length-1,to)))
  }
  return (s,photo)=>{
    if(session!==s){session=s;open=false}
    toggle.hidden=photo||!!s.result||s.battle?.relief164===undefined
    panel.hidden=toggle.hidden||!open
    toggle.setAttribute('aria-expanded',!panel.hidden)
    toggle.title=(open?'Hide':'Show')+' depth forecast (Y)'
    if(panel.hidden){track(false);prior=null;link.select(null);return}
    const inspecting=(prior!==null||graph.matches(':hover,:focus'))&&points
    points=depthAhead(s)
    least=points.reduce((i,p,j)=>p.clearance<points[i].clearance?j:i,0)
    const low=points[least]
    minimum.textContent=gap(low.clearance)+' · '+time(low.t)
    riskIndex=firstHazard(points)
    const risk=points[riskIndex]
    if(!risk&&document.activeElement===jump)graph.focus({preventScroll:true})
    if(!risk)track(false)
    jump.hidden=!risk
    const last=points.at(-1).t
    const early=last<Math.min(360,s.deadline-s.time)
    panel.querySelector('#aheadEnd').textContent=early?'Loss risk '+time(last+1):'Current orders'
    alert.textContent=risk?(risk.coastStop?'Shore stop':risk.grounded?'Grounding':risk.storm?'Storm damage':'Hull stress')+' · '+time(risk.t):''
    // Chart hover temporarily previews another second. Explicit graph
    // input releases tracking and keeps the chosen offset instead.
    index=tracking&&prior===null?riskIndex:inspecting?Math.min(index,points.length-1):least
    graph.innerHTML=aheadGraph(points,index,riskIndex)
    graph.setAttribute('aria-valuemax',points.at(-1).t)
    select(index)
  }
}
