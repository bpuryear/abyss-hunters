import {mountDraft} from './helm-draft.js'
import {mountBells} from './helm-bells.js'
import {gaugeMarkup,updateGauge} from './helm-gauge.js'
import {waterColumn,groundingAt} from './pressure.js'
import {drift,currentAt} from './current.js'
import {initGroundTrack} from './surface-motion.js'
import {civilianSpeed} from './civilian-report.js'
import {sealedHelm,waypointControls} from './helm-action.js'
import {clock} from './operations.js'
import {floodRisk} from './support.js'
import {speedLimit,pumpRelease} from './speed-limit.js'
import {hullState} from './campaign.js'
import {breachRisk,waterReadout,waterFlow,pumpLimit} from './integrity.js'
// A repair can hold a single leak at zero. Keep the larger damage
// readout for accumulated water, increasing flow or structural danger.
export function stableRepair(s){
  return s.repairing>0&&!s.damage&&s.hull>=50&&s.battle.own.water===0&&
    waterFlow(s.battle.own,true,false)===0
}

// Crossing news can be appended to the same report on the same tick.
// Only the isolated damage notice duplicates the active watch.
export function repairNotice(text){
  return /^Sable hit\. (Drive|Helm|Trim) damaged · [^.]+\.$/.test(text)
}

export function helmMode(s){
  const b=s.battle
  return (b.survey164?'Sable · ':'')+(b.guided?'Auto · '+(b.waypoint?.stop?'W1 brake':b.waypoint?'W1':s.goal.name):'Manual helm')
}
const instruments = [
  {key:'heading', title:'Heading', unit:'°', max:359, interval:10, marks:{0:'N',90:'E',180:'S',270:'W',360:'N'}},
  {key:'speed', title:'Speed', unit:' kn', max:28, interval:1, marks:{0:'0',6:'6',12:'12',18:'18',24:'24',28:'28'}},
  {key:'depth', title:'Depth', unit:' m', max:220, interval:5, marks:{0:'0',50:'50',100:'100',150:'150',200:'200'}}
]

export function spokenReading(key,value){
  const unit=key==='heading'?'degree':key==='speed'?'knot':'meter'
  return value+' '+unit+(value===1?'':'s')
}

export function spokenAlert(text){
  return text.replace(/<1 m\b/g,'less than one meter')
    .replace(/(\d+) (kn|m)\b/g,(_,value,unit)=>spokenReading(unit==='kn'?'speed':'depth',Number(value)))
}

function display(d,value) {
  if(d.key==='heading')return String(Math.round(value)%360).padStart(3,'0')+'°'
  return value+d.unit
}

// A shore stop suppresses current while pivoting and during the first
// braced steps away from shore. The current gauge still describes the water.
export function helmMotion(s){
  const {coast165,coastStop,current}=s.battle
  const braced=coast165&&coastStop
  const motion={heading:s.heading,speed:s.speed}
  // Drift was applied before the seabed limited depth on this tick.
  const depth=groundingAt(s)?.driftDepth??s.depth
  initGroundTrack(motion,braced?{x:0,y:0}:currentAt(current,depth))
  return motion
}

export function helmTrack(s,motion=helmMotion(s)){
  if(!motion.groundSpeed&&s.battle.coast165&&s.battle.coastStop)return {text:'Shore stop',course:null}
  const course=motion.groundSpeed?motion.course:null
  const bearing=course===null?'—':display(instruments[0],course)
  return {text:'Ground '+bearing+' · '+civilianSpeed(motion.groundSpeed),course}
}

