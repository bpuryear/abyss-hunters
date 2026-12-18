// Presentation only. The event clock and authored effects belong to the
// simulation. Chart and camera sample the same compressed cinematic path.
export const impactSeconds=6
export function launchTrack(s,v){
  const b=s.battle
  if(!b.career?.war)return
  const vertical=b.committedKind==='vls'
  // Start the travelling shot clear of the hull, including when the
  // contact is astern. The launch insert remains local to Sable.
  const ahead=vertical?4:48
  const a=vertical?s.heading*Math.PI/180:Math.atan2(v.x-s.x,v.y-s.y)
  b.weapon={...(Object.hasOwn(b,'incoming')?{id:'order-'+s.time}:{}),type:vertical?'vls':'torpedo',targetId:v.id,targetName:v.name,
    start:s.time,end:b.pending,
    from:{x:s.x+ahead*Math.sin(a),y:s.y+ahead*Math.cos(a),depth:Math.max(1,s.depth-(vertical?6:0))}}
}
export function impactTrack(s,v){
  const shot=s.battle.weapon
  if(shot&&shot.targetId===v.id&&shot.end===s.time)shot.hit=true
}

const clamp=x=>Math.max(0,Math.min(1,x))
const ease=u=>u*u*u*(10+u*(6*u-15))
export function weaponTrack(s,fraction=0){
  const b=s?.battle,shot=b?.weapon
  if(!shot||s.time<shot.start)return null
  const {start,end,from,type,targetId}=shot
  const duration=end-start
  const elapsed=s.time-start+clamp(fraction)
  const age=elapsed-duration
  if(age>=impactSeconds||duration<=0)return null
  const impact=!!shot.hit
  // A report can expire while a weapon runs. Neither the chart nor the
  // camera may use the hidden pose, even when handed an unfiltered state.
  const unit=b.seen164?.[targetId]===true&&s.contacts.find(v=>v.id===targetId)
  const progress=clamp(elapsed/duration)
  const base={...shot,progress,elapsed,impact,age,visible:!!unit}
  if(!unit)return base
  const vertical=type==='vls'
  const to={x:unit.x,y:unit.y,depth:vertical?0:Math.max(3,unit.depth)}
  const dx=to.x-from.x,dy=to.y-from.y
  const distance=Math.hypot(dx,dy)
  const lead=vertical?2:0
  const edge=Math.min(.25,(duration-lead)*9/Math.max(1,distance))
  const breach=vertical?2*from.depth/(from.depth+15):null
  function sample(seconds){
    const t=Math.max(0,Math.min(duration,seconds))
    if(vertical&&t<lead)return {...from,depth:from.depth-(from.depth+15)*t/lead}
    const u=clamp((t-lead)/(duration-lead))
    const k=ease(u)*(1-edge)+u*edge
    const depth=vertical?-15*(1-u)-165*Math.sin(Math.PI*u):
      from.depth+(to.depth-from.depth)*k+9*Math.sin(Math.PI*u)
    return {x:from.x+dx*k,y:from.y+dy*k,depth}
  }
  const a=sample(Math.min(duration,elapsed)-.02),z=sample(elapsed+.02)
  const pitch=Math.atan2(a.depth-z.depth,Math.hypot(z.x-a.x,z.y-a.y))*180/Math.PI
  const heading=(Math.atan2(dx,dy)*180/Math.PI+360)%360
  return {...base,to,heading,pitch,breach,sample,...sample(elapsed)}
}
