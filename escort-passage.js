// A short fictional passage between two roadsteads. Only the formation,
// its charted route and elapsed world seconds enter this clock.
const rad=Math.PI/180
const metrePerKnot=.514444

export function assignPassage(contacts,seed,second,concurrent=false){
  const lead=contacts.find(v=>v.id==='C05')
  const escort=contacts.find(v=>v.id==='C06')
  if(!lead||!escort)return null
  const {x,y,heading,speed}=lead
  Object.assign(escort,{x:x-320,y:y+640,heading,speed})
  const east=seed%2===1?1900:2200
  const group={id:'Kelda group',escortDuty:'impact',assignment:second?'19-jun-passage':'18-jun-passage',
    members:[lead.id,escort.id],departed:0,phase:'under way',
    bend:x+300,destination:{x:x+east,y:y+(second?-410:490)}}
  if(concurrent&&!second&&contacts.some(v=>v.id==='C04')){
    // Chart the outer circuit on the longer sailing. Turn before the
    // shoals, independently of the later request for cover.
    group.petrel={id:'Petrel group',assignment:'18-jun-patrol',members:['C04'],
      departed:0,phase:'under way',requestAt:540,stationKeeping:true,
      outerTurnAt:east===2200?330:null}
  }
  return group
}

// A vacant transport assignment frees the existing escort for the next
// sailing. Petrel continues on patrol when Tern stops at the roadstead.
export function assignRelief(contacts,seed){
  const lead=contacts.find(v=>v.id==='C04')
  const escort=contacts.find(v=>v.id==='C06')
  if(!lead||!escort)return null
  const {x,y,heading,speed}=lead
  Object.assign(escort,{x:x+180,y:y+620,heading,speed})
  return {id:'Petrel group',assignment:'19-jun-relief',members:[lead.id,escort.id],
    phase:'under way',departed:0,releaseAt:seed===8?150:120}
}

function reliefLeg(group,lead,escort,time){
  const left=group.releaseAt-time
  // Tern slows through the last 30 seconds. Petrel keeps her speed.
  escort.speed=lead.speed*Math.max(0,Math.min(1,left/30))
  for(const ship of [lead,escort]){
    ship.x+=Math.sin(ship.heading*rad)*ship.speed*metrePerKnot
    ship.y+=Math.cos(ship.heading*rad)*ship.speed*metrePerKnot
  }
  if(left===0){
    escort.atAnchor=true
    group.phase='released'
    group.released=time
    return 'release'
  }
}

// Both ships steer the same legs in parallel lanes. Stop at their own
// berths, slowing over the final approach. Damage releases ordinary motion.
export function advancePassage(group,contacts,time){
  if(!group||group.phase!=='under way')return
  const [lead,escort]=group.members.map(id=>contacts.find(v=>v.id===id))
  if(group.releaseAt)return reliefLeg(group,lead,escort,time)
  const dx=group.destination.x-lead.x,dy=group.destination.y-lead.y
  const remaining=Math.hypot(dx,dy)
  if(lead.x>=group.bend){
    const course=Math.atan2(dx,dy)/rad
    lead.heading+=Math.max(-1,Math.min(1,course-lead.heading))
  }
  const speed=Math.min(8,Math.sqrt(.32*remaining/metrePerKnot))
  const distance=Math.min(remaining,speed*metrePerKnot)
  for(const v of [lead,escort]){
    v.heading=lead.heading
    v.x+=distance*Math.sin(v.heading*rad)
    v.y+=distance*Math.cos(v.heading*rad)
    v.speed=speed
  }
  if(distance===remaining){
    group.phase='arrived'
    group.arrived=time
    for(const v of [lead,escort]){
      v.speed=0
      v.atAnchor=true
    }
    return 'arrival'
  }
}
// Resolve commitments after impacts on this tick, before either ship can
// take another step. Even a hit elsewhere can call Tern away.
export function interruptPassage(group,contacts,sweep,time){
  const patrol=group?.petrel
  if(patrol?.phase==='under way'&&(sweep||contacts.some(v=>v.loss&&(v.id==='C04'||v.id==='C06')))){
    patrol.phase=contacts.find(v=>v.id==='C04').loss?'interrupted':'unescorted'
    patrol.members=['C04']
    patrol.ended=time
  }
  if(group?.phase!=='under way')return
  const damaged=contacts.find(v=>group.members.includes(v.id)&&v.loss)
  if(!damaged&&!sweep)return
  group.phase='interrupted'
  group.interrupted=time
  group.cause=damaged?damaged.id+' hit':'Tern reassigned'
}

