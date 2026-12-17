import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'

// Fixed parts, in hull coordinates. The raked strut lands in the stern
// plane and the inner brace disappears into the tapered pressure hull.
export function oberonShaft({pole,block}){
  for(const side of [-1,1]){
    const x=side*2.35
    const along=(paint,start,end,r)=>pole(paint,[x,-1.35,start],[x,-1.35,end],r)
    along(0x837962,31,39.8,.127)
    along(0x394443,32.1,34.45,.216)
    along(0x887961,39.48,39.86,.245)
    along(0x773e32,39.73,41.8,.318)
    block(0x703c32,x,-1.35,40.67,.21,1.36,.56,.065,-.57)
    pole(0x543832,[side*.86,-.62,39.5],[x,-1.35,40.55],.116,'both')
  }
}

// Three broad blades with a rolled edge and a pointed boss. Mirror the
// entire casting across the keel, including the winding of each face.
export function oberonScrew(side){
  const positions=[],colors=[],indices=[],tint=new T.Color()
  const tau=2*Math.PI
  function vertex(r,a,z,paint){
    positions.push(side*r*Math.cos(a),r*Math.sin(a),z)
    colors.push(...tint.setHex(paint).toArray())
    return positions.length/3-1
  }
  function triangle(a,b,c){
    if(side<0)indices.push(a,c,b)
    else indices.push(a,b,c)
  }
  function join(first,next,blade=false){
    for(let i=0;i<first.length;i++){
      const j=(i+1)%first.length
      const a=first[i],b=first[j],c=next[j],d=next[i]
      if(blade){
        triangle(a,d,c)
        triangle(a,c,b)
      }else{
        triangle(a,b,c)
        triangle(a,c,d)
      }
    }
  }

  const base=vertex(0,0,-.38,0x48443b)
  let last
  for(const [z,r,paint] of [
    [-.38,.26,0x46463e],[-.29,.314,0x897657],[-.24,.324,0xada17b],
    [.1,.307,0x897851],[.21,.279,0xa39872],[.25,.246,0x696249],
    [.36,.202,0x958b69],[.61,.045,0x948665]
  ]){
    const ring=Array.from({length:12},(_,i)=>vertex(r,tau*i/12,z,paint))
    if(last)join(last,ring)
    else ring.forEach((v,i)=>triangle(base,ring[(i+1)%12],v))
    last=ring
  }
  const nose=vertex(0,0,.645,0xab9976)
  last.forEach((v,i)=>triangle(v,last[(i+1)%12],nose))

  // Radius, sweep, half-width in radians, rake, axial pitch offset, thickness.
  const sections=[
    [.22,0,.38,-.035,.119,.068],
    [.38,-.025,.49,-.02,.181,.062],
    [.57,-.04,.583,-.01,.228,.054],
    [.83,-.02,.576,.012,.218,.046],
    [1.04,.035,.491,.028,.179,.04],
    [1.18,.09,.355,.045,.126,.032],
    [1.257,.136,.208,.057,.069,.022],
    [1.284,.164,.097,.065,.03,.014]
  ]
  for(let i=0;i<3;i++){
    const phase=tau*i/3
    let previous
    for(const [r,sweep,width,z,pitch,t] of sections){
      const face=r<.5?0x857552:0xaca076
      const edge=r<.5?0xa08e67:0xd3bf91
      const ring=[
        [-1,0,edge],[-.89,.61,edge],[0,1.36,face],[.89,.55,face],
        [1,0,edge],[.89,-.41,0x827354],[0,-.65,0x938464],[-.89,-.38,edge]
      ].map(([u,v,color])=>vertex(r,phase+sweep+u*width,z+u*pitch+v*t,color))
      if(previous)join(previous,ring,true)
      else{
        const root=vertex(.21,phase,z,face)
        ring.forEach((v,j)=>triangle(root,v,ring[(j+1)%8]))
      }
      previous=ring
    }
    const tip=vertex(1.291,phase+.175,.068,0xc9b688)
    previous.forEach((v,j)=>triangle(v,tip,previous[(j+1)%8]))
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  // Keep the two faces of each rolled blade from sharing edge normals.
  return toCreasedNormals(geometry,Math.PI*.39)
}