function gyro(){
  let ticks=''
  for(let i=0;i<360;i+=5){
    ticks+='<path transform="rotate('+i+')" d="M0 -46v'+(i%30?i%10?3:5:8)+'"/>'
  }
  return `<svg class="gyro" viewBox="-51 -51 102 102" aria-hidden="true">
    <circle r="49" fill="#101818" stroke="#68746c" stroke-width="1.5"/>
    <g stroke="#9fafa7" stroke-width="1">${ticks}</g>
    <g text-anchor="middle" fill="#e4e5db"><text y="-25">N</text><text x="30" y="4">E</text><text y="35">S</text><text x="-30" y="4">W</text></g>
    <path class="gyro-order" fill="var(--hot)" d="M-6 -48h12L0 -37Z"/>
    <path class="gyro-course" visibility="hidden" fill="#95deff" stroke="#102122" d="M0 -42L4 -38L0 -34L-4 -38Z"/>
    <g class="gyro-actual"><path fill="#9ad5b0" d="M0 -25L6 4L0 0L-6 4Z"/><path fill="#557f6a" d="M0 22L-5 6L0 3L5 6Z"/></g>
  </svg>`
}

function panel(d) {
  let ticks=''
  for(let i=0;i<=d.max+1;i+=d.interval){
    const label=d.marks[i]
    ticks+=`<i style="left:${Math.min(i/d.max,1)*100}%" class="${label?'major':''}">${label?'<span>'+label+'</span>':''}</i>`
  }
  return `<section class="instrument">
    <div class="dial-head" role="group" aria-label="${d.title} helm" tabindex="-1">${gaugeMarkup(d)}<label for="${d.key}">${d.title}</label>
      ${d.key==='heading'?'<span id="helmTurn" role="img" hidden><svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="M2 14V10Q2 5 7 5H15M11 1L15 5L11 9" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>':''}
      ${d.key==='speed'?'<span id="helmDrift" hidden title="Speed over ground with propulsion stopped"></span>':''}
      <span class="actual" id="${d.key}Val"></span><span class="ordered"><span></span><span class="edgeOrder"></span></span>
      <span class="edgeNotice"></span>
      <button type="button" id="${d.key}Edit" data-helm-edit="${d.key}" aria-expanded="false" aria-controls="${d.key}Controls"></button></div>
    <div class="control-line" id="${d.key}Controls">
      <button aria-label="Decrease ${d.key}">−</button>
      <div class="tape">
        <div class="increments" aria-hidden="true">${ticks}<span class="index"></span></div>
        <input type="range" id="${d.key}" min="0" max="${d.max}" step="1">
      </div>
      <button aria-label="Increase ${d.key}">+</button>
    </div>
    ${d.key==='depth'?`<div class="depth-info" hidden>
      <button id="toggleAhead" hidden aria-controls="depthAhead" aria-expanded="false" aria-keyshortcuts="Y" title="Show depth forecast (Y)">Profile · Y</button>
      <span id="helmCurrent" hidden></span>
      <div id="helmColumn" hidden>
        <span></span><span title="Pressure limit at current hull condition. Amber hatching marks depths that build stress."></span><span title="Above 0% stress, return within the pressure limit to recover. At 100% the hull takes damage."></span>
      </div>
    </div>`:''}
    ${d.key==='heading'?'<div class="helm-tools"><span><span id="helmMode"></span><span id="groundTrack" hidden title="Blue diamond · actual course and speed over ground, including current"></span></span><button data-act="helmSize" aria-controls="headingControls speedControls depthControls" aria-expanded="true" aria-keyshortcuts="H">Compact · H</button></div>':''}
    ${d.key==='speed'?'<div class="thermal" hidden title="Over 16 kn builds heat. Order 16 kn to cool down. At 100%, the drive drops to 8 kn for 60 simulation seconds, then resumes your order."><span></span><button>16 kn cruise</button></div>':''}
  </section>`
}

