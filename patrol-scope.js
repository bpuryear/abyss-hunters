import {mountBook} from './sight-book.js'
import {scopeDepth} from './mast-watch.js'
import './patrol-scope.css'

export function mountScope($,{state,order,refresh,sea,openSea,chart,exterior,blocked}){
  $('game').insertAdjacentHTML('beforeend',`
    <section id="mastBank" aria-label="Sable periscope" hidden>
      <button id="scopeDepth"></button><span id="mastStatus"></span>
      <button id="mastToggle"></button><button id="scopeEnter"></button>
    </section>
    <section id="glass" aria-label="Sable periscope view" hidden>
      <div id="lens" title="Right-drag to pan · Wheel to zoom"></div>
      <div id="opticalControls">
        <button id="scopeLeft" aria-label="Pan left">←</button>
        <output id="scopeReading"></output>
        <button id="scopeRight" aria-label="Pan right">→</button>
        <button id="scopeZoomOut" aria-label="Zoom out">−</button>
        <button id="scopeZoomIn" aria-label="Zoom in">+</button>
        <button id="scopeExit"></button>
      </div>
    </section>`)
  const lens=$('lens'),bank=$('mastBank'),enter=$('scopeEnter'),toggle=$('mastToggle')
  const book=mountBook($,{sea,state,order,refresh})
  const optics={yaw:0,zoom:1}
  let active=false,fromChart=false,following=false,drag
  function release(){
    if(drag&&lens.hasPointerCapture(drag.id))lens.releasePointerCapture(drag.id)
    drag=null
  }
  function close(restore=false){
    following=false
    if(!active)return
    release()
    book.clear()
    active=false
    sea().scope=null
    $('game').classList.remove('scoping')
    $('glass').hidden=true
    if(restore&&fromChart)chart()
  }
  function leave(){
    close(true)
    refresh()
    enter.focus({preventScroll:true})
  }
  function ready(s){
    const m=s?.battle?.mast
    return scopeDepth(s)!==null&&!s.result&&m?.raising&&m.travel===4
  }
  function activate(s,focus){
    if(s!==state()||!ready(s)||blocked()||!exterior())return false
    if(!sea().hasScope(s)){if(fromChart)chart();return false}
    sea().cancelOrbit()
    sea().scope=optics
    book.clear()
    active=true
    $('game').classList.add('scoping')
    $('glass').hidden=false
    if(focus)$('scopeExit').focus({preventScroll:true})
    return true
  }
  enter.onclick=()=>{
    const s=state()
    if(!ready(s)||blocked())return
    fromChart=!exterior()
    if(fromChart)return openSea(()=>activate(s,true))
    activate(s,true)
    refresh()
  }
  // A requested chase borrows the view. Preserve the original station
  // and optics, but never re-raise a mast or restore a stale patrol.
  function follow(){
    close()
    following=true
  }
  function resume(){
    if(!following)return false
    following=false
    return activate(state(),false)
  }
  $('scopeExit').onclick=leave
  toggle.onclick=()=>{
    const s=state()
    order(s,'mast',!s.battle.mast?.raising)
    refresh()
  }
  $('scopeDepth').onclick=()=>{
    const s=state()
    if(!s.battle.own.trim)order(s,'depth',scopeDepth(s))
    refresh()
  }
  function update(s,keys){
    if((active||following)&&!ready(s))close(true)
    const d=scopeDepth(s)
    bank.hidden=d===null||!!s.result||blocked()||active
    book.update(s,active)
    $('scopeExit').textContent='Leave lens ['+keys.scope+']'
    if(bank.hidden&&!active)return
    const m=s.battle.mast,up=m?.raising,t=m?.travel||0,deep=s.depth>d
    const missing=sea()&&!sea().hasScope(s)
    $('scopeDepth').textContent='Scope depth · '+d+' m'
    $('scopeDepth').disabled=!!s.battle.own.trim||s.targetDepth===d
    $('scopeDepth').title='Now '+s.depth+' m · Ordered '+s.targetDepth+' m'
    const change=s.targetDepth!==s.depth?' · '+Math.ceil(s.depth)+' → '+s.targetDepth+' m':''
    $('mastStatus').textContent=missing?'Lens unavailable':up?t===4?'Raised':'Raising '+t+'/4':
      t?'Lowering '+t+'/4':deep?'Too deep'+(change||' · '+Math.ceil(s.depth)+' m'):'Stowed'+change
    toggle.textContent=(up?'Lower':'Raise')+' ['+keys.mast+']'
    toggle.disabled=!!missing||deep
    enter.textContent='Lens ['+keys.scope+']'
    enter.disabled=!!missing||!ready(s)
  }
  function adjust(yaw,zoom=0){
    book.clear()
    optics.yaw=(optics.yaw+yaw+360)%360
    optics.zoom=Math.max(1,Math.min(6,optics.zoom+zoom))
  }
  $('scopeLeft').onclick=()=>adjust(-5)
  $('scopeRight').onclick=()=>adjust(5)
  $('scopeZoomIn').onclick=()=>adjust(0,1)
  $('scopeZoomOut').onclick=()=>adjust(0,-1)
  lens.oncontextmenu=e=>e.preventDefault()
  lens.onwheel=e=>{e.preventDefault();adjust(0,-Math.sign(e.deltaY))}
  lens.onpointerdown=e=>{
    if(e.button!==2||drag)return
    lens.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX}
  }
  lens.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    adjust((e.clientX-drag.x)*.15/optics.zoom)
    drag.x=e.clientX
  }
  lens.onpointerup=lens.onpointercancel=lens.onlostpointercapture=()=>release()
  window.addEventListener('blur',release)
  function key(e,binding){
    if(bank.hidden&&!active||e.code!=='Escape'&&e.target.closest('input,select,textarea,[contenteditable]'))return false
    if(e.code===binding.mast||e.code===binding.scope){
      if(!e.repeat){
        if(e.code===binding.mast)toggle.click()
        else if(active)leave()
        else enter.click()
      }
      return true
    }
    if(!active)return false
    if(e.code==='Escape'){if(!e.repeat)leave()}
    else if(e.code==='ArrowLeft'||e.code==='ArrowRight')adjust(e.code==='ArrowLeft'?-2:2)
    else if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code))adjust(0,e.key==='-'?-1:1)
    else return e.code==='KeyG'
    return true
  }
  function reading(heading){
    if(!active)return
    const wash=sea().scopeWash
    book.wash(wash)
    lens.classList.toggle('wash',wash)
    const label=(wash?'Wash · ':'Bearing ')+String(Math.round(heading+optics.yaw)%360).padStart(3,'0')+'° · '+optics.zoom+'×'
    if($('scopeReading').textContent!==label)$('scopeReading').textContent=label
  }
  return {get active(){return active},get following(){return following},get returnZoom(){return following?optics.zoom:null},follow,resume,close,update,reading,key,reset(){close();book.reset();optics.yaw=0;optics.zoom=1}}
}