// Record only what was public at delivery. A later sighting cannot add a
// name to this report, and cycling the contact ledger cannot erase it.
export function escortDutyNote({career,seen164},event){
  if(!career?.war||!career.second||!career.service||!seen164?.C06||!seen164.C04)return
  if(event==='arrival'&&seen164.C05)
    return 'Tern stayed with Kelda. No escort was available for Petrel.'
  if(event==='release'){
    const reason=career.sunk.includes('C05')?'sunk':career.service.repairs.includes('C05')?'under repair':''
    if(reason)return 'Kelda '+reason+' · Tern’s temporary duty with Petrel ended here. Kelda’s escort post stayed vacant.'
  }
}

// On joining, the pair patrols the open side of the roadstead. The old
// starboard circuit runs into shoal water and reverses the lead on her escort.
// Use the same signed turn for the lead and the escort's next-step estimate.
export function patrolTurn(group,time){
  const patrol=group?.petrel
  if(patrol?.outerTurnAt&&time>=patrol.outerTurnAt)return -.3
  return patrol?.joined&&patrol.phase==='under way'?-.3:.3
}

// Petrel keeps her own patrol course. One request window, even if Kelda
// reaches port a few seconds too late. Transfer the duty, never the pose.
export function advanceRelief(group,contacts,sweep,time){
  const patrol=group.petrel
  if(patrol.phase!=='under way')return
  const petrel=contacts.find(v=>v.id==='C04')
  const tern=contacts.find(v=>v.id==='C06')
  if(group.phase==='interrupted'||sweep||petrel.loss||tern.loss)return
  if(time===patrol.requestAt){
    if(group.phase!=='arrived'||!tern.atAnchor){
      patrol.phase='unescorted'
      patrol.vacant=time
      return 'Fleet · Petrel requested cover. Tern is still escorting Kelda. Petrel continues alone.'
    }
    group.members=['C05']
    group.released=time
    patrol.members.push(tern.id)
    patrol.assigned=time
    delete tern.atAnchor
    return 'Fleet · Petrel requested cover. Kelda reached port, freeing Tern to sail for Petrel.'
  }
  if(!patrol.assigned)return
  // Close on a parallel station. Ordinary contact motion takes the step.
  // Match Petrel's next step and bleed off the remaining station error
  // over a minute. Aiming at her last position causes repeated overshoot.
  const east=petrel.x+180-tern.x,north=petrel.y+620-tern.y
  const joining=patrol.stationKeeping&&!patrol.joined&&Math.hypot(east,north)<=30
  if(joining)patrol.joined=time
  const course=(petrel.heading+patrolTurn(group,time))*rad
  const dx=petrel.speed*Math.sin(course)+east/(60*metrePerKnot)
  const dy=petrel.speed*Math.cos(course)+north/(60*metrePerKnot)
  const turn=(Math.atan2(dx,dy)/rad-tern.heading+540)%360-180
  tern.heading=(tern.heading+Math.max(-1,Math.min(1,turn))+360)%360
  tern.speed=Math.min(tern.speed+.2,12,Math.hypot(dx,dy))
  if(joining)return 'Fleet · Tern has joined Petrel on patrol.'
}
