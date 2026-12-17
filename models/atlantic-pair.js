import * as T from 'three'
import {victorScrew} from './victor-screw.js'
import {oberonShaft,oberonScrew} from './oberon-screw.js'
import {oberonBow} from './oberon-bow.js'

// C04 and P9 are scheduled contacts. Use the existing length and beam.
export function fitPair(tools,unit,stations){
  const {quad,tri,block,closeOnly=draw=>draw()}=tools
  const {length:L,beam:B}=unit,y=B/2
  const victor=unit.name==='Victor III'
  if(!victor){
    oberonBow(tools,unit)
    oberonShaft(tools)
  }
  const [[fore],[aft]]=stations.filter(([,radius])=>radius===1)
  // Follow the facets of the full-width plating. Never bridge a knuckle
  // with a flat decal or let the ends float over the narrowing bow.
  for(const sign of [-1,1]){
    const point=(t,z,lift)=>{
      const i=Math.floor(t),u=t-i,r=y+lift
      const a=i*Math.PI/16,b=(i+1)*Math.PI/16
      return [sign*r*((1-u)*Math.cos(a)+u*Math.cos(b)),
        r*((1-u)*Math.sin(a)+u*Math.sin(b)),z*L]
    }
    function band(col,a,b,start,end,lift=.03){
      const corners=[point(a,start,lift),point(b,start,lift),point(b,end,lift),point(a,end,lift)]
      quad(col,...(sign>0?corners:corners.reverse()))
    }
    band(0x10191d,-1,-.87,fore,aft)
    band(0x45505a,-.87,-.81,fore,aft)
    closeOnly(()=>{
      for(const z of [fore+.017,aft-.025])for(let i=0;i<9;i++){
        const t=.15+i*.265
        band(0xabae9f,t,t+.097,z,z+(i%2?.0034:.0063))
      }
      if(!victor){
        // Six drains below the forward plane. Interpolate the plating
        // at each centre so they follow the narrowing pressure hull.
        for(let i=0;i<6;i++){
          const z=-.383+.011*i
          const j=stations.findIndex(([s])=>s>z)
          const [a,ra]=stations[j-1],[b,rb]=stations[j]
          const r=ra+(rb-ra)*(z-a)/(b-a)
          const at=(t,d)=>point(.94+t,z+d/L,y*(r-1)+.038)
          const rim=Array.from({length:8},(_,k)=>{
            const angle=k*Math.PI/4
            return at(.175*Math.cos(angle),.139*Math.sin(angle))
          })
          if(sign<0)rim.reverse()
          for(let k=1;k<7;k++)tri(0x080e10,rim[0],rim[k],rim[k+1])
        }
        return
      }
      // Grouped free-flood slots seen on K-324 in 1983. The pale
      // lower lip keeps the openings readable against dark plating.
      const slot=(z,a,h,w)=>{
        band(0x44515a,a,a+.048,z,z+w)
        band(0x050b0e,a+.048,a+h,z,z+w)
      }
      let z=-.302
      for(const n of [8,2,4,2,3,3]){
        for(let i=0;i<n;i++,z+=.0108)slot(z,4.025,.97,.0042)
        z+=.014
      }
      for(let i=0;i<8;i++)slot(.033+.0089*i+.006*Math.floor(i/2),3.1,.87,.004)
      for(let i=0;i<6;i++)slot(.13+i*.009,3.59,.29,.0052)
    })
  }
  if(!victor)return
  // Quartered rescue buoy covers and the surrounding hatch rings.
  closeOnly(()=>{
    for(const z of [-.325*L,.153*L]){
      const top=y+(z<0?.165:.23)
      const at=(r,i,h)=>[r*Math.cos(i*Math.PI/8),top+h,z+r*Math.sin(i*Math.PI/8)]
      for(let i=0;i<16;i++){
        const j=i+1
        quad(0x39464c,at(.78,i,-.08),at(.78,i,.043),at(.78,j,.043),at(.78,j,-.08))
        quad(0x87908b,at(.78,i,.043),at(.61,i,.043),at(.61,j,.043),at(.78,j,.043))
        tri(i%8<4?0x963b32:0xbcb8a2,at(0,0,.067),at(.61,j,.043),at(.61,i,.043))
      }
    }
    for(const x of [-1,1])block(0x3c484e,x,y+.225,.084*L,.064,.055,.146*L)
  })
}

export function installScrews(root,unit){
  const hull=root.children[0],single=unit.name==='Victor III'
  const rotors=[]
  if(!single)root.userData.surfaceDraft=1.15
  function add(name,geometry,x,y,z){
    const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.47})
    material.defines={ABYSS_ATLANTIC:1}
    const screw=new T.Mesh(geometry,material)
    screw.name=name
    screw.position.set(x,y,z)
    hull.add(screw)
    rotors.push(screw)
  }
  if(single)add('Screw',victorScrew(),0,0,51.72)
  else for(const s of [-1,1])add(s<0?'Port':'Starboard',oberonScrew(s),s*2.35,-1.35,42.1)
  // Seed on selection or rewind. Only advance the elapsed interval so a
  // hit can slow or stop Petrel without rotating past turns backwards.
  let previous=0,turns=0
  root.userData.spinScrew=(time,speed,loss,ppm)=>{
    const power=loss===2?0:loss===1?.45:1
    const rate=Math.max(-1,Math.min(1,speed/18))
    if(time<previous){
      previous=0
      turns=0
    }
    turns=(turns+(time-previous)*rate*power)%1
    previous=time
    const angle=turns*2*Math.PI
    const diameter=single?6.52:2.582
    for(const [i,rotor] of rotors.entries()){
      rotor.rotation.z=i?-angle:angle
      if(ppm*diameter<3.5)rotor.visible=false
      else if(ppm*diameter>4.5)rotor.visible=true
    }
  }
  hull.geometry.addEventListener('dispose',()=>{
    for(const rotor of rotors){
      rotor.geometry.dispose()
      rotor.material.dispose()
    }
  })
}
