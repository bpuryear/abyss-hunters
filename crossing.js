import {newSupport} from './support.js'
// Single battle only. The escort sees public fleet events and the public
// traffic timetable. The planner receives neither helm orders nor player pose.
const range=(v,g)=>Math.hypot(v.x-g.x,v.y-g.y)
const inside=(v,g)=>range(v,g)<=g.radius
const escort=s=>s.contacts.find(v=>v.id==='C06')
export function prepareCrossing(s){
  s.single=true
  s.logTimes??=s.log.map(()=>s.time)
  s.battle.support??=newSupport()
  s.battle.own.rooms??=[0,0,0]
  const v=escort(s),seed=s.battle.c.seed
  // Keep the original approach for the introductory encounter.
  if(seed!==1987){
    const mix=Math.imul(seed,2654435761)>>>0
    v.x=(mix&1?1:-1)*(350+(mix>>>8)%460)
    v.y=480+(mix>>>17)%340
    v.heading=v.x>0?283:77
  }
  return s
}

function sail(v,g){
  const wanted=Math.atan2(g.x-v.x,g.y-v.y)*180/Math.PI
  const turn=(wanted-v.heading+540)%360-180
  v.heading=(v.heading+Math.max(-2,Math.min(2,turn))+360)%360
  v.speed=Math.min(14,v.speed+.16)
}
function travel(v,g){
  if(g)sail(v,g)
  else v.speed=Math.max(7,v.speed-.25)
  const a=v.heading*Math.PI/180
  v.x+=Math.sin(a)*v.speed*.514444
  v.y+=Math.cos(a)*v.speed*.514444
}
// Use the same discrete motion for the live pass and the chart's estimate.
function crossingTimes(ship,gate,now,horizon){
  const v={...ship}
  let enter
  for(let dt=0;dt<horizon;dt++){
    if(inside(v,gate))enter??=now+dt
    else if(enter!==undefined)return {enter,clear:now+dt}
    travel(v,enter===undefined?gate:null)
  }
}
export function chooseCrossing(v,t,now,horizon=480){
  const options=[]
  for(const lane of ['main','alternate']){
    const span=crossingTimes(v,t[lane],now,horizon)
    if(!span)continue
    const overlap=lane==='main'?Math.max(0,Math.min(t.opens,span.clear)-Math.max(t.closes,span.enter)):0
    options.push({lane,...span,cost:span.enter+overlap*.35})
  }
  return options.sort((a,b)=>a.cost-b.cost)[0]
}

export function moveEscort(s,v){
  const {sweep,traffic}=s.battle
  if(!sweep||sweep.done||v.loss)return false
  travel(v,s.time<=sweep.enter?traffic[sweep.lane]:null)
  return true
}
export function escortAt(s,lane){
  const sweep=s.battle.sweep
  return !!sweep&&!sweep.done&&sweep.lane===lane&&inside(escort(s),s.battle.traffic[lane])
}

export function updateCrossing(s){
  const b=s.battle,v=escort(s)
  if(!b.sweep){
    // An existing crossing keeps priority. Otherwise the escort can take
    // a new station only after resolving the incident. Breaking off before
    // the splash ends the incident without sending Tern to either exit.
    const response=b.passage?.escortDuty&&b.response
    if(response&&!response.outcome)return
    const released=response?.at===s.time&&response.outcome!=='clear'
    if(v.loss||!released&&!s.contacts.some(c=>c.hit===s.time))return
    const choice=chooseCrossing(v,b.traffic,s.time,b.bluewater?s.deadline-s.time+120:480)
    if(!choice||b.bluewater&&choice.enter>=s.deadline)return
    b.sweep={lane:choice.lane,enter:choice.enter,clear:choice.clear}
  }
  const pass=b.sweep
  if(pass.done)return
  const gate=b.traffic[pass.lane]
  const name=b.survey164&&!b.seen164?.[v.id]?'Unidentified vessel':'Tern'
  if(v.loss||s.time>=pass.clear){
    pass.done=true
    return name+' off station · '+gate.name+'.'
  }
  if(inside(v,gate)){
    if(!pass.holding){
      pass.holding=true
      const interrupted=b.plan.seconds&&pass.lane===(b.traffic.diverted?'alternate':'main')
      return name+' holds '+gate.name+'.'+(interrupted?' Hold reset.':'')
    }
  }else if(!pass.announced){
    pass.announced=true
    // Relief can end on the impact tick. Tern starts moving next tick.
    const anchoredDuty=b.passage?.escortDuty==='impact'||b.passage?.phase==='released'
    if(anchoredDuty&&v.atAnchor&&b.seen164?.[v.id])
      return name+' weighing anchor for '+gate.name+'.'
    return name+' inbound · '+gate.name+'.'
  }
}
