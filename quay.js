import * as T from 'three'

// Eastern wharf, in the same local metres as the keeper's island.
// The paint, cargo and construction evoke a period rather than a named port.
export function quay(year){
  const group=new T.Group()
  const steam=year===1917,modern=year>=1970,tropical=year===1944
  const tar=0x302e29,cream=0xe2d6b9,oxide=0x9a4028,oak=0x986640,slate=0x434c50
  const boards=[0x986e49,0x865b3d,0x876448,0x795336,0x967656]
  const paint=steam?oak:modern?0x4a757a:tropical?0xc19e69:oxide
  const positions=[],colors=[],color=new T.Color()
  const cube=new T.BoxGeometry().toNonIndexed(),post=new T.CylinderGeometry(.5,.5,1,8).toNonIndexed()
  const v=new T.Vector3(),m=new T.Matrix4()
  function part(col,x,y,z,w,h,d,rx=0,rz=0,g=cube){
    color.setHex(col)
    m.makeRotationFromEuler(new T.Euler(rx,0,rz)).scale(v.set(w,h,d)).setPosition(x,y,z)
    const a=g.attributes.position
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m)
      positions.push(v.x,v.y,v.z)
      colors.push(color.r,color.g,color.b)
    }
  }
  function shaft(c,x,y,z,d,h){part(c,x,y,z,d,h,d,0,0,post)}
  const span=modern?24:steam?16:20
  for(let j=-span;j<=span;j+=4){
    for(const x of [39,44,49]){
      shaft(tar,x,-.65,j,.57,10)
      shaft(cream,x,4.43,j,.6,.21)
    }
    part(tar,44,3.06,j,11,.68,.5)
    if(j<span){
      part(oak,49.28,1.68,j+2,.22,.32,4.85,.64)
      part(steam?tar:slate,49.52,3.04,j+2,.5,3.3,.78)
    }
  }
  for(let j=0;j<4*span;j++)part(modern?0x828584:boards[(j*7)%5],44,3.65,-span+.25+j*.5,11.4,.5,.494)
  part(tar,49.72,3.46,0,.14,.43,2*span)
  for(let j=0;j<20;j++){
    part(boards[j%5],27+.62*j,7.95-j*.217,0,.68,.33,4)
    if(j%4===0)for(const s of [-1,1])shaft(tar,27+.62*j,7.8-j*.217,s*1.94,.15,2.8)
  }
  for(const s of [-1,1])part(oak,33,7.1,1.94*s,13.3,.14,.14,0,-.337)
  // Pitched shed, clerestory, broad sliding doors and white trim.
  const z=steam?7:tropical?10:9
  part(paint,43,6.33,z,6.8,4.86,10)
  for(const s of [-1,1]){
    part(modern?0x843e29:slate,43+s*1.89,9.48,z,4.26,.28,11,0,-s*.39)
    part(cream,43+s*3.43,8.54,z,.16,.23,10.2)
    part(cream,46.44,6.3,z+s*4.91,.2,4.8,.23)
    for(let j=-4;j<=4;j++){
      part(cream,43+j*.7,7.75,z+s*5,.61,1.01,.1)
      part(tar,43+j*.7,7.75,z+s*5,.48,.8,.14)
    }
    for(let i=0;i<12;i++)part(paint,43,8.79+.132*i,z+s*4.95,6.8-.57*i,.14,.1)
  }
  part(tar,46.45,5.77,z,.15,3.74,4.5)
  for(const s of [-1,1]){
    part(cream,46.53,5.78,z+s*2.33,.18,3.78,.17)
    part(oak,46.61,5.77,z+s*1.7,.16,3.68,1.11)
    part(cream,46.72,5.77,z+s*1.7,.08,.1,3.64,s*1.29)
  }
  part(cream,46.47,7.7,z,.24,.2,5.1)
  for(let i=0;i<3;i++)for(let j=0;j<=2-i;j++){
    const x=41+i*2.56,y=5.13+j*2.47
    if(modern){
      const col=[oxide,0x315863,0x967b3a][(i+j)%3]
      part(col,x,y,-8,2.5,2.44,6)
      for(let k=-6;k<=6;k++)part(col,x+1.27,y,-8+k*.44,.12,2.36,.13)
      for(const s of [-1,1])part(cream,x+s*.53,y,-11.04,.062,2.21,.07)
    }else{
      const h=4.9+2*j
      part(boards[i+j],x,h,-7,2.4,1.99,3.5)
      for(const s of [-1,1]){
        part(cream,x+1.21,h,-7+s*1.52,.066,1.94,.16)
        part(oak,x,h,-8.77,.17,2.9,.09,0,s*.86)
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=42+i%4,z=-span+1.7+Math.floor(i/4)
    shaft(steam?oak:tropical?0x8e8b62:oxide,x,4.59,z,.91,1.38)
    for(const y of [4.18,5])shaft(tar,x,y,z,.96,.1)
  }
  const bulbs=[]
  for(const z of [-span+1,1,span-1]){
    const x=48,h=modern?11:9.8
    shaft(tar,x,(h+3.9)/2,z,.17,h-3.9)
    part(tar,x-.65,h,z,1.5,.17,.18)
    part(slate,x-1.3,h-.17,z,.92,.22,.74)
    bulbs.push(x-1.3,h-.43,z)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const paintMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
  group.add(new T.Mesh(geo,paintMat))
  const glow=new T.MeshBasicMaterial({color:0xffcf73})
  const lamps=new T.InstancedMesh(new T.SphereGeometry(.32,8,6),glow,3)
  for(let i=0;i<3;i++)lamps.setMatrixAt(i,m.makeTranslation(...bulbs.slice(i*3,i*3+3)))
  group.add(lamps)
  group.userData.update=(t,disabled)=>{
    glow.color.setHex(disabled?tar:0xffcf73)
    paintMat.color.setScalar(disabled?.35:1)
  }
  cube.dispose()
  post.dispose()
  return group
}
