// Fictional fleet helicopter. Metres, forward -Z, origin on deck under the mast.
import * as T from 'three'
import {kiteRotors} from './kite-rotors.js'

function fuselage(){
  const paint=0xb2bfbe,light=0xd3d9d4,belly=0x718691,shadow=0x455860,ivory=0xe3e3d5
  const glass=0x142933,sky=0x294857,black=0x12191e,steel=0x849595,red=0xb62927,gold=0xdfab40
  const pos=[],colors=[],ink=new T.Color(),details=[],skins=[]
  function tri(c,a,b,d){
    pos.push(...a,...b,...d)
    ink.setHex(c)
    for(const [,y,z] of [a,b,d]){
      // Sky tint on the curved glazing, grime under the exhaust and overhang.
      const glazing=c===glass||c===sky
      const stain=Math.exp(-((z-.34)**2*1.2+(y-3.52)**2*11))
      const shade=glazing?.56+.94*Math.max(0,y-1.92):1-.08*(y<1.76)-.39*stain
      colors.push(ink.r*shade,ink.g*shade,ink.b*shade)
    }
  }
  function loft(rings,color,front,back){
    const smooth=rings[0].length===14
    const shared=new Map()
    function corner(v){
      if(!shared.has(v))shared.set(v,[])
      return shared.get(v)
    }
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i]
      a.forEach((p,j)=>{
        const k=(j+1)%a.length,c=typeof color==='function'?color(i,j):color
        if(smooth){
          const v=pos.length/3
          ;[p,b[j],b[k],p,b[k],a[k]].forEach((point,n)=>corner(point).push(v+n))
        }
        tri(c,p,b[j],b[k])
        tri(c,p,b[k],a[k])
      })
    }
    if(smooth)skins.push(...shared.values())
    const a=rings[0],b=rings.at(-1)
    for(let j=2;j<a.length;j++){
      tri(front,a[0],a[j-1],a[j])
      tri(back,b[0],b[j],b[j-1])
    }
  }
  function tube(c,a,b,r,n=6,end=r,cap=c){
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),
      new T.Vector3(...b).sub(new T.Vector3(...a)).normalize())
    function ring(center,radius){
      return Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n
        return new T.Vector3(radius*Math.sin(t),radius*Math.cos(t),0)
          .applyQuaternion(q).add(new T.Vector3(...center)).toArray()
      })
    }
    loft([ring(a,r),ring(b,end)],c,c,cap)
  }
  const half=[[0,1],[.56,.97],[.87,.8],[1,.54],[1,-.12],[.96,-.62],[.74,-.9],[0,-1]]
  const section=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
  const rings=(x,stations)=>stations.map(([z,h,w,r])=>section.map(([a,b])=>[x+a*w,h+b*r,z]))
  const body=rings(0,[
    [-4.16,1.79,.24,.23],[-4.05,1.85,.72,.58],[-3.8,1.96,1,.94],
    [-3.22,2.04,1.22,1.22],[-2.64,2.02,1.32,1.26],[-1.86,2,1.37,1.28],
    [1.86,2,1.37,1.28],[2.68,2.03,1.21,1.21],[3.6,2.32,.75,.77],
    [4.6,2.47,.47,.48],[6.99,2.61,.29,.31],[7.32,2.64,.17,.21]
  ])
  loft(body,(i,j)=>{
    const k=Math.min(j,13-j)
    if(i>=2&&i<=5&&k<4&&(k>0||i<4))return k<2?sky:glass
    return k<2?light:k<5?paint:belly
  },paint,belly)
  loft(rings(0,[[-4,.97,.24,.19],[-3.93,.94,.53,.37],[-3.79,.94,.74,.49],[-3.48,.94,.86,.58],
    [-2.72,.95,.79,.56],[-2.46,1,.52,.39]]),ivory,ivory,belly)
  // Raised transmission spine, fixed mast and lifting surfaces.
  loft(rings(0,[[-2.43,3.27,.65,.35],[-1.63,3.39,.84,.56],[.48,3.45,.88,.66],
    [2.18,3.3,.72,.52],[3.63,3.02,.32,.18]]),light,paint,belly)
  tube(steel,[0,3.91,0],[0,4.17,0],.55,10,.34)
  tube(shadow,[0,4.12,0],[0,5.82,0],.085,8)
  const wing=[[-.53,.03],[-.42,.105],[.24,.065],[.66,0],[.23,-.06],[-.45,-.085]]
  loft([-1.92,1.92].map(x=>wing.map(([z,h])=>[x,2.57+h,6.12-z])),paint,paint,paint)
  for(const s of [-1,1]){
    const p=(x,y,z)=>[s*x,y,z]
    const fin=[[-1,3.45],[-.86,3.78],[-.52,3.91],[.89,3.77],[1.06,3.57],
      [1.14,1.98],[.93,1.71],[-.53,1.27],[-.91,1.39],[-1.06,1.83]]
    loft([s*1.86-.09,s*1.86+.09].map(x=>fin.map(([z,h])=>[x,2.6+(h-2.6)*.9,6.42-z*.89])),
      (i,j)=>j===2?light:j===5?belly:steel,paint,paint)
    function star(x,r,c){
      function tip(i){
        const a=s*i*Math.PI/5,k=i%2?r*.411:r
        return p(x,2.67+k*Math.cos(a),6.26+k*Math.sin(a))
      }
      for(let i=0;i<10;i++)tri(c,p(x,2.67,6.26),tip(i),tip(i+1))
    }
    star(1.956,.54,ivory)
    star(1.962,.454,red)
    // Paired nacelles. Dark annular intakes below a narrow metal lip.
    loft(rings(s*.73,[[-2.57,3.49,.49,.48],[-2.27,3.47,.62,.59],
      [-.36,3.42,.65,.62],[1.29,3.4,.56,.51],[2.63,3.22,.27,.26]]),
      (i,j)=>Math.min(j,13-j)<2?light:paint,shadow,belly)
    tube(steel,p(.73,3.49,-2.55),p(.73,3.49,-2.585),.5,16,.472,black)
    tube(shadow,p(1.13,3.55,-.61),p(1.56,3.53,-.25),.398,10,.36,black)
    loft(rings(s*1.34,[[-1.86,1.25,.14,.31],[-1.71,1.25,.3,.43],
      [-.22,1.25,.31,.42],[-.05,1.25,.18,.27]]),paint,light,belly)
    // Four wheels, independent angled brace and shock legs.
    for(const rear of [true,false]){
      const [x,r,z]=rear?[2.04,.345,.81]:[.94,.24,-2.37]
      tube(black,p(x-.118,r,z),p(x+.118,r,z),r,12)
      tube(light,p(rear?1.29:.84,rear?2.57:1.36,z),p(x,r,z),.069,6,.049)
      tube(belly,p(rear?1.18:.73,1.12,z+.59),p(x,r+.17,z),.048,5)
      details.push(()=>{
        tube(steel,p(x-.13,r,z),p(x+.13,r,z),r*.56,10)
        tube(shadow,p(x+.13,r,z),p(x+.15,r,z),r*.33,8,r*.31,paint)
        tube(steel,p(x,r,z),p(x-(rear?.132:.04),r+.39,z),.071)
        if(rear)tube(light,p(1.32,1.44,.04),p(1.81,1.05,z),.042)
      })
    }
    // Bow glazing, centre post and cockpit framing follow the skin.
    const at=(i,k)=>body[i][s===1?k:(14-k)%14]
    for(let i=2;i<=5;i++)tube(paint,at(i-1,4),at(i,4),.034,4)
    if(s===1)for(let i=2;i<=3;i++)tube(light,at(i-1,0),at(i,0),.068,6)
    for(let k=1;k<4;k++)tube(light,at(3,k),at(3,k+1),.036,4)
    details.push(()=>{
      // Rolled intake lip and recessed centre boss.
      const lip=[[.488,-2.58],[.472,-2.66],[.425,-2.7],[.389,-2.67],[.38,-2.59]]
      for(let i=0;i<16;i++){
        const rim=(j,k)=>{
          const [r,z]=lip[k],a=j*Math.PI/8
          return [s*.73+Math.sin(a)*r,3.49+Math.cos(a)*r,z]
        }
        for(let k=0;k<4;k++){
          const c=[steel,light,shadow,black][k]
          tri(c,rim(i,k),rim(i+1,k),rim(i+1,k+1))
          tri(c,rim(i,k),rim(i+1,k+1),rim(i,k+1))
        }
      }
      tube(steel,p(.73,3.49,-2.58),p(.73,3.49,-2.675),.092,10,.036)
      tube(shadow,p(.11,1.94,-4.11),p(.61,2.83,-3.84),.019,4)
      tube(black,p(.6,2.52,-4.01),p(.6,2.97,-3.72),.027,4)
      const line=(x,y,z,h,v,c=steel,r=.021)=>tube(c,p(x,y,z),p(x,h,v),r,4)
      line(1.958,1.71,6.82,3.7,6.81,belly)
      line(1.963,3.65,6.7,3.65,6.99,red,.04)
      for(let i=0;i<3;i++)line(1.38,3.17,-.98-.092*i,3.73,-.98-.092*i,shadow,.031)
      for(const z of [-1.8,-.36])line(1.378,1.82,z,2.69,z)
      for(const h of [1.84,2.68])line(1.38,h,-1.8,h,-.36)
      line(1.39,2.09,-.69,2.09,-.48,shadow,.034)
      // Flush paint and shallow rounded window reveals on each flank.
      function panel(x,y,z,w,h,c,r=0){
        const frame=r?[[0,r],[r,0],[w-r,0],[w,r],[w,h-r],[w-r,h],[r,h],[0,h-r]]
          :[[0,0],[w,0],[w,h],[0,h]]
        const vertices=frame.map(([u,v])=>p(x,y+v-h/2,z-s*(u-w/2)))
        for(let j=2;j<vertices.length;j++)tri(c,vertices[0],vertices[j-1],vertices[j])
      }
      for(const [z,w,h] of s===1?[[-1.28,.6,.48],[-.01,.43,.41],[1.42,.23,.29]]
        :[[-1.11,.55,.49],[.29,.38,.41]]){
        panel(1.387,2.34,z,w+.064,h+.064,belly,.066)
        panel(1.394,2.34,z,w,h,glass,.053)
        panel(1.398,2.34+h*.34,z,w-.053,.066,sky)
      }
      panel(1.385,2.11,.68,.14,.32,paint)
      panel(1.39,2.17,.68,.14,.055,red)
      for(let k=0;k<3;k++)panel(1.39,2.08-.041*k,.68,.104,.019,shadow)
      for(const z of [.92,1.84])line(1.374,1.87,z,2.66,z,steel,.009)
      for(let k=0;k<19;k++)panel(1.384,1.884,.04+.095*k,.017,.017,belly)
      line(1.379,2.66,-1.82,2.66,1.88,belly,.012)
      for(const z of [-1.57,-.36])line(1.648,.95,z,1.55,z,steel,.025)
      for(const z of [1.19,1.33,1.47,1.61,1.75])line(1.323,1.43,z,1.59,z,shadow)
      tube(belly,p(.93,3.57,1.12),p(1.33,3.56,1.12),.183,9,.17,black)
      tube(paint,p(1.34,1.93,-1.84),p(1.48,1.62,-2.02),.027)
      tube(paint,p(1.48,1.62,-2.02),p(1.48,1.62,-2.46),.027)
      tube(paint,p(1.48,1.62,-2.46),p(1.23,1.87,-2.62),.027)
      // Bort 36, mirrored placement with upright strokes on either side.
      for(const [a,digit] of [[-.19,'ardg'],[.19,'acdlg']]){
        const z=u=>-1.72-s*(a+u)
        const seg={a:[-.1,.2,.1,.2],r:[.1,.2,.1,-.2],c:[.1,0,.1,-.2],
          d:[-.1,-.2,.1,-.2],l:[-.1,.2,-.1,-.2],g:[-.1,0,.1,0]}
        for(const [i,k] of Array.from(digit).entries()){
          const [u,v,w,h]=seg[k]
          panel(1.387+i*.0008,3.44+(v+h)/2,z((u+w)/2),Math.abs(w-u)+.052,Math.abs(h-v)+.052,shadow)
        }
      }
      tube(steel,p(.61,3.82,.99),p(.66,4.19,1.22),.037,5,.019)
      tube(gold,p(.91,1.31,-2.96),p(1.04,1.32,-3.78),.024,5,.018)
    })
  }
  const distant=pos.length/3
  for(const add of details)add()
  tube(steel,[0,2.86,4.35],[0,3.57,4.53],.05,5,.023)
  tube(red,[0,2.9,3.87],[0,3.21,3.87],.083,8)
  tube(belly,[0,.74,1.55],[0,.6,1.55],.37,12,.32,black)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  // Weld the lighting only on rolled skins. Keep cap edges and paint breaks.
  const normals=g.attributes.normal,n=new T.Vector3(),tmp=new T.Vector3()
  for(const group of skins){
    n.setScalar(0)
    for(const i of group)n.add(tmp.fromBufferAttribute(normals,i))
    n.normalize()
    for(const i of group)normals.setXYZ(i,n.x,n.y,n.z)
  }
  return {airframe:new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.15})),distant}
}

export function navalKite(){
  const root=new T.Group()
  const {airframe,distant}=fuselage()
  const {upper,lower,blur,pose}=kiteRotors()
  root.add(airframe,upper,lower,blur)
  // Integrated phase time at four revolutions per second. Speed sets exposure only.
  function sample(seconds,rpmFraction=1,near=true){
    airframe.geometry.setDrawRange(0,near?Infinity:distant)
    pose(seconds*8*Math.PI,rpmFraction,near)
  }
  root.userData={airframe,upper,lower,sample}
  sample(0,0)
  return root
}
