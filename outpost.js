import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Model coordinates are metres about the waterline. Group static geometry by
// paint so that hundreds of small fittings don't become individual draws.
export function outpost(){
  const root=new T.Group(),batches=new Map()
  const chalk=0xe8dec5,red=0xa63322,slate=0x344049,iron=0x222825,
    timber=0x805943,gold=0xffcf76,lamp=0xffefb9,brick=0xc05a39
  let seed=731
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  function part(color,g,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    if(!batches.has(color))batches.set(color,[])
    batches.get(color).push(g.index?g.toNonIndexed():g)
  }
  const box=(c,w,h,d,...p)=>part(c,new T.BoxGeometry(w,h,d),...p)
  const shaft=(c,r,b,h,...p)=>part(c,new T.CylinderGeometry(r,b,h,16),...p)
  // Basalt shelves, lichen, and an irregular shingle margin.
  const rock=[0x474842,0x67665b,0x535853,0x5f5b52]
  shaft(rock[0],33,41,18,0,-2,0)
  shaft(0x757447,31.5,34,1,0,7.25,0)
  for(let ring=0;ring<3;ring++)for(let i=0;i<74;i++){
    const phi=i*2.4+ring,r=30+ring*6+rand()*4
    if(r*Math.sin(phi)>25&&Math.abs(r*Math.cos(phi)-7)<5)continue
    const h=3+rand()*4
    const g=new T.DodecahedronGeometry(1).scale(4+rand()*4,h,3+rand()*4)
    part(rock[i%4],g,r*Math.cos(phi),5-ring*3.4-h*.59,r*Math.sin(phi),
      rand()*.4,phi+.4,rand()*.6)
  }
  for(let i=0;i<110;i++){
    const a=rand()*Math.PI*2,r=27+rand()*6
    part(i%3?0x787445:0x555638,new T.IcosahedronGeometry(1).scale(1+rand()*2,.7,2),
      r*Math.cos(a),7.42,r*Math.sin(a),0,a)
  }
  // Keeper's tower and wraparound lantern gallery.
  const lx=-17,lz=9
  for(const [base,height,bottom,top,color] of [
    [7,2,4.2,3.8,slate],[9,6,3.4,2.9,chalk],[15,4,2.9,2.56,red],
    [19,5,2.56,2.15,chalk],[24,.8,2.15,3.1,iron],[24.8,.28,3.16,3.16,chalk],
    [25,1.2,1.9,1.9,red],[26.2,2.5,1.73,1.73,lamp],[28.7,.4,2,2,iron],
    [29,1.36,2,.28,red],[30.3,1.3,.1,.08,iron]
  ])shaft(color,top,bottom,height,lx,base+height/2,lz)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    shaft(iron,.052,.052,1.25,lx+3*Math.sin(a),25.63,lz+3*Math.cos(a))
    if(i%2===0)shaft(iron,.1,.1,2.6,lx+1.76*Math.sin(a),27.46,lz+1.76*Math.cos(a))
  }
  for(const y of [25.65,26.25])
    part(iron,new T.TorusGeometry(3,.065,5,24),lx,y,lz,Math.PI/2)
  for(let i=0;i<4;i++){
    const a=i*1.57,r=3.16-i*.29
    box(iron,.72,1.48,.3,lx+r*Math.sin(a),11.6+i*3.3,lz+r*Math.cos(a),0,a)
  }

  function cottage(x,z,w,d,c){
    box(slate,w+.5,1.2,d+.5,x,8,z)
    box(c,w,5,d,x,10.9,z)
    for(const sign of [-1,1]){
      box(slate,w+.92,.38,d*.61,x,14.3,z+sign*d*.25,sign*.52)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*w*.18
        box(chalk,1.53,1.99,.18,u,11.31,z+sign*d/2)
        box(j%3?iron:gold,1.21,1.68,.2,u,11.31,z+sign*d/2)
        box(chalk,.08,1.69,.21,u,11.31,z+sign*d/2)
      }
      box(iron,.18,3,2.1,x+sign*w/2,10,z)
    }
    part(c,new T.CylinderGeometry(d*.31,d*.31,w,3).scale(1,1,1.82),x,13.02,z,0,0,Math.PI/2)
    box(brick,.96,3,1,x+w*.28,15.1,z+.8)
  }
  cottage(7,10,18,8,red)
  cottage(-8,-8,14,7,chalk)
  cottage(11,-7,12,7,brick)
  // Slender striped masts behind the cottages.
  for(const [x,z,h] of [[-18,-13,14],[1,-20,24],[19,-13,17]]){
    for(let j=0;j<5;j++)shaft(j%2?chalk:red,.21,.29,h/5,x,7.6+h*(j+.5)/5,z)
    for(let j=1;j<4;j++)box(iron,4.3,.14,.22,x,7.6+h*j*.23,z)
    shaft(gold,.24,.24,.42,x,7.7+h,z)
    for(const sign of [-1,1]){
      const y=h*.76
      shaft(iron,.038,.038,Math.hypot(y,5),x+sign*2.5,7.7+y/2,z,0,0,sign*Math.atan2(5,y))
    }
  }
  // A stair down to a timber landing with tyre fenders and mooring posts.
  for(let i=0;i<21;i++)box(timber,5,.38,.84,7,8.47-i*.225,29+i*.72)
  box(timber,27,.7,5.5,7,3.46,45)
  for(let i=-5;i<=19;i+=3){
    for(const z of [42.8,47.3]){
      shaft(iron,.27,.32,9,i,.3,z)
      shaft(chalk,.3,.3,.2,i,4.8,z)
    }
    part(iron,new T.TorusGeometry(.79,.24,8,16),i,2.74,47.92)
  }
  const paints=[]
  for(const [color,parts] of batches){
    const material=new T.MeshStandardMaterial({color,roughness:.86})
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    root.add(mesh)
    if([lamp,gold,brick,red,chalk,timber].includes(color))paints.push([material,color])
  }
  // Soft soot plumes, driven by the visual clock, shared across both stacks.
  const data=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
    data.set([255,255,255,255*Math.max(0,1-r*r)**2*(.82+rand()*.18)],i*4)
  }
  const map=new T.DataTexture(data,64,64)
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const smoke=new T.Group()
  root.add(smoke)
  for(let i=0;i<34;i++)smoke.add(new T.Sprite(new T.SpriteMaterial({
    map,color:i%3?0x242324:0x414040,transparent:true,depthWrite:false,rotation:i*2.4
  })))
  root.userData.update=(t,disabled)=>{
    smoke.visible=!!disabled
    for(const [material,color] of paints){
      material.color.setHex(color).multiplyScalar(disabled?.16:1)
      if(color===gold||color===lamp){
        material.emissive.setHex(color)
        material.emissiveIntensity=disabled?0:color===gold?.72:.5+2*Math.max(0,Math.cos(t*2))**14
      }
    }
    if(!disabled)return
    smoke.children.forEach((p,i)=>{
      const f=(i/34+t*.088)%1
      p.position.set((i%2?12:-4)-f*f*23+f*2*Math.sin(i+t),14+f*28,
        (i%2?10:-8)+f*4*Math.sin(i*1.24))
      p.scale.setScalar(4+f*20)
      p.material.opacity=.81*(1-f)
    })
  }
  root.userData.update(0,false)
  return root
}
