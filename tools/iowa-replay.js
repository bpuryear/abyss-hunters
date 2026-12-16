import {createOcean} from '../ocean.js'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'

const $=id=>document.getElementById(id)
const stage=document.querySelector('main')
const time=$('time')
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))

function start(){
  // Run the public drill once. Keep both ten-second excerpts including
  // the return pose, so reverse scrubs never run the simulation backwards.
  const state=startEncounter(5,false,0,true,'fleetClash')
  const clips=[8,43].map(start=>{
    const frames=[]
    for(let tick=start;tick<=start+10;tick++){
      while(state.time<tick&&!state.result)step(state)
      if(state.time!==tick)throw Error('The drill ended before the replay')
      frames.push(structuredClone(state))
    }
    return frames
  })
  const draw=createOcean(document.querySelector('canvas'))
  // Match-scale beam keeps framing consistent across patrol camera revisions.
  draw.common(true)
  draw.preset('beam')
  let clip=0,camera,playing=false,previous,elapsedMs,drag,queued=false
  function schedule(){
    if(!queued)requestAnimationFrame(frame)
    queued=true
  }
  function play(on){
    playing=on
    previous=undefined
    elapsedMs=time.valueAsNumber
    $('play').textContent=on?'Pause':'Play'
    schedule()
  }
  function frame(now){
    queued=false
    if(playing){
      if(previous!==undefined){
        // Limit skipped animation on a slow machine or a background tab.
        const elapsed=Math.min(100,now-previous)
        elapsedMs+=elapsed*Number($('rate').value)
        time.valueAsNumber=Math.round(elapsedMs)
      }
      previous=now
      if(time.valueAsNumber>=10000)play(false)
      else schedule()
    }
    const ms=time.valueAsNumber
    const s=clips[clip][Math.floor(ms/1000)]
    const fraction=ms%1000/1000,t=s.time+fraction
    draw.cut()
    const fit=clamp(1.62*stage.clientHeight/stage.clientWidth,.82,1)
    draw(s,t,false,'Iowa',0,t,true,true,0,undefined,fraction,{...camera,zoom:camera.zoom*fit})
    $('stamp').value='00:'+t.toFixed(3).padStart(6,'0')
    time.setAttribute('aria-valuetext',t.toFixed(3)+' seconds')
    if($('log').textContent!==s.battle.report)$('log').textContent=s.battle.report
    $('status').hidden=true
  }
  function reset(){
    camera={azimuth:(clip?Math.PI:0)+.32,elevation:.14,zoom:1}
    schedule()
  }
  function seek(ms){
    time.valueAsNumber=ms
    play(false)
  }
  function choose(index){
    if(index===clip)return
    clip=index
    $('one').setAttribute('aria-pressed',!clip)
    $('two').setAttribute('aria-pressed',!!clip)
    play(false)
    reset()
  }
  function zoom(factor){
    camera.zoom=clamp(camera.zoom*factor,.55,1.9)
    schedule()
  }
  function orbit(x,y){
    camera.azimuth+=x
    camera.elevation=clamp(camera.elevation+y,-.02,1.34)
    schedule()
  }
  $('one').onclick=()=>choose(0)
  $('two').onclick=()=>choose(1)
  $('play').onclick=()=>{
    if(!playing&&time.valueAsNumber===10000)time.value=0
    play(!playing)
  }
  $('start').onclick=()=>seek(0)
  $('peak').onclick=()=>seek(4128)
  $('end').onclick=()=>seek(7100)
  time.oninput=()=>play(false)
  $('home').onclick=reset
  $('flip').onclick=()=>orbit(Math.PI,0)
  $('out').onclick=()=>zoom(1.2)
  $('in').onclick=()=>zoom(1/1.2)
  stage.onwheel=e=>{
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY*.0015,-.2,.2)))
  }
  stage.onpointerdown=e=>{
    if(!e.isPrimary)return
    stage.setPointerCapture(e.pointerId)
    drag=e
  }
  stage.onlostpointercapture=()=>drag=null
  stage.onpointermove=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return
    orbit((drag.clientX-e.clientX)*.008,(e.clientY-drag.clientY)*.006)
    drag=e
  }
  stage.onkeydown=e=>{
    const moves={ArrowLeft:()=>orbit(.12,0),ArrowRight:()=>orbit(-.12,0),
      ArrowUp:()=>orbit(0,.08),ArrowDown:()=>orbit(0,-.08),
      '+':()=>$('in').click(),'-':()=>$('out').click(),' ':()=>$('play').click()}
    if(Object.hasOwn(moves,e.key)){
      e.preventDefault()
      moves[e.key]()
    }
  }
  new ResizeObserver(schedule).observe(stage)
  reset()
}
try{start()}catch(error){
  $('status').textContent='Unable to load the replay. Check WebGL 2 support and reload.'
  throw error
}
