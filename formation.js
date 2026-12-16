// Use the chart dimensions for individual convoy photography. Compress the
// range difference so smaller hulls still occupy less of the frame.
const liner={length:148,beam:22},tug={length:42,beam:11}
export function convoyHull(kind){
  return kind==='liner'?liner:kind==='tug'?tug:undefined
}
export function seaOrbit(radius,hull){
  if(!hull)return 1.49*radius
  const factor=Math.min(1,(hull.length/liner.length)**(2/3))
  // Ease the final stretch of wheel travel to leave room for heave and roll.
  const clearance=.25*Math.max(0,105-radius)*(1-factor)
  return 1.49*(radius*factor+clearance)
}

// North is screen right. The eye looks west, down at the sea. Use the
// nearest face of a conservative box around each ship for perspective fit.
export const formationPitch=.78
function center(members){
  const xs=members.map(v=>v.x),ys=members.map(v=>v.y)
  const x=(Math.min(...xs)+Math.max(...xs))/2
  const y=(Math.min(...ys)+Math.max(...ys))/2
  return {x,y}
}

// At the water-plane pivot, north projects right and east projects down
// with foreshortening. A local direction stays valid behind the eye.
export function formationGuide(members,own,pivot=center(members)){
  const {x,y}=pivot
  const dx=own.x-x,dy=own.y-y
  const angle=Math.atan2(dx*Math.sin(formationPitch),dy)
  const direction=['right','lower right','below','lower left','left','upper left','above','upper right'][(8+Math.round(angle*4/Math.PI))%8]
  let span=-1,pair
  for(let i=0;i<members.length;i++)for(let j=i+1;j<members.length;j++){
    const a=members[i],b=members[j]
    const distance=Math.hypot(a.x-b.x,a.y-b.y)
    if(distance>span){
      span=distance
      pair=a.name+'–'+b.name
    }
  }
  return {pair,span,direction:Math.hypot(dx,dy)<5?'at center':direction}
}

export function formationFrame(members,width,height,fov=46,pivot=center(members)){
  const {x,y}=pivot
  const tan=Math.tan(fov*Math.PI/360)
  const sin=Math.sin(formationPitch),cos=Math.cos(formationPitch)
  const horizontal=tan*Math.max(1,width)/height*.83
  const vertical=tan*.69
  let radius=400
  for(const ship of members){
    const dx=ship.x-x,dy=ship.y-y
    const half=ship.kind==='tug'?28:82
    const front=(dx+half)*cos+45*sin
    radius=Math.max(radius,front+(Math.abs(dy)+half)/horizontal,
      front+((Math.abs(dx)+half)*sin+45*cos)/vertical)
  }
  return {x,y,radius}
}

// Hold a chart position, never a point in Sable's translating local frame.
// The extra margin leaves room to observe a change before tracking resumes.
export function fixedFormation(members,width,height){
  const frame=formationFrame(members,width,height)
  frame.radius*=1.2
  return frame
}

export function fitsFormation(frame,members,width,height){
  return formationFrame(members,width,height,46,frame).radius<=frame.radius
}

// Ease back on wall time, even at high compression. A wider inset or
// continued ship movement may require zooming out immediately for clearance.
export function resumeFormation(frame,members,width,height,elapsed){
  if(elapsed>=.7)return
  const follow=formationFrame(members,width,height)
  const u=Math.max(0,elapsed/.7),k=u*u*(3-2*u)
  const mix=key=>frame[key]+k*(follow[key]-frame[key])
  const pivot={x:mix('x'),y:mix('y')}
  const fit=formationFrame(members,width,height,46,pivot)
  fit.radius=Math.max(fit.radius,mix('radius'))
  return fit
}

// From the shallowest (top) ray, bound both orthogonal distances to
// the water-plane pivot. A diagonal bound survives any ship heading.
export function formationExtent(radius,width,height,offset,fov){
  const t=Math.tan(fov*Math.PI/360)
  const sin=Math.sin(formationPitch),cos=Math.cos(formationPitch)
  const far=(radius*sin+12)/(sin-t*cos)
  return 120+Math.hypot(far*(cos+sin*t)-radius*cos,far*t*(width+2*Math.abs(offset))/height)
}

// North projects horizontally in the convoy view. Intersect a camera ray
// through the ruler's row with mean sea level. The same projection depth
// applies to both ends of the ruler, even with a horizontal view offset.
export function seaRuler(camera,seaLevel,width,height,left,right,row=34){
  const start=Math.max(width*.46+24,left+8)
  const available=width-right-8-start
  if(available<106||height<=row)return null
  const m=camera.matrixWorld.elements
  const focal=height*camera.projectionMatrix.elements[5]/2
  const down=m[9]-(height/2-row)*m[5]/focal
  const metresPerPixel=(camera.position.y-seaLevel)/(down*focal)
  if(!(metresPerPixel>0&&Number.isFinite(metresPerPixel)))return null
  const max=Math.min(160,available-20)*metresPerPixel
  const unit=10**Math.floor(Math.log10(max))
  const metres=unit*(max>=5*unit?5:max>=2*unit?2:1)
  return {x:start+available/2,y:row,pixels:metres/metresPerPixel,metres}
}