export function mountHelm(container,command,{navigation,inWatch}){
  container.classList.add('helm-bank')
  container.innerHTML=`<div class="compass">${gyro()}</div>${instruments.map(panel).join('')}
    <div class="helmIdentity" data-cue="Select a dial"><span></span></div>
    <section class="damage-panel">
      <div class="dial-head"><span>Sable · Hull</span><span class="actual" id="hull"></span></div>
      <div class="integrity"><div></div></div>
      <div id="bilge" hidden><span></span><div class="level"><i></i></div></div>
      <div class="damage-actions"><button data-act="pump" aria-pressed="false" hidden></button><button data-act="repair"></button></div>
    </section>`
  const find=q=>container.querySelector(q)
  const mode=find('#helmMode'),ground=find('#groundTrack'),diamond=find('.gyro-course')
  const current=find('#helmCurrent'),driftSpeed=find('#helmDrift')
  const column=find('#helmColumn'),depthPanel=column.closest('section'),depthInfo=current.parentElement
  const [gap,rating,stress]=column.children
  const depthInput=find('#depth')
  let lastProfile,lastDepth
  const compass=find('.gyro')
  const steer=e=>{
    const r=compass.getBoundingClientRect()
    const x=e.clientX-r.x-r.width/2, y=e.clientY-r.y-r.height/2
    if(Math.hypot(x,y)>6)command('heading',Math.round(Math.atan2(x,-y)*180/Math.PI+360)%360)
  }
  compass.onpointerdown=e=>{compass.setPointerCapture(e.pointerId);steer(e)}
  compass.onpointermove=e=>{if(compass.hasPointerCapture(e.pointerId))steer(e)}
  // Keep the original range, label, step buttons and command path. The
  // edge layout exposes one control line at a time above the readings.
  let editor,activeControl
  const identity=find('.helmIdentity span')
  window.addEventListener('blur',()=>closeEditor())
  window.addEventListener('resize',()=>closeEditor(container.contains(document.activeElement)))
  function closeEditor(restore=false){
    if(!editor)return
    const trigger=editor
    editor=null
    activeControl.close()
    delete container.dataset.editor
    trigger.setAttribute('aria-expanded','false')
    // Space resumes patrol shortcuts here. Tab goes to this reading's edit button.
    if(restore){
      // Name the return target from the same actual and ordered readings.
      // Avoid repeating the abbreviated display text as group contents.
      const group=trigger.closest('.dial-head')
      const copies=group.querySelectorAll('label,.actual,.ordered,.edgeNotice')
      for(const copy of copies)copy.setAttribute('aria-hidden','true')
      group.setAttribute('aria-labelledby',trigger.id)
      group.addEventListener('blur',()=>{
        group.removeAttribute('aria-labelledby')
        for(const copy of copies)copy.removeAttribute('aria-hidden')
      },{once:true})
      group.focus({preventScroll:true})
    }
  }
  const panels=instruments.map(d=>{
    const {key,max}=d, target='target'+d.title
    const input=find('#'+key), root=input.closest('section')
    const turn=key==='heading'&&find('#helmTurn')
    const [down,up]=root.querySelectorAll('.control-line button')
    const trigger=root.querySelector('[data-helm-edit]')
    const edgeOrder=root.querySelector('.edgeOrder'),notice=root.querySelector('.edgeNotice')
    const svg=root.querySelector('.helmGauge')
    const line=input.closest('.control-line')
    const mount=key==='speed'?mountBells:mountDraft
    const control=mount({key,max,line,input,cancel:()=>closeEditor(true),commit:value=>{
      if(editor!==trigger||trigger.disabled||!Number.isInteger(value)||value<0||value>max)return
      closeEditor(true)
      command(key,value)
    }})
    trigger.onclick=()=>{
      if(editor===trigger)return closeEditor(true)
      closeEditor()
      editor=trigger
      activeControl=control
      container.dataset.editor=key
      trigger.setAttribute('aria-expanded','true')
      control.open(+input.value)
    }
    trigger.onkeydown=e=>{
      if(editor===trigger&&e.key==='Escape'){
        e.preventDefault()
        e.stopPropagation()
        return closeEditor(true)
      }
      if(e.key===' '||e.key==='Enter'){
        e.stopPropagation()
        if(e.repeat)e.preventDefault()
      }
    }
    line.onkeydown=e=>{
      // Pass only view and Watch to the patrol shortcut handler. Keep
      // clock controls and native range editing local to the open scale.
      if(editor!==trigger||navigation(e.code))return
      e.stopPropagation()
      if(e.key==='Escape'){
        e.preventDefault()
        closeEditor(true)
      }
    }
    root.onfocusout=e=>{
      // Watch borrows focus. Leave its opener visible for native dialog return.
      if(editor===trigger&&!root.contains(e.relatedTarget)&&!inWatch())closeEditor()
    }
    const actual=find('#'+key+'Val'), requested=root.querySelector('.ordered span')
    input.oninput=()=>command(key,+input.value)
    // A range clamps at its ends. Only heading continues through north.
    if(key==='heading')input.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
      const value=+input.value
      if(value===max&&(e.key==='ArrowRight'||e.key==='ArrowUp')){
        e.preventDefault()
        command(key,0)
      }else if(value===0&&(e.key==='ArrowLeft'||e.key==='ArrowDown')){
        e.preventDefault()
        command(key,max)
      }
    }
    down.onclick=()=>command(key,+input.value-1)
    up.onclick=()=>command(key,+input.value+1)
    return (s,limit,water)=>{
      const value=key==='heading'?Math.round(s[target])%360:s[target]
      input.value=value
      const blocked=key==='speed'&&!!s.repairing||key==='depth'&&!!s.battle?.own.trim
      input.disabled=blocked
      down.disabled=blocked||(key!=='heading'&&value<=0)
      up.disabled=blocked||(key!=='heading'&&value>=max)
      const reading=key==='heading'?Math.round(s.heading)%360:key==='depth'?Math.round(s.depth):s.speed
      actual.textContent=display(d,reading)
      if(container.classList.contains('compact')){
        updateGauge(svg,reading,value,max,key)
        control.update(reading,value,limit,s)
      }
      if(trigger.disabled!==blocked||!trigger.hasAttribute('aria-description')){
        const help=blocked?(key==='speed'?'Speed locked during repair':'Depth locked by trim damage'):
          key==='speed'?'Open Sable’s speed orders. Choosing a speed applies it immediately.':
          'Open Sable’s '+key+' control. Confirm the order or press Escape to cancel.'
        trigger.setAttribute('aria-description',help)
      }
      trigger.disabled=blocked
      if(blocked&&editor===trigger)closeEditor()
      const order=display(d,value)
      // A fresh hit can cap the order before the boat starts slowing.
      const capped=key==='speed'&&s.battle?.career?.war&&!blocked&&value>limit.max
      edgeOrder.textContent=capped||order!==actual.textContent?'Order '+order:''
      let alert=''
      if(key==='heading')alert=s.battle?.guided?'Auto helm':sealedHelm(s)||waypointControls(s)?'Manual helm':''
      if(key==='speed'){
        if(blocked)alert=s.battle?.repairResume?'16 kn queued':''
        else if(limit.cause==='Drive'&&s.speed>limit.max&&s.targetSpeed>=limit.max)alert='Slowing to '+limit.max+' kn'
        else if(limit.cause)alert=limit.cause+' max '+limit.max+' kn'
      }
      if(key==='depth'){
        if(blocked)alert='Trim locked'
        else if(water){
          if(s.battle.pressure.grounded)alert='! Grounded'
          else if(water.clearance<10)alert='! Keel '+(water.clearance<1?'<1':Math.floor(water.clearance))+' m'
          else if(Math.max(s.depth,value)>water.limit)alert='! Limit '+Math.floor(water.limit)+' m'
          else if(water.load>=.75)alert='! Stress '+Math.floor(water.load*100)+'%'
        }
      }
      // The drill identifies the controlling boat and mode above all three
      // dials. Wartime patrols still carry their own command bar.
      notice.textContent=key==='heading'&&!s.battle?.career?.war?'':alert
      const spokenOrder=spokenReading(key,value)+' ordered'
      const status=[d.title+' actual '+spokenReading(key,reading),edgeOrder.textContent&&spokenOrder,
        spokenAlert(alert),key==='speed'&&blocked&&'Locked during repair'].filter(Boolean).join(', ')
      trigger.setAttribute('aria-label',status)
      if(key!=='speed')input.setAttribute('aria-valuetext',spokenOrder)
      if(key==='speed'){
        root.classList.toggle('limited',!!limit.cause)
        root.style.setProperty('--speed-limit',100*limit.max/max+'%')
        input.setAttribute('aria-valuetext',s.battle?.repairResume?'Engines locked. 16 knots queued at '+clock(s.time+s.repairing):blocked?'Engines locked until '+clock(s.time+s.repairing):spokenOrder+(limit.cause?', '+limit.cause+' maximum '+limit.max+' knots':''))
      }
      const locked=key!=='speed'?'Locked':s.battle?.repairResume?'16 kn queued':
        s.battle?.reports166?'Set '+display(d,value)+'\nRepair '+s.repairing+'s':'Locked'
      requested.textContent=blocked?locked:'Set '+display(d,value)+(key==='speed'&&limit.cause?'\n'+limit.cause+' Max '+limit.max:'')
      root.style.setProperty('--reading',Math.min(100,s[key]/max*100)+'%')
      if(turn){
        turn.hidden=!s.turnRate
        if(s.turnRate){
          turn.title=s.turnRate>0?'Turning right':'Turning left'
          turn.setAttribute('aria-label',turn.title)
          turn.style.transform=s.turnRate>0?'none':'scaleX(-1)'
        }
      }
      const pending=key==='heading'
        ?!!s.turnRate||Math.abs((s[target]-s.heading+540)%360-180)>=.5
        :value!==Math.round(s[key])
      root.classList.toggle('pending',pending||blocked)
    }
  })
  const pump=find('[data-act=pump]'), bilge=find('#bilge')
  const hull=find('#hull'), repair=find('[data-act=repair]'), bar=find('.integrity div')
  const needle=find('.gyro-actual'), bug=find('.gyro-order')
  const thermal=find('.thermal'),readout=thermal.firstChild,cruise=thermal.lastChild
  cruise.onclick=()=>command('speed',16)
  return (s,projection)=>{
    const limit=speedLimit(s)
    const d=s.battle?.drive
    thermal.hidden=!d
    if(d){
      cruise.disabled=!!s.repairing
      cruise.classList.toggle('heatChoice',!!projection.trip&&!d.cooldown&&d.heat>=80)
      cruise.title='Order 16 kn to cool the drive. Keeps the current pause state.'
      cruise.textContent=limit.cause?'Set 16 kn':'16 kn cruise'
      readout.textContent=d.cooldown?
        'Cooling · '+d.cooldown+'s':
        limit.cause==='Drive'&&!d.heat?'Drive damaged':
        'Heat '+Math.floor(d.heat)+'%'+(projection.trip?' · Limit in '+projection.trip+'s':d.heat===0&&!limit.cause?' · Cool ≤16 kn':'')
      thermal.classList.toggle('alert',!!d.cooldown||!!projection.trip||d.heat>=55)
    }
    const columnState=s.battle?.pressure?waterColumn(s):null
    panels.forEach(update=>update(s,limit,columnState))
    needle.setAttribute('transform','rotate('+s.heading+')')
    bug.setAttribute('transform','rotate('+s.targetHeading+')')
    const b=s.battle
    if(s.single){
      mode.textContent=helmMode(s)
      identity.textContent='Sable · '+(b.guided?'Auto':'Manual')
    }
    const profile=b?.current
    ground.hidden=!profile
    driftSpeed.hidden=true
    if(profile){
      const motion=helmMotion(s)
      const track=helmTrack(s,motion)
      if(!s.speed&&motion.groundSpeed){
        driftSpeed.textContent='Drift '+civilianSpeed(motion.groundSpeed)
        driftSpeed.hidden=false
      }
      ground.textContent=track.text
      diamond.setAttribute('visibility',track.course===null?'hidden':'visible')
      if(track.course!==null)diamond.setAttribute('transform','rotate('+track.course+')')
    }else diamond.setAttribute('visibility','hidden')
    if(profile!==lastProfile){
      lastProfile=profile
      lastDepth=undefined
      current.hidden=!profile
      if(profile)current.title='Current flows toward the indicated bearing.\n38 m · '+drift(profile,38)+'\n150 m · '+drift(profile,150)
    }
    if(profile&&s.depth!==lastDepth){
      lastDepth=s.depth
      const flow=drift(profile,s.depth)
      current.textContent='Current '+(b?.relief164===undefined?flow:flow.replace(/^to [NSEW]+ /,'→ '))
    }
    depthInfo.hidden=!profile&&!b?.pressure
    column.hidden=!b?.pressure
    if(b?.pressure){
      const {floor,clearance,limit,load}=columnState
      const bottom=s.depth+clearance
      const toTape=m=>Math.min(100,100*m/depthInput.max)+'%'
      depthPanel.style.setProperty('--rated',toTape(limit))
      depthPanel.style.setProperty('--bottom',toTape(bottom))
      const gapLabel=clearance>0&&clearance<1?'<1':Math.floor(clearance)
      gap.textContent=b.pressure.grounded?'Grounded':'Under keel '+gapLabel+' m'
      gap.title='Seabed '+Math.round(floor)+' m · '+gapLabel+' m under keel. Red marks the bottom limit.'
      gap.classList.toggle('warning',clearance<10)
      rating.textContent='Limit '+Math.floor(limit)+' m'
      rating.classList.toggle('warning',s.depth>limit||s.targetDepth>limit)
      stress.textContent='Stress '+Math.floor(load*100)+'%'
      stress.classList.toggle('warning',s.depth>limit||load>=.75)
      depthInput.setAttribute('aria-describedby','helmCurrent helmColumn')
    }else depthInput.removeAttribute('aria-describedby')
    const water=b&&waterReadout(b.own,s.repairing,b.pumping)
    const leak=water?.leak
    // Keep independent structural damage visible after a leak is sealed.
    const status=s.hull&&water&&(water.urgent||s.hull===100&&b.own.water)?water.label:hullState(s)
    hull.textContent=status
    hull.style.color=status==='Sound'?'var(--mint)':'#ff9b78'
    bar.style.width=s.hull+'%'
    bar.style.background=s.hull<50?'#ef8969':s.hull<100?'var(--hot)':'#9ad5b0'
    pump.hidden=!b
    bilge.hidden=!b
    if(!bilge.hidden){
      const {percent,level,trend}=water
      const risk=s.single&&breachRisk(b.own)
      bilge.firstChild.textContent=trend==='Lost'?'Water 100% · Lost':
        risk?'Water '+level+' '+trend+' · Breach fatal':'Water '+level+' · '+trend
      bilge.classList.toggle('danger',!!risk)
      bilge.lastChild.firstChild.style.width=percent+'%'
      bilge.classList.toggle('rising',trend==='Rising'||percent>=70)
      pump.disabled=!!b.patch?.remaining||!leak||!!s.repairing
      pump.setAttribute('aria-pressed',!!b.pumping)
      pump.textContent=b.pumping?'Stop pump':'Pump · '+pumpLimit+' kn'
      pump.title=b.pumping?'Stop pumps · '+pumpRelease(s)+' (B)':'Slow flooding at up to '+pumpLimit+' kn. Leaks remain until repaired (B)'
    }
    repair.title=b?.repairResume?'Restart at 16 kn at '+clock(s.time+s.repairing)+'. Open Damage (D) to cancel restart.':'Use one kit to '+(b?.pumping?'stop pumps and engines':'stop engines')+' for 60 s. Set speed again after repair.'
    repair.disabled=!!b?.patch?.remaining||!!s.repairing||!s.repairs||s.hull===100&&!leak
    repair.textContent=b?.patch?.remaining?'Crew busy':s.repairing?'Repairing '+s.repairing+' s':
      !s.repairs?'No kits':b&&floodRisk(s)?'Repair risk':'Repair · '+s.repairs+' left'
    bar.parentElement.hidden=!!s.battle
  }
}
