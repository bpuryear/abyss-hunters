import * as T from 'three'

// The ordinary parked carrier stays one nonindexed draw. Only an actual
// vacancy needs an index, rebuilt on station changes, never on clock ticks.
export function flightStations(root,geometry,solid,craft){
  const count=geometry.attributes.position.count
  const empty=new Set()
  let near=true,index,fine,coarse
  function detail(show){
    near=show
    geometry.setDrawRange(0,empty.size?(near?fine:coarse):(near?Infinity:solid))
  }
  function station(name){
    const entry=craft.find(c=>c.name===name)
    if(!entry)throw new RangeError('Unknown deck station '+name)
    return entry
  }
  root.userData.setParked=(name,parked)=>{
    const item=station(name)
    if(parked===!empty.has(item))return
    if(parked)empty.delete(item)
    else empty.add(item)
    if(empty.size){
      if(!index){
        const Buffer=count>65535?Uint32Array:Uint16Array
        index=new T.BufferAttribute(new Buffer(count),1).setUsage(T.DynamicDrawUsage)
        // Three deletes only the bound GPU index on disposal. Include our
        // cached buffer even after re-parking, then restore the CPU mesh.
        const dispose=geometry.dispose.bind(geometry)
        geometry.dispose=()=>{
          const active=geometry.index
          geometry.setIndex(index)
          try{dispose()}finally{geometry.setIndex(active)}
        }
      }
      const skip=[...empty].flatMap(c=>c.ranges.concat(c.contacts)).sort((a,b)=>a[0]-b[0])
      let i=0
      fine=coarse=0
      function keep(end){
        for(;i<end;i++){
          index.array[fine++]=i
          if(i<solid)coarse++
        }
      }
      for(const [a,b] of skip){
        keep(a)
        i=b
      }
      keep(count)
      index.needsUpdate=true
    }
    geometry.setIndex(empty.size?index:null)
    detail(near)
  }
  root.userData.deckPiece=name=>extract(geometry,station(name),solid)
  return detail
}

function extract(source,{name,ranges,pivot,rotors},solid){
  const geometry=new T.BufferGeometry()
  const moving=[]
  let count=0,coarse=0
  for(const [a,b] of ranges){
    for(const r of rotors)if(a<=r.start&&r.end<=b){
      moving.push({...r,start:count+r.start-a,end:count+r.end-a})
    }
    count+=b-a
    if(a<solid)coarse+=b-a
  }
  for(const [key,attr] of Object.entries(source.attributes)){
    const n=attr.itemSize,data=new attr.array.constructor(count*n)
    let offset=0
    for(const [a,b] of ranges){
      data.set(attr.array.subarray(a*n,b*n),offset)
      offset+=(b-a)*n
    }
    geometry.setAttribute(key,new T.BufferAttribute(data,n,attr.normalized))
  }
  const p=geometry.attributes.position.array
  for(let i=0;i<p.length;i++)p[i]-=pivot[i%3]
  const piece=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}))
  piece.name=name
  piece.position.fromArray(pivot)
  piece.userData.detail=near=>geometry.setDrawRange(0,near?Infinity:coarse)
  if(moving.length)piece.userData.poseRotors=rotorPose(geometry,moving)
  return piece
}

// Absolute, seekable poses. Spin about the mast after opening the four
// independent hinges. The small tail rotor turns about its transverse shaft.
function rotorPose(geometry,moving){
  const {position,normal}=geometry.attributes
  const attrs=[position,normal]
  for(const attr of attrs)attr.setUsage(T.DynamicDrawUsage)
  for(const r of moving)r.rest=attrs.map(a=>a.array.slice(3*r.start,3*r.end))
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,3,0),11)
  const spin=new T.Matrix4(),pose=new T.Matrix4(),shift=new T.Matrix4()
  const rotation=new T.Matrix3(),point=new T.Vector3()
  let lastOpen=0,lastPhase=0
  return (open,phase)=>{
    open=T.MathUtils.clamp(open,0,1)
    if(open===lastOpen&&phase===lastPhase)return
    lastOpen=open
    lastPhase=phase
    spin.makeRotationY(phase)
    for(const attr of attrs)attr.clearUpdateRanges()
    for(const r of moving){
      if(r.kind==='tail'){
        pose.makeTranslation(0,r.y,r.z).multiply(shift.makeRotationX(phase*4))
          .multiply(shift.makeTranslation(0,-r.y,-r.z))
      }else{
        pose.copy(spin)
        if(r.kind==='blade'){
          pose.multiply(shift.makeTranslation(r.x,0,r.z))
            .multiply(shift.makeRotationY(open*r.angle))
            .multiply(shift.makeTranslation(-r.x,0,-r.z))
        }
      }
      rotation.setFromMatrix4(pose)
      const [p,n]=r.rest
      for(let i=0,j=3*r.start;i<p.length;i+=3,j+=3){
        point.fromArray(p,i).applyMatrix4(pose).toArray(position.array,j)
        point.fromArray(n,i).applyMatrix3(rotation).toArray(normal.array,j)
      }
      for(const attr of attrs)attr.addUpdateRange(3*r.start,p.length)
    }
    for(const attr of attrs)attr.needsUpdate=true
  }
}
