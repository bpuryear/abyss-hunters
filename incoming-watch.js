import {holdingFire} from './escort-response.js'
import {reportCovers,updateSeconds} from './contact-watch.js'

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
  announce(s,report,'Sonar · Possible torpedo.')
}

export function launchHold(s){
  return Math.max(0,(s.battle?.incoming?.resume??0)-s.time)
}

export const evadeSeconds=45

export function evade(s,report){
  const r=s.battle?.incoming
  if(s.result||r?.phase!=='confirmed'||r.evaded)return false
  r.evaded=s.time
  r.resume=s.time+evadeSeconds
  announce(s,report,'Sable evading · Launches suspended for '+evadeSeconds+'s. Helm unchanged.')
  return true
}

export function incomingTick(s,report,random){
  const b=s.battle,r=b.incoming
  if(!r)return
  // Break off outlasts the temporary Evade restriction.
  if(s.time===r.resume)announce(s,report,holdingFire(b)?
    'Sable · Evade ended. Launches locked until port.':'Sable · Launch hold lifted.')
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

// Expiry runs before the next launch input, even on the release tick.
// Follow the tube's own public report while the captain inspects traffic.
function evadeOrder(s,hold=0){
  const b=s.battle,prep=b.prepared
  if(!prep||!b.seen164?.[prep.id])return ''
  const left=b.reportUntil?.[prep.id]-s.time
  if(!(left>0))return ''
  const target=s.contacts.find(v=>v.id===prep.id)
  if(!target)return ''
  const horizon=hold||evadeSeconds
  if(left>horizon)return hold?' Launch is manual.':' Evade now keeps the '+target.name+' order.'
  if(reportCovers(s,target,horizon))return ' '+target.name+' · Track update in progress.'
  const last=left-updateSeconds-1
  const busy=b.observation?.until-s.time
  if(last<0||busy>last)return ' Too late to update '+target.name+'. Order cancels at expiry.'
  if(busy>0)return ' Watch busy '+busy+'s. Start '+target.name+' update in Contacts within '+last+'s to keep the order.'
  const action=hold?' Start ':' If you evade, start '
  return action+target.name+' update in Contacts '+(last?'within '+last+'s':'now')+' or the order cancels.'
}

export function evadeTimeLeft(s){
  return s.battle.incoming.confirmed+24-s.time
}

export function incomingCall(s){
  const r=s.battle.incoming
  if(!r)return
  if(r.phase==='possible')return ['Sonar · Possible torpedo','Unconfirmed. Keep watch.']
  if(r.phase==='confirmed'&&!r.evaded)
    return ['Incoming torpedo · Sable','Evade within '+evadeTimeLeft(s)+'s to avoid damage. Helm unchanged.'+(s.battle.pending?' Launched weapon continues.':evadeOrder(s)),true]
  if(r.phase==='ended'&&s.time-r.at<8)return ['Warning ended','No incoming torpedo confirmed.']
  const hold=launchHold(s)
  if(hold){
    const title=r.phase==='miss'?'Torpedo missed Sable · No second pass':'Sable evading · Torpedo incoming'
    if(holdingFire(s.battle))return [title,'Evade ends in '+hold+'s.']
    const note=evadeOrder(s,hold)
    const helm=s.battle.guided?'Auto helm':'You still steer'
    const restriction=r.phase==='confirmed'?helm+' · Launch hold ':'Evade blocks Sable’s launches · '
    return [title,restriction+hold+'s left'+(note?'.'+note:'')]
  }
}

// A short, boat-relative exterior insert. No opponent pose or simulation
// result is read from the artwork. The public decision determines the ending.
// The render anchor is measured from the boat datum, positive Y up and
// positive Z aft. The default is the submerged 1984 exterior in calm water.
export function incomingPass(s,fraction=0,anchor={x:4,y:3.6,z:24}){
  const r=s.battle?.incoming
  const wakeOnly=r?.phase==='hit'
  if(!wakeOnly&&r?.phase!=='confirmed'&&r?.phase!=='miss')return null
  const age=s.time+fraction-r.confirmed-24
  const fade=wakeOnly?1-age/.7:1
  if(age< -7||age>=6||fade<=0)return null
  const elapsed=age+7
  const heading=s.heading*Math.PI/180
  const dx=Math.sin(heading),dy=Math.cos(heading)
  // Keep the model origin behind its nose along the incoming tangent.
  const lead=3.65/Math.hypot(3.5,2.5,8)
  const duration=r.evaded?Math.min(6,r.confirmed+24-r.evaded):0
  function sample(t,offset=0){
    const dt=t-7-lead
    const u=duration?Math.max(0,Math.min(1,1+(t-7)/duration)):0
    const slip=u*u*(3-2*u)
    const turn=duration?6*u*(1-u)/duration:0
    // Cast a longer exit after the close pass. Keep the crew clock untouched.
    const exit=Math.max(0,t-7)
    const vx=-3.5+12*turn,vy=2.5-16*turn-exit,vz=-8-5*exit
    const back=offset/Math.hypot(vx,vy,vz)
    const aft=anchor.z-8*dt-2.5*exit*exit-back*vz
    const across=anchor.x-3.5*dt+12*slip-back*vx
    const rise=anchor.y+2.5*dt-16*slip-.5*exit*exit-back*vy
    return {x:s.x-aft*dx+across*dy,y:s.y-aft*dy-across*dx,depth:s.depth-rise,
      heading:s.heading+Math.atan2(vx,-vz)*180/Math.PI,
      pitch:Math.atan2(vy,Math.hypot(vx,vz))*180/Math.PI}
  }
  return {...sample(wakeOnly?7:elapsed),type:'torpedo',
    incoming:true,visible:true,elapsed,sample,wakeOnly,fade,emissionEnd:wakeOnly?7:elapsed}
}
