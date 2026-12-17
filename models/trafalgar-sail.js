import {ShapeUtils,Vector2,Vector3} from 'three'

// Sable's fin. Local coordinates in metres, measured from the mast axis.
// The broad face of the bridge points towards -Z. The after end narrows
// to a short blade and the roof falls away behind the second lookout.
export function trafalgarSail({tri,quad,skin,cap,pole,normals},center){
  const charcoal=0x27343a,edge=0x3a494e,deck=0x303c41,shadow=0x10191f
  const side=[[0,-4.46],[.61,-4.33],[1.06,-3.98],[1.3,-3.36],[1.39,-2.46],
    [1.4,.44],[1.17,2.54],[.59,4.08],[0,4.87]]
  const plan=side.concat(side.slice(1,-1).reverse().map(([x,z])=>[-x,z]))
  const roof=z=>11.99-.027*Math.max(0,z+2)-.13*Math.max(0,z-2.5)
  const ring=(y,scale=1)=>plan.map(([x,z])=>[scale*x,typeof y==='number'?y:y(z),center+scale*z])
  const foot=ring(5.29).map(([x,y,z])=>[1.035*x,y,z]),lower=ring(6.9),seam=ring(6.99)
  const shoulder=ring(z=>roof(z)-.32),lip=ring(z=>roof(z)-.103,.991)
  const top=ring(z=>roof(z*.952),.952)
  // Share the lighting normal around the plan, but keep a hard break
  // under the lip. Use unit edge normals so long sides do not flatten the nose.
  const n=plan.length
  const faces=plan.map(([x,z],i)=>{
    const [u,v]=plan[(i+1)%n]
    return new Vector3(v-z,0,x-u).normalize()
  })
  const wall=faces.map((v,i)=>v.clone().add(faces[(i+n-1)%n]).normalize())
  const bevel=wall.map(v=>new Vector3(v.x,.55,v.z).normalize())
  function span(col,a,b,i,curve=wall){
    const j=(i+1)%n
    if(curve)normals(curve[i],curve[i],curve[j],curve[i],curve[j],curve[j])
    quad(col,a[i],b[i],b[j],a[j])
  }

  // Recess two panels into the forward face, blending back into the
  // shoulders at the outermost points. Stitch the sides to each return.
  function inset(y,depth){
    const points=ring(y)
    for(const i of [n-1,0,1])points[i][2]+=depth
    return points
  }
  const rows=[seam,ring(8.13),inset(8.23,.155),inset(9.03,.155),
    ring(9.13),ring(9.89),inset(10.19,.11),shoulder]
  const paint=[charcoal,edge,0x19262b,shadow,charcoal,shadow,charcoal]
  for(let i=0;i<n;i++){
    span(0x212c32,foot,lower,i)
    span(shadow,lower,seam,i)
    span(0x344147,shoulder,lip,i)
    span(edge,lip,top,i,bevel)
    if(i<2||i>=n-2){
      for(let k=0;k<paint.length;k++)
        span(paint[k],rows[k],rows[k+1],i,k===1||k===3?null:wall)
    }else if(i===2||i===n-3){
      const right=i===2,j=right?i:i+1,outer=right?i+1:i
      for(let k=1;k<rows.length;k++){
        const a=rows[right?k-1:k][j],b=rows[right?k:k-1][j]
        normals(wall[j],wall[j],wall[outer])
        tri(charcoal,a,b,seam[outer])
      }
      normals(wall[outer],wall[i],wall[i+1])
      tri(charcoal,seam[outer],shoulder[i],shoulder[i+1])
    }else span(charcoal,seam,shoulder,i)
  }

  // Two real openings in the crown. Keep the deck unbroken between them
  // for the sliding mast, whose travel and camera socket stay unchanged.
  function well(z,w,l){
    return [[-.77,-1],[.77,-1],[1,-.63],[1,.63],[.77,1],[-.77,1],[-1,.63],[-1,-.63]]
      .map(([x,d])=>[x*w,roof(z+l*d),center+z+l*d])
  }
  const wells=[well(-2.42,.81,.78),well(1.93,.77,.6)]
  const flatten=loop=>loop.map(([x,,z])=>new Vector2(x,z))
  const vertices=top.concat(...wells)
  for(const [a,b,c] of ShapeUtils.triangulateShape(flatten(top),wells.map(flatten)))
    tri(deck,vertices[a],vertices[c],vertices[b])
  for(const well of wells){
    const floor=well.map(([x,y,z])=>[x,y-.69,z])
    skin(0x152329,well,floor)
    cap(0x080f14,floor)
  }

  for(const sign of [-1,1]){
    function panel(col,x,y,z,w,h){
      const at=(u,v)=>[sign*x,y+v*h,center+z+sign*u*w]
      quad(col,at(-.5,0),at(-.5,1),at(.5,1),at(.5,0))
    }
    panel(shadow,1.407,7.65,-.25,1.23,.29)
    // Five small strokes suggest the name at patrol scale.
    for(let i=-2;i<=2;i++)panel(0x919993,1.411,7.733,-.25+i*.128,.087,.107)
    panel(0x182328,1.398,10.36,-1.82,.73,.27)
    panel(0x48545b,1.403,10.34,-1.82,.74,.06)
  }

  // Small rounded projection visible in the early class profile.
  const fairing=(z,r)=>Array.from({length:10},(_,i)=>{
    const t=Math.PI*i/5
    return [r*Math.cos(t),8.65+1.11*r*Math.sin(t),center+z]
  })
  const bulge=fairing(4.87,.41),end=fairing(5.08,.26)
  skin(0x202c33,bulge,fairing(4.05,.49))
  skin(0x27363e,end,bulge)
  cap(0x2e3c42,end.reverse())

  // Land the two fixed masts just behind the optical head.
  pole(0x4c5b60,[0,11.74,center+.54],[0,13.25,center+.54],.109,'base')
  pole(0x65757b,[0,11.74,center+1.04],[0,13.58,center+1.04],.082,'both')
  pole(0x273237,[0,11.79,center+.54],[0,12.21,center+.54],.19,'base')
  pole(0x283639,[0,13.5,center+1.04],[0,13.7,center+1.04],.12)

  // Raised rim and cover follow the fall of the after deck.
  const hatch=(r,h)=>Array.from({length:8},(_,i)=>{
    const t=Math.PI*i/4,z=3.17+r*Math.sin(t)
    return [r*Math.cos(t),roof(z)+h,center+z]
  })
  const rim=hatch(.46,.083),cover=hatch(.39,.067)
  skin(shadow,hatch(.46,-.18),rim)
  skin(edge,rim,cover)
  cap(0x232e32,cover)
}
