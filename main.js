import '@fontsource/anton/latin-400.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import {createIcons,Navigation,FileText,SlidersHorizontal,Maximize,ChevronsRight,Crosshair,Menu,LocateFixed,Play,Volume2,VolumeX,Pause} from 'lucide'
import {savePatrol,loadPatrol} from './save.js'
import {create,step,order,forecast,rendezvous,tugRange,tugClearance} from './sim.js'
import {chart} from './chart.js'
import {createSound} from './sound.js'

const $=id=>document.getElementById(id),act=k=>document.querySelector('[data-act="'+k+'"]')
const icons=()=>createIcons({icons:{Navigation,FileText,SlidersHorizontal,Maximize,ChevronsRight,Crosshair,Menu,LocateFixed,Play,Volume2,VolumeX,Pause}})
const panel=$('panel')
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const write=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
let prefs={volume:.65,muted:false,assist:true,scale:100,stats:false,eco:false,...read('options')}
let s,paused=false,rate=1,sound,render,external=false,acc=0,last=performance.now(),frames=[],updated=0
function options(){
  document.documentElement.style.fontSize=16*prefs.scale/100+'px'
  act('mute').innerHTML='<i data-lucide="'+(prefs.muted?'volume-x':'volume-2')+'"></i>'
  $('stats').hidden=!prefs.stats
  write('options',prefs);icons()
}
function home(){
  s=null;panel.close();$('game').hidden=true;$('home').hidden=false
  act('resume').hidden=!loadPatrol().state
}
options();home()
const fields=[['heading',359,'°'],['speed',28,' kn'],['depth',220,' m']]
$('helm').innerHTML=fields.map(([k,max])=>`<div><label for="${k}">${k}</label><div id="${k}Val"></div><input type="range" id="${k}" min="0" max="${max}"></div>`).join('')+'<div><label>Hull</label><div id="hull"></div><button data-act="repair"></button></div>'
for(const [k] of fields)$(k).oninput=e=>{order(s,k,+e.target.value);refresh()}
function steer(point){
  order(s,'heading',Math.atan2(point.x-s.x,point.y-s.y)*180/Math.PI)
  refresh()
}
const map=chart($('map'),steer)
function view(useSea){
  external=useSea;$('map').hidden=$('zoom').hidden=external;$('sea').hidden=!external
  act('chart').classList.toggle('active',!external)
  act('external').classList.toggle('active',external)
  if(!external)map.draw(s)
}
function start(state){
  s=state;paused=false;rate=1;acc=0;frames=[];last=performance.now()
  $('home').hidden=true;$('game').hidden=false;panel.close()
  map.adjust('reset');view(false);sound.cue('start');refresh()
}
const button=(a,t)=>`<button data-act="${a}">${t}</button>`
function show(title,html,back='Close'){
  panel.innerHTML='<h2>'+title+'</h2>'+html+(back?button('close',back):'')
  if(!panel.open)panel.showModal()
}
const format=n=>String(n).padStart(2,'0')
const clock=n=>format(Math.floor(n/60))+':'+format(n%60)
const distance=()=>Math.hypot(s.goal.x-s.x,s.goal.y-s.y)
function rescueOrders(){
  const r=s.rescue
  $('choice').hidden=!r||!!s.rescued
  if(!r||s.rescued)return
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const additional=range(s,r)+range(r,rendezvous)-range(s,rendezvous)
  const extra=Math.ceil(additional/(18*.514444)+r.total-r.seconds)
  act('divert').textContent=r.active?'Break off · Rendezvous':'Divert to rescue'
  $('estimate').textContent=r.active?
    (r.ready?'Wren on station · '+Math.floor(tugRange(s))+' m away':'Awaiting Wren')+' · '+r.seconds+' / 90 s transferred':
    'About +'+clock(extra)+' at 18 kn, plus turns and waiting. '+clock(s.deadline-s.time)+' remaining.'
}
function rows(el,lines){
  el.replaceChildren(...lines.map(text=>{
    const line=document.createElement('div')
    line.textContent=text
    return line
  }))
}
function refresh(){
  $('clock').textContent=clock(s.time)+' / 45:00'
  const icon=paused?'play':'pause'
  if(act('pause').dataset.icon!==icon){
    act('pause').innerHTML='<i data-lucide="'+icon+'"></i>';act('pause').dataset.icon=icon;icons()
  }
  act('rate').textContent=rate+'×'
  const diverting=s.rescue?.active
  $('phase').textContent=diverting?'rescue':s.phase
  rescueOrders()
  const {warning}=forecast(s)
  $('clearance').hidden=!warning||!!s.damage
  if(warning)$('clearance').textContent=warning.name+' in '+clock(warning.t)+' · Rise to '+warning.limit+' m or shallower'
  const remaining=distance()-s.goal.radius
  const arrival=s.speed>0?clock(Math.ceil(Math.max(0,remaining)/(s.speed*.514444))):'—'
  let instruction=s.objective
  if(s.phase==='survey'&&remaining>0)instruction='Reach the orange circle, then stay inside for 35 s.'
  if(s.phase==='recover'&&distance()>1100)instruction='Set course for the recorder. Maintain transit speed until 1.1 km out.'
  if(diverting){
    if(remaining>0)instruction=Math.abs((s.heading-s.targetHeading+540)%360-180)>35?
      'Keep speed low through the turn, then set course again and accelerate.':
      'Approach submerged. Stop inside the circle before surfacing.'
    else if(!s.rescue.ready)instruction='Stop and stay submerged until Wren arrives.'
    else if(tugRange(s)<tugClearance)instruction='Too close to Wren. Keep submerged and move at least 150 m away.'
    else if(s.speed>4||s.targetSpeed>4)instruction='Stop here. Wren is ready for transfer.'
    else if(s.depth>0)instruction='Order depth 0 m. Keep at least 150 m from Wren.'
    else instruction='Hold at the surface for 90 s. Stay at or below 4 kn.'
  }
  if(s.rescued)instruction='Six aboard. Return to rendezvous. Keep 15–25 m across Black Ridge.'
  $('objective').textContent=instruction
  $('eta').textContent=remaining>0?'Direct transit · '+arrival:'Inside objective area'
  $('range').textContent=(distance()/1000).toFixed(2)+' km · '+(s.phase==='escape'?'Data aboard':'Rival claim '+Math.floor(s.pressure)+'%')
  $('progress').value=s.progress;$('progress').hidden=s.phase==='escape'&&!diverting
  rows($('tracks'),s.contacts.length?s.contacts.map(v=>v.id+' '+v.name+' · '+Math.round(v.confidence*100)+'%'):['No current tracks'])
  rows($('history'),s.log.slice(0,8))
  $('hint').textContent=(paused?'PAUSED · Space to resume  /  ':'')+(s.damage||(external?'Drag to orbit · Scroll to zoom':paused?'Orders available':'Click to steer · Drag to pan · T for time speed'))
  $('hint').style.color=s.damage||paused?'#ff9864':''
  for(const [k,,unit] of fields){
    const target=Math.round(s['target'+k[0].toUpperCase()+k.slice(1)])%(k==='heading'?360:1000)
    $(k).value=target
    $(k+'Val').innerHTML='<b>'+Math.round(s[k])+unit+'</b><small>→ '+target+unit+'</small>'
  }
  $('speed').disabled=!!s.repairing
  $('hull').innerHTML='<b>'+Math.ceil(s.hull)+'%</b><small>Sea '+(s.storm>.7?'rough':'moderate')+'</small>'
  act('repair').disabled=!!s.repairing||!s.repairs||s.hull===100
  act('repair').textContent=s.repairing?s.repairing+' s':'Repair · '+s.repairs
  if(!external)map.draw(s)
}
const actions={
  start:()=>start(create()),resume:()=>{
    const {state,recovered}=loadPatrol()
    if(!state||state.result)return show('Save unavailable','A playable snapshot could not be found.')
    start(state)
    if(recovered)show('Previous save restored','The newest save could not be read. Resuming from '+clock(s.time)+'.','Continue')
  },
  mute:()=>{prefs.muted=!prefs.muted;options()},
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{show('Fullscreen unavailable','Try opening the game in a separate browser window.')} },
  brief:()=>show('Operation Glass Tide',`<label>North Atlantic · 17 October 1987</label>
  <p>The survey ship Runa has gone silent. Take Sable to her last report, retrieve the recorder before Kestrel claims it, then return within 45 minutes.</p>
  <p>Stay in the orange circle for 35 seconds. At the recorder, hold 30–60 m and slow to 6 kn or less for 90 seconds. Start slowing about 1 km out.</p>
  <p>After recovery, return directly or divert for six survivors. Stop inside the rescue circle, wait for Wren and surface for 90 seconds. Heavy seas can still damage Sable.</p>
  <p>The green line projects six minutes of current orders. Dots mark one minute each. Hatched areas show maximum safe depth. In heavy seas stay at least 15 m down. Repairs lock propulsion for 60 seconds. Wider contact circles mean lower confidence.</p>
  <p>Space pauses for orders. T cycles time speed up to 32×. V switches views. Esc opens the patrol menu.</p>`+(s?'':button('start','Begin patrol'))),
  settings:()=>{
    show('Settings',`<label>Volume<input id="volume" type="range" min="0" max="100" value="${prefs.volume*100}"></label>
    <label>Mute<input id="muted" type="checkbox"></label>
    <label>Pause on events<input id="assist" type="checkbox"></label>
    <label>Performance display<input id="statsOn" type="checkbox"></label>
    <label>Economy graphics · up to 480 px<input id="eco" type="checkbox"></label>
    <label>Interface size<select id="scale">${[90,100,110,120].map(x=>'<option value="'+x+'">'+x+'%</option>').join('')}</select></label>`)
    for(const k of ['muted','assist','stats','eco']){
      const el=$(k==='stats'?'statsOn':k);el.checked=prefs[k];el.onchange=()=>{prefs[k]=el.checked;options()}
    }
    $('scale').value=prefs.scale;$('scale').onchange=e=>{prefs.scale=+e.target.value;options()}
    $('volume').oninput=e=>{prefs.volume=e.target.value/100;options()}
  },
  menu:()=>show('Patrol paused',button('save','Save patrol')+button('settings','Settings')+button('restart','Restart patrol')+button('quit','Return to title'),'Resume'),
  close:()=>panel.close(),
  save:()=>{const ok=savePatrol(s);sound.cue('save');show(ok?'Patrol saved':'Storage unavailable',ok?'Continue from the title screen on this browser.':'The patrol is still running.','Back to patrol')},
  restart:()=>show('Restart patrol?',button('start','Discard current run and restart'),'Cancel'),
  quit:()=>show('Leave patrol?',button('home','Leave without saving')+button('saveHome','Save and leave'),'Cancel'),
  home,saveHome:()=>savePatrol(s)?home():actions.save(),
  pause:()=>{paused=!paused;refresh()},
  rate:()=>{rate=rate===32?1:rate*2;refresh()},
  repair:()=>{order(s,'repair');refresh()},
  course:()=>steer(s.goal),
  divert:()=>{
    order(s,'divert')
    steer(s.goal)
    paused=true
    refresh()
  },
  chart:()=>{view(false);refresh()},
  external:async()=>{
    try{
      render??=(await import('./ocean.js')).createOcean($('sea'))
      if(s){view(true);refresh()}
    }catch(err){console.error(err);show('External view unavailable','A WebGL2 graphics context is required. The chart remains available.')}
  }
}
document.onclick=e=>{
  const a=e.target.closest('button')?.dataset.act
  if(!a)return
  sound??=createSound();sound.cue('click')
  if(Object.hasOwn(actions,a))actions[a]();else{map.adjust(a);refresh()}
}
panel.oncancel=e=>{if(s?.result)e.preventDefault()}
document.onkeydown=e=>{
  if(!s||panel.open||e.repeat||s.result)return
  const a={Space:'pause',KeyT:'rate',KeyV:external?'chart':'external',Escape:'menu'}[e.code]
  if(a){e.preventDefault();actions[a]()}
}
window.onresize=()=>{if(s)refresh()}
document.onvisibilitychange=()=>{if(document.hidden&&s&&!s.result){paused=true;refresh()}}
function tick(){
  const phase=s.phase,danger=s.damage,d=distance()
  const active=s.rescue?.active,ready=s.rescue?.ready
  step(s)
  if(s.result){
    sound.cue(s.result)
    const won=s.result==='win'
    const rescue=s.rescued?(won?'6 returned':'6 taken aboard'):s.rescue?'No transfer':'No report'
    show(won?'Patrol complete':'Patrol failed',
      '<label>Glass Tide · Sable</label><p id="reason"></p>'+
      '<div class="summary"><span>Recorder</span><b>'+(won?'Delivered':phase==='escape'?'Undelivered':'Unrecovered')+
      '</b><span>Runa crew</span><b>'+rescue+'</b><span>Patrol time</span><b>'+clock(s.time)+
      '</b><span>Hull remaining</span><b>'+Math.ceil(s.hull)+'%</b></div>'+
      button('start','Replay patrol')+button('home','Title screen'),'')
    $('reason').textContent=s.reason
    return
  }
  if(!prefs.assist)return
  const nearRecorder=phase==='recover'&&d>1100&&distance()<=1100&&s.speed>6
  const atRaft=active&&d>s.goal.radius&&distance()<=s.goal.radius
  const tugArrived=active&&!ready&&s.rescue.ready&&distance()<=s.goal.radius
  if(phase!==s.phase||(!danger&&s.damage)||nearRecorder||atRaft||tugArrived||(active&&s.rescued)){
    if(nearRecorder)s.log.unshift('Approaching recorder. Order 6 kn or less.')
    if(atRaft)s.log.unshift('Inside rescue area. Order stop and check Wren.')
    s.log.length=Math.min(32,s.log.length)
    paused=true;acc=0
  }
}
function frame(now){
  const dt=now-last;last=now
  sound?.update(s,!s||paused||panel.open,prefs.muted?0:prefs.volume)
  if(s){
    if(!paused&&!panel.open){
      acc+=Math.min(dt,1000)*rate/1000
      if(acc>=1){
        while(acc>=1&&!paused&&!s.result){acc--;tick()}
        refresh()
      }
    }
    if(external&&!panel.open)render(s,now/1000,prefs.eco)
    if(prefs.stats){
      frames.push(dt);if(frames.length>600)frames.shift()
      if(now-updated>500){
        updated=now
        const sorted=frames.slice().sort((a,b)=>a-b)
        $('stats').textContent=(1000*frames.length/frames.reduce((a,b)=>a+b)).toFixed(1)+' FPS · p95 '+sorted[Math.floor(.95*frames.length)].toFixed(1)+' ms'
      }
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
