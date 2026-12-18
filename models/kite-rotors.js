import * as T from 'three'

const steel=0x879296,alloy=0xb7bcb6,boot=0x263038,iron=0x49555b,amber=0xf5b340
// Radius, height, half chord, pitch rise and spar thickness, in metres.
const sections=[
  [.68,0,.085,.016,.055],[1.12,.013,.23,.043,.036],
  [3.7,.031,.224,.033,.029],[6,-.04,.218,.023,.026],
  [7.56,-.147,.212,.018,.022],[7.88,-.177,.205,.017,.021],
  [7.949,-.184,.118,.01,.016]
]

function head(hand,y,material,exposure){
  const positions=[],colors=[],tint=new T.Color()
  const streak=[],fade=[]
  function tri(paint,a,b,c){
    positions.push(...a,...b,...c)
    tint.setHex(paint)
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
  }
  function rod(paint,start,end,r,n=6,capped=true){
    const a=new T.Vector3(...start),b=new T.Vector3(...end)
    const direction=b.clone().sub(a)
    const tube=new T.CylinderGeometry(r,r,direction.length(),n,1,!capped)
    tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize()))
    tube.translate(...a.lerp(b,.5).toArray())
    const v=i=>new T.Vector3().fromBufferAttribute(tube.attributes.position,tube.index.getX(i)).toArray()
    for(let i=0;i<tube.index.count;i+=3)tri(paint,v(i),v(i+1),v(i+2))
    tube.dispose()
  }
  const collar=(paint,lo,hi,r)=>rod(paint,[0,lo,0],[0,hi,0],r,8)
  collar(iron,-.106,.11,.274)
  // Positive Y rotation carries the +X blade toward -Z. Mirror blade
  // pitch and pitch horns on the lower head, staggered by a sixth turn.
  const arms=Array.from({length:3},(_,i)=>{
    const angle=(i*2+(hand<0?1:0))*Math.PI/3
    const c=Math.cos(angle),s=Math.sin(angle)
    return (x,h,z=0)=>[x*c+hand*z*s,h,hand*z*c-x*s]
  })
  for(const p of arms){
    rod(steel,p(.18,0),p(.8,0),.091,5,false)
    let prev
    sections.forEach(([r,h,w,lift,t],k)=>{
      const ring=[p(r,h+lift,-w),p(r,h+lift*.78+t,-w*.71),
        p(r,h-lift,w),p(r,h+lift*.55-t,-w*.64)]
      if(hand<0)ring.reverse()
      if(prev){
        for(let j=0;j<4;j++){
          const m=(j+1)%4
          const paint=k>=5?amber:k===1?iron:[0xc2c5b9,0x8b989a,0x242e36,iron][hand>0?j:(6-j)%4]
          tri(paint,prev[j],prev[m],ring[m])
          tri(paint,prev[j],ring[m],ring[j])
        }
      }
      if(!k||k===sections.length-1){
        const [a,b,c,d]=k?ring:ring.slice().reverse()
        tri(k?amber:iron,a,b,c)
        tri(k?amber:iron,a,c,d)
      }
      prev=ring
    })

    // Short swept sectors in each blade's own plane. Vertex alpha fades
    // along the arc, without painting a disc over the airframe edge-on.
    function sample(k,i){
      const [r,h,w,lift]=sections[k],a=i*.14
      streak.push(...p(r*Math.cos(a)-w*Math.sin(a),h-lift,r*Math.sin(a)+w*Math.cos(a)))
      tint.setHex(k>=5?amber:boot)
      fade.push(tint.r,tint.g,tint.b,(1-i/4)**2*(k===1?.25:1))
    }
    for(let i=0;i<4;i++){
      for(const [a,b] of [[1,3],[3,4],[4,6]]){
        sample(a,i);sample(b,i);sample(b,i+1)
        sample(a,i);sample(b,i+1);sample(a,i+1)
      }
    }
  }
  const distant=positions.length/3
  collar(steel,-.392,-.323,.245)
  collar(boot,-.323,-.275,.195)
  collar(alloy,.11,.161,.182)
  if(hand>0)collar(iron,.161,.211,.124)
  for(const p of arms){
    rod(boot,p(.28,0),p(.46,0),.122)
    rod(iron,p(.58,0),p(.749,0),.115)
    rod(alloy,p(.365,-.132),p(.365,.132),.067)
    rod(steel,p(.49,0),p(.48,0,.235),.043)
    rod(iron,p(.13,-.36,.12),p(.306,-.36,.23),.04)
    rod(alloy,p(.306,-.36,.23),p(.48,0,.23),.022,5,false)
    rod(boot,p(.306,-.36,.23),p(.345,-.279,.23),.038,5)
    rod(steel,p(.155,-.36,-.09),p(.33,-.046,-.082),.023,5,false)
    rod(alloy,p(.645,.083),p(.645,.126),.047,5)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const rotor=new T.Mesh(g,material)
  const trail=new T.BufferGeometry()
  trail.setAttribute('position',new T.Float32BufferAttribute(streak,3))
  trail.setAttribute('color',new T.Float32BufferAttribute(fade,4))
  const sweep=new T.Mesh(trail,exposure)
  rotor.position.y=sweep.position.y=y
  function turn(phase,near){
    rotor.rotation.y=sweep.rotation.y=hand*phase
    g.setDrawRange(0,near?g.attributes.position.count:distant)
  }
  return {rotor,sweep,turn}
}

export function kiteRotors(){
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.24})
  const exposure=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  exposure.forceSinglePass=true
  const top=head(1,5.82,metal,exposure),bottom=head(-1,4.67,metal,exposure)
  const blur=new T.Group()
  blur.add(top.sweep,bottom.sweep)
  function pose(phaseRadians,speedFraction,near){
    top.turn(phaseRadians,near)
    bottom.turn(phaseRadians,near)
    blur.visible=near&&speedFraction>0
    exposure.opacity=.26*speedFraction
  }
  pose(0,0,true)
  return {upper:top.rotor,lower:bottom.rotor,blur,pose}
}
