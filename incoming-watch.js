// Fictional crew decisions on the patrol clock. The only inputs are
// public impacts, the scenario and the captain's recorded order.
function announce(s,report,line,cue){
  const b=s.battle
  b.incoming.history.push({time:s.time,line})
  report(s,line)
  if(cue)b.cue=cue
}

export function warnIncoming(s,report){
  const b=s.battle
  if(b.incoming!==null)return
  b.incoming={id:'incoming-'+s.time,orderId:b.weapon.id,phase:'possible',warning:s.time,history:[]}
  announce(s,report,'Sonar · Possible torpedo. No threat confirmed.')
}

export function launchHold(s){
  return Math.max(0,(s.battle?.incoming?.resume??0)-s.time)
}

export function evade(s,report){
  const r=s.battle?.incoming
  if(s.result||r?.phase!=='confirmed'||r.evaded)return false
  r.evaded=s.time
  r.resume=s.time+45
  announce(s,report,'Sable evading · Launches suspended for 45s. Helm unchanged.')
  return true
}

export function incomingTick(s,report,random){
  const b=s.battle,r=b.incoming
  if(!r)return
  if(s.time===r.resume)announce(s,report,'Sable · Launch hold lifted.')
  if(r.phase==='possible'){
    const elapsed=s.time-r.warning
    const stopped=b.career.engagements.some(e=>e.orderId===r.orderId&&e.sunkAt===s.time)
    if(stopped||elapsed===42&&random(s)>=1/3){
      r.phase='ended'
      r.at=s.time
      announce(s,report,'Sonar · Warning ended. No incoming torpedo confirmed.')
    }else if(elapsed===42){
      r.phase='confirmed'
      r.confirmed=s.time
      announce(s,report,'Sonar · Incoming torpedo confirmed. Sable at risk.','incoming')
    }
  }else if(r.phase==='confirmed'&&s.time===r.confirmed+24){
    r.at=s.time
    if(r.evaded){
      r.phase='miss'
      announce(s,report,'Sonar · Incoming torpedo passed Sable. No new damage.','torpedoPass')
    }else{
      r.phase='hit'
      r.damageId='damage-'+s.time
      announce(s,report,'Sable · Incoming torpedo impact.')
      return true
    }
  }
}

export function incomingCall(s){
  const r=s.battle.incoming
  if(!r)return
  if(r.phase==='possible')return ['Sonar · Possible torpedo','Unconfirmed. Keep watch.']
  if(r.phase==='confirmed'&&!r.evaded)
    return ['Incoming torpedo · Sable','Evade within '+(r.confirmed+24-s.time)+'s to avoid damage. Helm unchanged.',true]
  if(r.phase==='ended'&&s.time-r.at<8)return ['Warning ended','No incoming torpedo confirmed.']
  if(launchHold(s))return [r.phase==='miss'?'Torpedo missed · No new damage':'Sable evading · Torpedo incoming',
    'Launches suspended · '+launchHold(s)+'s']
}

// A short, boat-relative exterior insert. No opponent pose or simulation
// result is read from the artwork. The public decision determines the ending.
export function incomingPass(s,fraction=0){
  const r=s.battle?.incoming
  if(r?.phase!=='confirmed'&&r?.phase!=='miss')return null
  const age=s.time+fraction-r.confirmed-24
  if(age< -7||age>=6)return null
  const elapsed=age+7
  const heading=s.heading*Math.PI/180
  const dx=Math.sin(heading),dy=Math.cos(heading)
  function sample(t){
    const along=(t-7)*22
    const slip=r.evaded?Math.min(1,Math.max(0,r.confirmed+17+t-r.evaded)):0
    const across=6+Math.max(0,7-t)*5+slip*12
    return {x:s.x+along*dx+across*dy,y:s.y+along*dy-across*dx,depth:s.depth+2+slip*9}
  }
  return {...sample(elapsed),type:'torpedo',visible:true,elapsed,heading:s.heading,sample}
}
