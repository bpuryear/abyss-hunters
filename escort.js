import * as T from 'three'

// Fictional North Line escort. Local metres, waterline at zero, bow along -Z.
// Bake all fittings into one vertex-coloured mesh to keep distant traffic cheap.
export function escort() {
  const grey=0x849398, pale=0xb2bebc, ledge=0x56686e, deck=0x394d53
  const glass=0x142e38, iron=0x202c30, white=0xe1dfcb, red=0xcc4226, amber=0xff9130
  const positions=[], colors=[], tint=new T.Color()
  function tri(color,a,b,c) {
    positions.push(...a,...b,...c)
    tint.setHex(color)
    for(let i=0;i<3;i++) colors.push(tint.r,tint.g,tint.b)
  }
  const quad=(color,a,b,c,d)=>{tri(color,a,b,c);tri(color,c,d,a)}
  function join(bottom,top,color) {
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length
      quad(color,bottom[i],top[i],top[j],bottom[j])
    }
  }
  function cap(ring,color) {
    for(let i=1;i<ring.length-1;i++) tri(color,ring[0],ring[i+1],ring[i])
  }
  function block(color,x,y,z,w,h,l,rake=0,flare=0,cut=0) {
    function ring(d) {
      const a=w/2+d*flare,b=l/2
      const outline=cut?[[a-cut,-b],[a,-b+cut],[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut],[-a+cut,-b]]
        :[[a,-b],[a,b],[-a,b],[-a,-b]]
      return outline.map(([u,v])=>[x+u,y+d*h,z+v+d*rake])
    }
    const base=ring(0),top=ring(1)
    join(base,top,color)
    cap(top,color)
    cap(base.reverse(),color)
  }
  const up=new T.Vector3(0,1,0)
  function spar(color,a,b,r=.055) {
    const q=new T.Quaternion().setFromUnitVectors(up,new T.Vector3().subVectors(
      new T.Vector3(...b),new T.Vector3(...a)).normalize())
    const ring=p=>Array.from({length:5},(_,i)=>{
      const t=i*2*Math.PI/5
      return new T.Vector3(r*Math.cos(t),0,r*Math.sin(t)).applyQuaternion(q).add(new T.Vector3(...p)).toArray()
    })
    join(ring(a),ring(b),color)
    cap(ring(b),color)
  }
  // Half breadth, station, rise of the forecastle. The stem sweeps forward.
  const stations=[[.06,-46,2],[1.8,-41,1.35],[4,-34,.65],[6,-24,.16],
    [6.85,-14,0],[7,5,0],[6.8,22,0],[6.25,39,0],[5.85,44,0]]
  const both=stations.concat(stations.slice().reverse().map(([x,z,y])=>[-x,z,y]))
  const section=(h,width,length,sheer)=>both.map(([x,z,y])=>[x*width,h+y*sheer,z*length])
  let ring=section(-4,.58,.82,0)
  cap(ring.slice().reverse(),red)
  for(const [y,w,l,k,color] of [
    [-1,.86,.92,0,red],[.62,.94,.95,0,iron],[4.9,1,.997,.92,grey],[5.18,1,1,1,pale]
  ]){
    const next=section(y,w,l,k)
    join(ring,next,color)
    ring=next
  }
  cap(ring,deck)
  function railing(a,b) {
    const lift=(v,h)=>[v[0],v[1]+h,v[2]]
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/3)
    for(let i=0;i<count;i++){
      const p=a.map((v,j)=>v+(b[j]-v)*i/count)
      spar(pale,p,lift(p,1),.048)
    }
    for(const h of [.52,1]) spar(pale,lift(a,h),lift(b,h),.035)
  }
  ring.forEach((v,i)=>railing(v,ring[(i+1)%ring.length]))
  // Recessed lower house, cantilevered wheelhouse and wraparound glazing.
  block(grey,0,5.16,2,10.9,3.48,41,0,-.36,1.8)
  block(ledge,0,8.64,2,10.8,.24,41.4,0,0,1.9)
  block(pale,0,8.88,-6,9.6,2.5,18,0,-.3,1.4)
  block(deck,0,11.38,-9,12.6,.3,12.8,0,0,1.6)
  block(grey,0,11.68,-10,10.6,1.07,9.8,0,0,1.4)
  block(glass,0,12.75,-10,10.6,1.45,9.8,-.36,.28,1.4)
  block(pale,0,14.2,-10.36,11.68,.33,10.26,0,0,1.6)
  for(let i=-3;i<=3;i++) spar(pale,[i*1.15,12.74,-14.95],[i*1.15,14.24,-15.31],.082)
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++)
      spar(pale,[5.36*side,12.74,-10+i*1.45],[5.64*side,14.24,-10.36+i*1.45],.08)
    for(let z=-15;z<=19;z+=2.6) block(glass,5.26*side,7.2,z,.19,.65,1.14)
    for(let z=-12;z<=0;z+=2.1) block(glass,4.62*side,10,z,.22,.74,1.38)
    railing([6.2*side,11.68,-13.7],[6.2*side,11.68,-4.3])
    // Broad diagonal service flash on each bow.
    for(const [offset,width,color] of [[0,3.6,white],[.5,1.9,red]]){
      const stripe=(v,d)=>[side*(6.155+.085*d+.09*v+.085*offset+(color===red ? .025 : 0)),
        .72+4.24*v,-17.5+d-4*v+offset]
      const points=[stripe(0,0),stripe(1,0),stripe(1,width),stripe(0,width)]
      quad(color,...(side>0?points:points.reverse()))
    }
    // Enclosed orange rescue launches and their cradles.
    for(const z of [6,12]) block(iron,side*4.2,8.86,z,2.6,.55,.35)
    block(red,side*4.2,9.36,9,2.25,.85,8,0,.13,.84)
    block(amber,side*4.2,10.21,9,2.42,.82,7.82,0,-.42,.94)
    block(glass,side*5.26,10.42,7.7,.16,.34,2.14)
    for(const z of [-27,26,40]) block(iron,side*4.9,5.26,z,.7,.62,1.3)
  }
  // Raked stack with a double collar and deep shadow at its lip.
  block(grey,0,8.88,6,5.2,5.5,7,1.8,-.66,1.1)
  block(white,0,14.38,7.8,3.88,.76,7,.25,0,1)
  block(red,0,15.14,8.05,3.88,.84,7,.28,0,1)
  block(iron,0,15.98,8.33,3.88,1.05,7,.35,0,1)
  block(ledge,0,8.88,17.5,7.4,1.73,7.6,0,-.24,.72)
  for(let i=0;i<6;i++) block(iron,0,10.62,15.3+i*.85,5,.06,.46)
  block(ledge,0,5.18,32,6.4,.14,11)
  for(let i=0;i<5;i++) block(pale,0,5.33,28+i*2,.2,.04,1.1)
  block(ledge,0,5.6,-29,5,.54,5,0,0,.68)
  // Tapered tripod, signal halyards and swallowtail pennant.
  for(const x of [-2.35,2.35]){
    spar(grey,[x,14.52,-9],[0,22,-6.8],.18)
    spar(iron,[x,14.54,-10],[x*1.4,20,-7.4],.026)
  }
  spar(pale,[0,11.68,-4],[0,22,-6.8],.26)
  spar(ledge,[-3.5,20,-7.4],[3.5,20,-7.4],.13)
  spar(iron,[0,21,-6.8],[0,25,-6.8],.11)
  const a=[0,24.8,-6.8], b=[0,23,-6.8], c=[.67,23.9,-4.1]
  for(const points of [[a,b,c,white],[a,c,[1.1,24.3,-2.5],red],[b,[1,22.7,-2.5],c,red]]){
    const [u,v,w,color]=points
    tri(color,u,v,w);tri(color,w,v,u)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const group=new T.Group()
  group.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.64})))
  return group
}
