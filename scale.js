// All distances are metres. The common view keeps one orbit across subjects.
export function orbitDistance(length,site,common,radius,coastalContact=false){
  if(common)return radius*2.4
  if(site)return radius*1.23
  const ratio=length/105
  // At the starting radius (105), leave a full hull length for long
  // coastal contacts. A quarter view brings the near end closer than a beam view.
  if(coastalContact)return Math.max(125,radius*1.6,radius*ratio,length*.5+10)
  return Math.max(radius*Math.max(.72,ratio**.72,.87*ratio),length*.5+10)
}
export function gridSpacing(pxPerKm){
  return [10,20,50,100,200,500,1000,2000,5000,10000,20000,50000].find(m=>m*pxPerKm>=58000)??50000
}
export function planform(c,unit,scale,ink,fill){
  const a=unit.length*scale/2,b=unit.beam*scale/2
  c.lineWidth=1
  c.fillStyle=fill
  c.strokeStyle=ink
  c.beginPath()
  if(unit.kind==='sub')c.ellipse(0,0,b,a,0,0,2*Math.PI)
  else{
    c.moveTo(0,-a)
    c.quadraticCurveTo(b,-a*.76,b,-a*.4)
    c.lineTo(b,a*.78)
    c.quadraticCurveTo(b,a,0,a)
    c.quadraticCurveTo(-b,a,-b,a*.78)
    c.lineTo(-b,-a*.4)
    c.quadraticCurveTo(-b,-a*.76,0,-a)
  }
  c.fill();c.stroke()
  c.fillStyle=ink
  c.fillRect(-b*.56,-a*.12,b*1.12,a*.25)
}

// In the low own-boat view, bring the middle of the wheel travel closer.
// Keep both zoom stops and fade continuously back to the waterline framing.
export function submergedOrbit(radius,depth){
  const t=Math.min(1,Math.max(0,(depth-8)/22))
  const weight=Math.min(1,Math.max(0,(radius-64)/41))
  return 1.1*radius-27*weight*(1-Math.max(0,radius-105)/119)*t*t*(3-2*t)
}

// Ease the upper part of the low orbit under the wave surface. Compress
// the displayed pitch only, so a reverse drag returns to the original pose.
export function followPitch(angle,radius,waterAbovePivot){
  if(angle<=0||waterAbovePivot<=2||waterAbovePivot>=radius+10.5)return angle
  // Follow a shallow dive through the surface before the hull disappears
  // under the opaque sea. Leave negative angles and free camera alone.
  const cover=Math.min(10.5,.75*waterAbovePivot)
  const ceiling=Math.asin((waterAbovePivot-cover)/radius)
  const bend=Math.min(.15,ceiling*.5)
  const start=ceiling-bend
  if(angle<=start)return angle
  const rise=angle-start
  const limited=start+rise*bend/(rise+bend)
  const t=Math.min(1,(waterAbovePivot-2)/6)
  return angle+(limited-angle)*t*t*(3-2*t)
}

// CSS pixels. Read the unshifted lens scale so a previous frame's offset
// never feeds back into the next one. Reserve a little water aft of the hull.
export function bridgeRise(camera,height,inset,length,beam,lift){
  if(!inset)return 0
  const m=camera.matrixWorldInverse.elements
  const y=lift-beam*.5
  const bottom=z=>{
    const distance=-(m[6]*y+m[10]*z+m[14])
    if(distance<=0)return 0
    return height*.5*(1-(m[5]*y+m[9]*z+m[13])*camera.projectionMatrix.elements[5]/distance)
  }
  const overlap=Math.max(bottom(-length*.5),bottom(length*.5+beam))-height+inset+12
  return Math.max(0,Math.min(overlap,height*.2,inset*.75))
}

// Keep the closest corner of the flight deck inside the frame in a quarter
// view. A shorter hull keeps more water around it for a sense of scale.
export function transitOrbit(length,radius){
  const normal=Math.max(56,length*1.18,Math.min(168,length*1.55))
  return Math.max(length*.5+10,normal*radius/105)
}
