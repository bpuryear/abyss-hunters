// Public pose history only. Journal replay rebuilds the ring. Neither the
// simulation nor its serialization should depend on these rendering samples.
const tracks=new WeakMap()
const capacity=42 // 40 seconds before the previous tick, plus both tick endpoints
const rad=Math.PI/180

// Re-seed after the final departure position and surface flow are known.
// No previous samples from scene layout belong to the sailing.
export function startStern(v){
  tracks.delete(v)
  recordStern(v)
}

export function recordStern(v){
  let track=tracks.get(v)
  // A forecast fork of a visual pose must never append to the live ring.
  if(track?.owner!==v){
    track={owner:v,data:new Float64Array(capacity*4),head:-1,size:0,
      groundSpeed:v.groundSpeed,course:v.course}
    tracks.set(v,track)
  }
  track.head=(track.head+1)%capacity
  track.size=Math.min(capacity,track.size+1)
  const i=track.head*4,a=track.data
  a[i]=v.x
  a[i+1]=v.y
  a[i+2]=v.speed
  a[i+3]=v.heading
}

// Share the raw ring with a temporary visual pose. Avoid a second blend
// when the renderer has already interpolated this hull for the current frame.
export function withStern(source,view){
  const track=tracks.get(source)
  if(track)tracks.set(view,track)
  return view
}

// Only extrapolate before the first sample. Once the ring wraps it
// spans the full lookback. Keep power and hull rotation water-relative.
function departure(x,y,speed,heading,seconds,initial){
  const distance=seconds*(initial.groundSpeed??speed)*.514444
  const angle=(initial.course??heading)*rad
  return {x:x-distance*Math.sin(angle),y:y-distance*Math.cos(angle),speed,heading}
}

export function sternAt(v,age,fraction=1){
  const track=tracks.get(v)
  const seconds=Math.max(0,Math.min(40,age))
  if(!track)return departure(v.x,v.y,v.speed,v.heading,seconds,v)
  const {size,head,data:a}=track
  const back=seconds+(size>1?1-Math.max(0,Math.min(1,fraction)):0)
  const ticks=Math.min(size-1,Math.floor(back))
  const i=((head+capacity-ticks)%capacity)*4
  const f=back-ticks
  if(!f)return {x:a[i],y:a[i+1],speed:a[i+2],heading:a[i+3]}
  if(ticks===size-1)return departure(a[i],a[i+1],a[i+2],a[i+3],f,track)
  const j=i===0?a.length-4:i-4
  const arc=(a[j+3]-a[i+3]+540)%360-180
  return {
    x:a[i]+(a[j]-a[i])*f,y:a[i+1]+(a[j+1]-a[i+1])*f,
    speed:a[i+2]+(a[j+2]-a[i+2])*f,heading:(a[i+3]+arc*f+360)%360
  }
}

// v is the interpolated hull center. Write each older stern relative to
// the current stern in local metres (starboard, aft), plus normalized speed.
export function writeSternPath(v,length,fraction,path,offset=0){
  const yaw=v.heading*rad,cs=Math.cos(yaw),sn=Math.sin(yaw)
  for(let j=0;j<4;j++){
    const old=sternAt(v,(j+1)*10,fraction)
    const dx=old.x-v.x,dy=old.y-v.y,turn=old.heading*rad-yaw
    path[offset+j].set(
      dx*cs-dy*sn-length*.5*Math.sin(turn),
      -dx*sn-dy*cs+length*.5*(Math.cos(turn)-1),
      Math.min(1,old.speed/12))
  }
}

// Scheduled surface traffic runs straight at a published speed. Its trailing
// foam can use hull-local distance without a history or another simulation clock.
// Return metres. Values 0, 1 and -1 in wakeProfile.z select the original paths.
export function transitWash(contact,unit){
  if(contact.role!=='Traffic'||contact.kind!=='ship'||contact.loss||!unit?.model||unit.kind!=='ship'||
    !Number.isFinite(unit.length)||unit.length<2||!Number.isFinite(contact.speed)||contact.speed<=0)return 0
  const scale=Math.min(1,contact.speed/12)
  return Math.min(550,unit.length*1.65)*(.35+.65*scale)
}

// Fourth wakeProfile component in metres. The three twin-shaft shells in
// tools/wave2/escorts.py place each shaft at 42% of the half-beam.
export function shaftOffset(unit){
  const key=unit?.model
  return key==='adams'||key==='rommel'||key==='kidd'?unit.beam*.21:0
}
