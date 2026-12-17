import * as T from 'three'

// Original decorative screw for Petrel. The spindle runs aft along local +Z.
export function victorScrew(){
  const positions=[],colors=[],indices=[]
  function vertex(r,a,z,paint){
    positions.push(r*Math.cos(a),r*Math.sin(a),z)
    colors.push(...new T.Color(paint).toArray())
    return positions.length/3-1
  }
  function quad(a,b,c,d){
    indices.push(a,b,c,a,c,d)
  }

  // Give the thin rims their own normals, keeping the faces smooth.
  function crease(i){
    positions.push(...positions.slice(3*i,3*i+3))
    colors.push(...colors.slice(3*i,3*i+3))
    return positions.length/3-1
  }

  // Turn a dark collar, rolled lip, waist and domed cap as one surface.
  const tau=2*Math.PI,steps=12
  let previous
  const base=vertex(0,0,-.84,0x393833)
  for(const [z,r,paint] of [
    [-.84,1.09,0x363938],[-.64,1.29,0x484743],[-.53,1.29,0x968466],
    [-.44,1.19,0x50473b],[.46,1.08,0x766043],[.57,1.04,0xb39969],
    [.62,.97,0x52483a],[.69,.96,0x685540],[.98,.78,0xa88a5e],
    [1.19,.47,0xc1a676],[1.301,.39,0x7f6b4b]
  ]){
    const ring=Array.from({length:steps},(_,i)=>vertex(r,tau*i/steps,z,paint))
    for(let i=0;i<steps;i++){
      const j=(i+1)%steps
      if(previous)quad(previous[i],previous[j],ring[j],ring[i])
      else indices.push(base,ring[j],ring[i])
    }
    previous=ring
  }
  const cap=vertex(0,0,1.305,0xad9366)
  for(let i=0;i<steps;i++)indices.push(previous[i],previous[(i+1)%steps],cap)

  // Radius, sweep, angular half-width, rise, twist and half-thickness.
  // The broad shoulder rolls back into a small rounded end.
  const sections=[
    [.86,0,.24,.04,.28,.12],
    [1.33,-.04,.25,.06,.4,.105],
    [1.84,-.014,.325,.08,.49,.093],
    [2.35,.086,.36,.12,.47,.08],
    [2.81,.24,.318,.19,.36,.061],
    [3.08,.403,.238,.27,.23,.044],
    [3.19,.493,.165,.318,.15,.032],
    [3.245,.541,.085,.35,.073,.021]
  ]
  for(let blade=0;blade<7;blade++){
    const phase=tau*blade/7
    let root
    for(const [r,sweep,width,z,twist,t] of sections){
      const angle=phase+sweep
      const edge=r<1.4?0x746044:0xd0b681
      const face=r<1.4?0x65553e:r<2?0x807052:0xa3885b
      const ring=[
        vertex(r,angle-width,z-twist+t*.4,edge),
        vertex(r,angle,z+t*1.6,face),
        vertex(r,angle+width,z+twist+t*.4,0xb1966a),
        vertex(r,angle+width,z+twist-t*.4,0x92774e),
        vertex(r,angle,z-t*.4,0x766045),
        vertex(r,angle-width,z-twist-t*.4,edge)
      ]
      if(root){
        for(let i=0;i<6;i++){
          const j=(i+1)%6
          const corners=[root[i],ring[i],ring[j],root[j]]
          if(i===2||i===5)quad(...corners.map(crease))
          else quad(...corners)
        }
      }else{
        const end=ring.map(crease)
        quad(end[0],end[1],end[4],end[5])
        quad(end[1],end[2],end[3],end[4])
      }
      root=ring
    }
    const tip=vertex(3.26,phase+.554,.356,0xc8a976)
    for(let i=0;i<6;i++)indices.push(crease(root[i]),i===0?tip:crease(tip),crease(root[(i+1)%6]))
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry.toNonIndexed()
}
