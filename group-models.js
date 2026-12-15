import * as T from 'three'
import {deckShade,merchantPaint} from './merchant-paint.js'

// Keep the persistent callback independent of the model builder's scratch arrays.
function riggingDetail(geometry,solidCount,diameter){
  return pixelsPerMetre=>geometry.setDrawRange(0,pixelsPerMetre*diameter<.25?solidCount:Infinity)
}

// Civil traffic, metres from the waterline. One vertex-coloured draw per boat.
export function groupModel(kind){
  const tug=kind==='tug',bergen=kind==='bergen'
  if(!tug&&!bergen&&kind!=='liner')throw Error('Unknown civilian vessel')
  const root=new T.Group(),pos=[],colors=[],normals=[]
  const scale=tug?21:74,beam=tug?5.5:11,deck=tug?2.55:7,draft=tug?3.8:8
  const indices=[],coating=[],shade=deckShade(beam,scale)
  const dark=0x18262b,rubber=0x182023,cream=0xede5cf,steel=0x55656a,
    pane=0x163442,rust=0x8a3628,navy=bergen?0x16695e:0x183d54,red=0xb63f29,ochre=0xe4ad50
  const v=(...args)=>new T.Vector3(...args),tint=new T.Color()
  let lastColor
  function point(p,n,c,type=c===pane?1:c===rubber?2:3){
    coating.push(type)
    pos.push(p.x,p.y,p.z)
    normals.push(n.x,n.y,n.z)
    if(c!==lastColor){tint.setHex(c);lastColor=c}
    colors.push(tint.r,tint.g,tint.b)
  }
  function face(a,b,c,d,color,shell=false){
    const n=v().subVectors(b,a).cross(v().subVectors(c,a)).normalize()
    // Tapered ends converge at the centreline. Emit only non-empty faces.
    const type=color===pane?1:color===rubber?2:shell?0:3
    const start=coating.length
    for(const p of [a,b,c,d])point(p,n,color,type)
    if(!a.equals(b))indices.push(start,start+1,start+2)
    if(!a.equals(d)&&!c.equals(d))indices.push(start,start+2,start+3)
  }
  // Keep each primitive's own indices and sharp edges. Reuse the same box
  // corners for every cabin, pane, cargo panel and small deck fitting.
  const cube=new T.BoxGeometry(),scratch=v(),normal=v(),size=v()
  function part(g,c,x,y,z,q){
    if(q)g.applyQuaternion(q)
    const {position:p,normal:n}=g.attributes,start=coating.length
    for(const i of g.index.array)indices.push(start+i)
    for(let i=0;i<p.count;i++){
      scratch.fromBufferAttribute(p,i)
      if(g===cube){
        scratch.multiply(size)
        scratch.set(Math.fround(scratch.x),Math.fround(scratch.y),Math.fround(scratch.z))
      }
      scratch.x+=x;scratch.y+=y;scratch.z+=z
      point(scratch,normal.fromBufferAttribute(n,i),c)
    }
    if(g!==cube)g.dispose()
  }
  function box(c,x,y,z,w,h,l){
    shade.box(x,y,z,w,h,l)
    size.set(w,h,l)
    part(cube,c,x,y,z)
  }
  function line(c,r,a,b){
    const from=v(...a),to=v(...b),axis=to.clone().sub(from)
    const g=new T.CylinderGeometry(r,r,axis.length(),7)
    part(g,c,...from.lerp(to,.5).toArray(),new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()))
  }
  // Keep the original vertices. Only crane cable indices move to the tail,
  // so masking unresolved strands needs neither a second mesh nor uploads.
  const rigging=[],cableDiameter=bergen?.14:.12
  function cable(a,b){
    const start=indices.length
    line(dark,cableDiameter/2,a,b)
    rigging.push(...indices.splice(start))
  }
  const stations=[[-1,0,1],[-.96,.24,.82],[-.89,.56,.49],[-.78,.81,.12],[-.66,.94,0],
    [-.5,1,0],[.52,1,0],[.75,.96,0],[.92,.8,0],[.98,.62,0],[1,.42,0]]
  for(const side of [-1,1]){
    const run=stations.map(([t,width,rise])=>{
      const y=deck+rise*(tug?1.6:2.6)
      const curve=(k,h,trim=0)=>v(side*width*beam*k,h,t*(scale-trim))
      return [curve(0,-draft,scale*.13),curve(.55,-draft,scale*.13),
        curve(.89,-draft*.66,scale*.09),curve(.98,-.32,scale*.04),
        curve(1,.26,scale*.025),curve(1,y-.35),curve(1,y),curve(0,y)]
    })
    for(let j=1;j<run.length;j++){
      const a=run[j-1],b=run[j]
      const paint=[rust,rust,rust,dark,tug?red:navy,tug?rubber:bergen?ochre:cream,steel]
      for(let k=0;k<paint.length;k++)face(a[k],b[k],b[k+1],a[k+1],paint[k],k<6)
      // Local paint abrasion follows the flare of the shell at each station.
      const skin=(u,h)=>{
        const q=a[4].clone().lerp(b[4],u).lerp(a[5].clone().lerp(b[5],u),h)
        q.x+=side*.025
        return q
      }
      if(j>1){
        face(skin(0,0),skin(1,0),skin(1,.06),skin(0,.06),tug?0x773127:bergen?0x355654:0x2d4c54,true)
        const count=Math.floor(a[5].distanceTo(b[5])/(tug?2:3))
        for(let i=0;i<count;i++){
          const offset=bergen?.29*Math.sin(i*4.32+j*5.8):0
          const u=(i+.4+offset)/count,w=(i%3===0?.094:.041)/count
          const h=.91-.065*((i*7+j*3)%9)
          face(skin(u,h),skin(u+w*.35,h),skin(u+w,1),skin(u-w*.2,1),tug?0x893124:bergen?0x345854:0x392f2a,true)
        }
      }
      const l=a[6].distanceTo(b[6]),count=Math.ceil(l/3)
      const high=p=>p.clone().add(v(0,.96,0)).toArray()
      line(cream,.05,high(a[6]),high(b[6]))
      for(let i=0;i<count;i++){
        if(side<0&&j===1&&i===0)continue
        const p=a[6].clone().lerp(b[6],i/count)
        line(cream,.046,p.toArray(),high(p))
      }
    }
    const end=run.at(-1),center=i=>v(0,end[i].y,end[i].z)
    for(let k=1;k<6;k++)face(end[k],center(k),center(k+1),end[k+1],k<3?rust:dark,true)
  }
  if(!tug){
    // Mooring stations sit on the raised foredeck and clear aft quarters.
    for(const side of [-1,1]){
      for(const [z,y,x] of [[-57,7.32,6.7],[65,7,6.6]]){
        box(dark,x*side,y+.15,z,1.5,.32,3.5)
        for(const dz of [-.84,.84]){
          line(steel,.38,[x*side,y+.24,z+dz],[x*side,y+1.14,z+dz])
          line(ochre,.49,[x*side,y+1.14,z+dz],[x*side,y+1.28,z+dz])
        }
      }
      line(dark,.86,[side*1.52,8.74,-58],[side*4.34,8.74,-58])
      for(const x of [1.65,3,4.23])
        line(steel,1.15,[side*(x-.11),8.74,-58],[side*(x+.11),8.74,-58])
      box(steel,side*3,7.75,-58,3.55,.95,2.85)
      line(dark,.15,[side*2.37,8.46,-58],[side*2.37,8.76,-66])
      line(steel,.64,[side*2.37,8.34,-66],[side*2.37,8.9,-66])
    }
  }
  function wheelhouse(z,y,w,l){
    box(cream,0,y+1.35,z,w,2.7,l)
    box(steel,0,y+2.8,z,w+.65,.27,l+.6)
    for(const side of [-1,1]){
      for(let i=0;i<l-1;i++)box(pane,side*w/2,y+1.66,z-l/2+1+i,.1,1.24,.81)
      for(let i=0;i<w-1;i++)box(pane,-w/2+1+i,y+1.66,z+side*l/2,.8,1.24,.1)
      box(side===1?0x239d63:red,side*w/2,y+3,z-l*.3,.38,.43,.44)
    }
    // Raised roof vents and a narrow signal platform above the bridge.
    for(const side of [-1,1]){
      box(dark,side*4,y+3.16,z+.75,2.1,.48,2.6)
      for(let j=-2;j<=2;j++)box(steel,side*4,y+3.46,z+.75+j*.44,2.15,.13,.21)
      line(cream,.065,[side*3,y+2.85,z],[0,y+6,z])
    }
    const mast=y+2.9
    line(cream,.14,[0,mast,z],[0,mast+5,z])
    for(const h of [1,3])line(cream,.075,[-2,mast+h,z],[2,mast+h,z])
    box(cream,0,mast+4,z,2.6,.24,.34)
    line(dark,.04,[0,mast+4,z],[0,mast+6.5,z])
  }
  if(tug){
    box(cream,0,4,-4,8,3,13)
    box(ochre,0,6.6,-5,6,2.4,8)
    for(const x of [-2.4,-1.2,0,1.2,2.4]){
      box(pane,x,4.33,-10.5,.77,.8,.12)
      box(dark,x,6.52,-9,.74,.48,.12)
    }
    for(const side of [-1,1]){
      box(steel,side*4,3.79,-9.6,.14,2.21,1.05)
      box(pane,side*4.09,4.28,-9.6,.08,.62,.61)
    }
    box(dark,0,7.73,-5,9,.32,9)
    // Outward-raked glazing on the tug's eight-sided lookout.
    const bridge=[[-2.6,-3.1],[2.6,-3.1],[3.8,-1.95],[3.8,1.95],
      [2.6,3.1],[-2.6,3.1],[-3.8,1.95],[-3.8,-1.95]]
    const corner=([x,z],y,k)=>v(x*k,y,z*k-5.4)
    for(const [i,a] of bridge.entries()){
      const b=bridge[(i+1)%8]
      for(const [y,h,k,r,c] of [[7.89,8.7,.94,.94,cream],[8.7,8.83,.94,.94,red],
        [8.83,10.33,.94,1.06,pane],[10.33,10.48,1.06,1.11,cream],[10.48,10.8,1.11,1.11,dark]])
        face(corner(a,y,k),corner(a,h,r),corner(b,h,r),corner(b,y,k),c)
      face(corner(a,10.8,.45),corner(b,10.8,.45),corner(b,10.8,1.11),corner(a,10.8,1.11),steel)
      const count=[5,1,4,1][i%4]
      for(let j=0;j<count;j++){
        const p=[a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count]
        line(cream,.078,corner(p,8.8,.94).toArray(),corner(p,10.38,1.06).toArray())
      }
    }
    box(steel,0,10.61,-5.4,4,.4,3.2)
    line(cream,.14,[0,10.8,-5.4],[0,15.8,-5.4])
    line(dark,.04,[0,15.8,-5.4],[0,17.3,-5.4])
    for(const y of [12,14])line(cream,.075,[-2,y,-5.4],[2,y,-5.4])
    box(cream,0,15,-5.4,2.6,.24,.34)
    for(const side of [-1,1]){
      line(cream,.09,[side*1.34,10.8,-5.4],[0,14,-5.4])
      box(side===1?0x239d63:red,side*4,10.97,-7,.34,.38,.46)
      line(dark,.32,[side*2.1,11.08,-7.4],[side*2.1,11.08,-8])
      line(cream,.26,[side*2.1,11.08,-8],[side*2.1,11.08,-8.04])
      for(const z of [-8,-6,-4,-2,0])box(pane,side*4,4.32,z,.09,.76,.85)
      for(let j=0;j<6;j++)box(dark,side*3,6.02+j*.22,-3,.12,.12,3)
      // Suspended tyres follow the local beam, with visible retaining strops.
      for(const z of [-10,-7,-4,-1,2,5,8,11,14]){
        const x=side*(5.43-Math.max(0,z-10.92)*.046)
        const y=1.49+.084*Math.cos(z*1.7)
        for(const end of [-1,1])line(steel,.05,[x+side*.18,y+.51,z+end*.39],[x,2.55,z+end*.71])
        part(new T.TorusGeometry(.66,.25,6,14),rubber,x,y,z,new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2))
      }
      const stack=y=>[side*2.6,y,1+2*(y-3)/7.4]
      for(const [y,h,r,c] of [[3,8,.78,dark],[8,9.5,.81,ochre],[9.5,10.4,.78,dark],[10.4,10.6,.86,rubber]])
        line(c,r,stack(y),stack(h))
      line(red,.22,[side*4,2.6,12],[side*4,6,10])
      line(red,.22,[side*4,6,10],[side*4,2.6,7])
      line(ochre,.25,[side*4,6,10],[side*2.9,6,10])
      for(const z of [-14,16]){
        const x=side*2.8
        box(dark,x,2.76,z,1.21,.44,2.48)
        for(const dz of [-.63,.63]){
          line(steel,.29,[x,2.96,z+dz],[x,3.86,z+dz])
          line(ochre,.39,[x,3.86,z+dz],[x,4,z+dz])
        }
      }
    }
    line(red,.21,[-4,6,10],[4,6,10])
    // Wound tow drum, cheek plates and a timber working deck.
    box(dark,0,2.72,5,5,.38,3.45)
    line(rubber,1.14,[-2,4.2,5],[2,4.2,5])
    for(let i=-8;i<=8;i++)line(steel,1.19,[i*.21-.084,4.2,5],[i*.21+.084,4.2,5])
    for(const x of [-2,2]){
      line(red,1.43,[x-.16,4.2,5],[x+.16,4.2,5])
      box(dark,x,3.56,5,.58,1.56,1.62)
    }
    for(let j=-6;j<=6;j++)box(j%2?0x806450:0x8e7359,j*.53,2.58,11.4,.51,.085,8.5)
    box(dark,0,2.75,17,3.5,.42,2.2)
    line(steel,.52,[-1.8,3.43,17],[1.8,3.43,17])
    for(const x of [-1.8,1.8])box(red,x,3.31,17,.4,1.3,1.62)
  }else if(bergen){
    // A forward house, a long low hatch deck and twin travelling gantries.
    const orange=0xd66d30
    for(let i=0;i<4;i++){
      const y=8.5+i*3,w=16-i*1.5,l=21-i*2
      box(cream,0,y,-39,w,3,l)
      box(navy,0,y+1.45,-39,w+.85,.23,l+.75)
      for(const side of [-1,1]){
        for(let j=-3;j<=3;j++){
          box(pane,side*w/2,y+.24,-39+j*1.97,.12,.85,1.05)
          box(pane,j*1.55,y+.24,-39+side*l/2,.84,.85,.12)
        }
      }
    }
    wheelhouse(-44,19,18,7)
    line(cream,.17,[0,7,-62],[0,15,-62])
    for(const [hold,z] of [-16,4,24,44].entries()){
      box(navy,0,8,z,15,2.1,18)
      // Six folding steel covers. A rolled lip surrounds each faded crown.
      for(let i=0;i<6;i++){
        const p=z-7.5+i*3
        const paint=[0xa38d70,0x92806c,0xb09a7d,0xa99176,0x998675][(hold*3+i)%5]
        box(0x65574a,0,9.24,p,15.6,.46,2.86)
        const corners=(w,y,l)=>[v(-w,y,p+l),v(w,y,p+l),v(w,y,p-l),v(-w,y,p-l)]
        const rim=corners(7.72,9.46,1.36),lid=corners(7.53,9.64,1.18)
        face(...lid,paint)
        for(let j=0;j<4;j++){
          const k=(j+1)%4
          face(rim[j],rim[k],lid[k],lid[j],0x897660)
        }
        // Paired hinge knuckles outboard of the runners.
        for(const side of [-1,1]){
          box(0x454843,side*7.08,9.64,p+(i%2?-1:1)*1.18,.58,.23,.53)
          box(ochre,side*7.8,9.08,p,.21,.7,.32)
        }
      }
      for(const side of [-1,1]){
        box(steel,side*6,9.66,z,.18,.21,17.7)
        for(let j=-2;j<=2;j++)box(steel,side*7.6,7.98,z+j*3,.36,2.08,.33)
      }
    }
    for(const side of [-1,1]){
      box(rubber,side*9.2,7.18,14,.45,.35,82)
      part(new T.SphereGeometry(1,14,8).scale(1.2,1.17,4.35),orange,side*8.5,12.8,-35)
      for(const z of [-38,-32])line(cream,.16,[side*8.5,7,z],[side*9,14,z])
    }
    for(const z of [-6,34]){
      for(const side of [-1,1]){
        const x=side*9.2
        box(dark,x,8,z,1.33,1.36,10)
        for(const end of [-1,1]){
          line(ochre,.5,[x,8,z+4*end],[x,18,z+1.5*end])
          if(side===1)box(ochre,0,18,z+1.5*end,20,1.65,.86)
        }
        box(orange,x,18,z,1.45,1.75,4.5)
      }
      box(steel,0,19.4,z,5,1.18,4.2)
      box(ochre,-6,16.1,z,2.2,2.1,2.8)
      box(pane,-6,16.37,z,2.3,1,2.88)
      for(const x of [-1,1])cable([x,18,z],[x,13,z])
      box(orange,0,13,z,3,.6,1)
    }
    box(cream,0,8.8,61,14,3.6,11)
    box(navy,0,10.65,61,14.6,.3,11.6)
    for(const side of [-1,1])
      for(let j=-3;j<=3;j++)box(steel,side*7,9,61+j*1.3,.18,1.75,.79)
    for(const [c,y,h] of [[navy,13.5,6],[ochre,17.2,1.4],[dark,19.1,2.4]])
      line(c,2.2,[0,y-h/2,61],[0,y+h/2,61])
  }else{
    for(const [i,z] of [-42,-15,12].entries()){
      box(dark,0,7.6,z,16,1.2,21)
      box(steel,0,8.4,z,16.4,.45,21.5)
      for(let row=0;row<3;row++)for(let col=0;col<6;col++){
        const x=(col-2.5)*2.46,offset=z+(row-1)*6.36
        const layers=1+((i*3+col*2+row)%4>>1)
        for(let j=0;j<layers;j++){
          const c=[0xa14b34,0x4e726f,0x9b9275,0x304953,0x854232,0xb47742,0x626b6c][(col*2+row*3+i+j*4)%7]
          const y=9.91+2.58*j
          box(c,x,y,offset,2.37,2.53,6.23)
          // Form pressed ribs only on the two exposed outboard walls.
          if(col===0||col===5){
            const side=Math.sign(x)
            for(let k=-5;k<=5;k++){
              const z0=offset+k*.53
              const rib=(d,w,h)=>v(x+side*d,y+h,z0+side*w)
              const strip=(a,b,l,r)=>face(rib(a,l,-1.15),rib(a,l,1.15),rib(b,r,1.15),rib(b,r,-1.15),c)
              strip(1.17,1.255,-.19,-.1)
              strip(1.255,1.255,-.1,.1)
              strip(1.255,1.17,.1,.19)
            }
            for(const edge of [-1,1])
              box(c,x+side*1.2,y+edge*1.176,offset,.16,.15,6.19)
          }
          // Door seals and locking bars only on accessible bay ends.
          if(row!==1){
            const end=row-1
            for(const dx of [-.68,0,.68]){
              const z0=offset+end*3.16
              face(v(x+dx-.055,y-1.18,z0),v(x+dx+.055,y-1.18,z0),
                   v(x+dx+.055,y+1.18,z0),v(x+dx-.055,y+1.18,z0),dx?0xa3a28f:dark)
            }
          }
        }
      }
    }
    for(const z of [-28.5,-1.5,25.5]){
      line(ochre,1.52,[0,7,z],[0,15,z])
      box(ochre,0,16,z,3.7,3.6,4)
      box(pane,-1.68,17,z-.8,1.25,1.5,1.67)
      line(ochre,.5,[0,16,z],[0,22,z-21])
      line(ochre,.37,[0,17,z+1],[0,24,z+1])
      for(const side of [-.6,.6]){
        cable([side,24,z+1],[side,22,z-21])
        cable([side,24,z+1],[side,17,z+2])
      }
    }
    for(let i=0;i<5;i++){
      const y=7+3*i,w=17-i*.75
      box(cream,0,y+1.45,42,w,3,20-i)
      box(steel,0,y+2.92,42,w+.8,.22,21-i)
      for(const side of [-1,1]){
        for(let j=-3;j<=3;j++)box(pane,side*w/2,y+1.65,42+j*2,.15,.88,1.12)
        for(let j=-3;j<=3;j++)box(pane,j*1.8,y+1.65,42+side*(10-i*.5),.98,.88,.15)
      }
    }
    wheelhouse(36,22,20,7)
    for(const [c,y,h] of [[red,22.3,5.6],[cream,26,1.8],[dark,28.05,2.3]])
      line(c,2.64,[0,y-h/2,48],[0,y+h/2,48])
    for(const side of [-1,1]){
      part(new T.SphereGeometry(1,14,8).scale(1.27,1.21,4.8),0xe27432,side*9.3,14.2,45)
      for(const z of [42,48])line(cream,.18,[side*9,10,z],[side*10,16,z])
    }
    line(cream,.2,[0,7,-61],[0,17,-61])
    line(cream,.09,[-3,15,-61],[3,15,-61])
    box(steel,0,8,61,12,2,10)
  }
  cube.dispose()
  const g=new T.BufferGeometry()
  if(rigging.length){
    root.userData.setRiggingDetail=riggingDetail(g,indices.length,cableDiameter)
    indices.push(...rigging)
  }
  g.setIndex(indices)
  for(const [name,a] of [['position',pos],['normal',normals],['color',colors]])
    g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  g.setAttribute('coatingType',new T.Uint8BufferAttribute(coating,1))
  const mesh=new T.Mesh(g,merchantPaint(shade))
  root.add(mesh)
  return root
}
