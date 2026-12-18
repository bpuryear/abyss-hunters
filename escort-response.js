import {endPreparation} from './round-order.js'
// The crew hears one response after the transport survives a hit.
// Arrival and earlier assignments resolve on the world clock, independent
// of selection, report lifetime and camera. Never announce an unseen berth.
const committedWindow=18
export function warnEscort(s,report){
  const b=s.battle
  if(b.response!==null)return
  const event=b.career.engagements.find(e=>e.id==='C05')
  if(event&&b.passage?.escortDuty==='impact'){
    // Arrival resolves before impact, including on the same second. A
    // berthed escort can still take up a later exit crossing.
    if(b.passage.phase==='arrived'){
      report(s,'No depth-charge response detected.')
      return
    }
    event.enemyAt=s.time+(b.weapon.type==='vls'?66:54)
  }
  if(event?.enemyAt>s.time){
    const r=b.response={id:'escort-'+s.time,warning:s.time,due:event.enemyAt}
    // A crossing that began on a previous incident owns the escort.
    if(b.sweep&&!b.sweep.done){
      delete event.enemyAt
      resolve(r,s.time,'diverted')
      report(s,'Escort diverted. No depth charges incoming.')
    }else report(s,'Escort responding · Depth charges expected. Break off or continue the attack.')
  }
}

function resolve(r,time,outcome){
  r.outcome=outcome
  r.at=time
}

export function cancelledRound(s){
  const prep=s.battle.prepared
  if(!prep)return ''
  return s.time<prep.readyAt?' Cancels preparation. Round kept.':' Cancels loaded order. Round kept.'
}

export function holdingFire(b){
  return !!(b.response?.withdrawn||b.flight?.withdrawn)
}

export function breakOff(s,report){
  const b=s.battle,r=b?.response
  if(s.result||!b||holdingFire(b))return false
  const hunting=b.flight?.phase==='hunt'
  if(!hunting&&(!r||r.outcome||s.time>=r.due))return false
  if(b.prepared)endPreparation(s,'withdraw')
  delete b.choice
  if(hunting){
    b.flight.withdrawn=s.time
    report(s,'Sable broke off during the hunt. Holding fire until port.')
    return true
  }
  r.withdrawn=s.time
  if(r.due-s.time>committedWindow){
    resolve(r,s.time,'clear')
    delete b.career.engagements.find(e=>e.id==='C05').enemyAt
    report(s,'Sable clear of escort. Holding fire until port.')
  }else report(s,'Breaking off. Depth charges still incoming. Holding fire until port.')
  return true
}

function disturbance(s,surface){
  // A presentation anchor only. Keep the plume in the water as Sable
  // moves away. No position contributes to the choice or damage rules.
  const a=s.heading*Math.PI/180
  return {time:s.time,x:s.x+26*Math.cos(a),y:s.y-26*Math.sin(a),depth:surface?0:s.depth+13}
}

// A follow-up already in flight resolves before the response, including
// on the last second. Other contacts retain their separate clocks.
export function escortTick(s,report){
  const b=s.battle,r=b.response
  if(!r||r.outcome)return
  const e=b.career.engagements.find(e=>e.id==='C05')
  if(e.sunkAt===s.time){
    resolve(r,s.time,'interrupted')
    report(s,'Escort response interrupted.')
  }else if(s.time===r.due-committedWindow){
    r.splash=disturbance(s,true)
    b.cue='chargeSplash'
    report(s,'Splash · Depth charges in the water.')
  }else if(s.time===r.due){
    if(r.withdrawn){
      delete e.enemyAt
      resolve(r,s.time,'miss')
      r.burst=disturbance(s,false)
      b.cue='chargeMiss'
      report(s,'Near miss · Depth charges. Sable took no damage.')
    }else{
      resolve(r,s.time,'hit')
      report(s,'Depth charges · Shock aboard Sable.')
    }
  }
}

export function escortCall(s){
  const r=s.battle.response
  if(!r)return
  if(r.outcome){
    if(s.time-r.at>=8||r.outcome==='hit')return
    if(r.outcome==='diverted')return ['Escort diverted','No depth charges incoming.']
    if(r.outcome==='clear')return ['Sable clear','Hold fire until port. Helm unchanged.']
    if(r.outcome==='miss')return ['Near miss · No new damage','Depth charges passed. Hold fire until port.']
    return ['Escort response interrupted','Depth-charge threat ended.']
  }
  const left=r.due-s.time
  if(r.withdrawn)return ['Breaking off · '+left+'s to burst','Depth charges in the water. Hold fire until port.']
  const effect=left>committedWindow?'Break off stops the escort attack.':'Charges in the water. Break off prevents damage.'
  const cost=s.battle.pending?' Weapons in flight continue.':cancelledRound(s)
  return ['Depth charges · '+left+'s',effect+' Helm unchanged.'+cost,true]
}
