import * as T from 'three'

// Civil traffic, metres from the waterline. One vertex-coloured draw per boat.
export function groupModel(kind){
  const tug=kind==='tug',bergen=kind==='bergen'
  if(!tug&&!bergen&&kind!=='liner')throw Error('Unknown civilian vessel')
  const root=new T.Group(),pos=[],colors=[],normals=[]
  const scale=tug?21:74,beam=tug?5.5:11,deck=tug?2.55:7,draft=tug?3.8:8
  const dark=0x18262b,rubber=0x182023,cream=0xede5cf,steel=0x55656a,
    pane=0x163442,rust=0x8a3628,navy=bergen?0x16695e:0x183d54,red=0xb63f29,ochre=0xe4ad50
  const v=(...args)=>new T.Vector3(...args),tint=new T.Color()
  function point(p,n,c){
    pos.push(p.x,p.y,p.z)
    normals.push(n.x,n.y,n.z)
    tint.setHex(c)
    colors.push(tint.r,tint.g,tint.b)
  }
  function face(a,b,c,d,color){
    const n=v().subVectors(b,a).cross(v().subVectors(c,a)).normalize()
    for(const p of [a,b,c,a,c,d])point(p,n,color)
  }
  function part(g,c,x,y,z,q){
    if(q)g.applyQuaternion(q)
    const {position:p,normal:n}=g.attributes
    const a=v(),b=v(),translation=v(x,y,z)
    for(const i of g.index.array)
      point(a.fromBufferAttribute(p,i).add(translation),b.fromBufferAttribute(n,i),c)
    g.dispose()
  }
  const box=(c,x,y,z,w,h,l)=>part(new T.BoxGeometry(w,h,l),c,x,y,z)
  function line(c,r,a,b){
    const from=v(...a),to=v(...b),axis=to.clone().sub(from)
    const g=new T.CylinderGeometry(r,r,axis.length(),7)
    part(g,c,...from.lerp(to,.5).toArray(),new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()))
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
      for(let k=0;k<paint.length;k++)face(a[k],b[k],b[k+1],a[k+1],paint[k])
      // Local paint abrasion follows the flare of the shell at each station.
      const skin=(u,h)=>{
        const q=a[4].clone().lerp(b[4],u).lerp(a[5].clone().lerp(b[5],u),h)
        q.x+=side*.025
        return q
      }
      if(j>1){
        face(skin(0,0),skin(1,0),skin(1,.06),skin(0,.06),tug?0x773127:bergen?0x355654:0x2d4c54)
        const count=Math.floor(a[5].distanceTo(b[5])/(tug?2:3))
        for(let i=0;i<count;i++){
          const offset=bergen?.29*Math.sin(i*4.32+j*5.8):0
          const u=(i+.4+offset)/count,w=(i%3===0?.094:.041)/count
          const h=.91-.065*((i*7+j*3)%9)
          face(skin(u,h),skin(u+w*.35,h),skin(u+w,1),skin(u-w*.2,1),tug?0x893124:bergen?0x345854:0x392f2a)
        }
      }
      const l=a[6].distanceTo(b[6]),count=Math.ceil(l/3)
      const high=p=>p.clone().add(v(0,.96,0)).toArray()
      line(cream,.05,high(a[6]),high(b[6]))
      for(let i=0;i<count;i++){
        const p=a[6].clone().lerp(b[6],i/count)
        line(cream,.046,p.toArray(),high(p))
      }
    }
    const end=run.at(-1),center=i=>v(0,end[i].y,end[i].z)
    for(let k=1;k<6;k++)face(end[k],center(k),center(k+1),end[k+1],k<3?rust:dark)
  }
  function wheelhouse(z,y,w,l){
    box(cream,0,y+1.35,z,w,2.7,l)
    box(steel,0,y+2.8,z,w+.65,.27,l+.6)
    for(const side of [-1,1]){
      for(let i=0;i<l-1;i++)box(pane,side*w/2,y+1.66,z-l/2+1+i,.1,1.24,.81)
      for(let i=0;i<w-1;i++)box(pane,-w/2+1+i,y+1.66,z+side*l/2,.8,1.24,.1)
      box(side===1?0x239d63:red,side*w/2,y+3,z-l*.3,.38,.43,.44)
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
    wheelhouse(-5.4,7.9,8,7)
    for(const side of [-1,1]){
      for(const z of [-8,-6,-4,-2,0])box(pane,side*4,4.32,z,.09,.76,.85)
      for(const z of [-11,-8,-5,-2,1,4,7,10,13]){
        const x=side*(Math.abs(z)>10?5.06:5.47)
        line(rubber,.21,[x,1.3,z-1.4],[x,1.3,z+1.4])
        part(new T.TorusGeometry(.74,.25,6,14),rubber,x,1.62,z,new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2))
      }
      line(dark,.78,[side*2.6,3,1],[side*2.6,10.4,3])
      line(ochre,.81,[side*2.6,8,2.51],[side*2.6,9.5,2.91])
      line(red,.22,[side*4,2.6,12],[side*4,6,10])
      line(red,.22,[side*4,6,10],[side*4,2.6,7])
    }
    line(red,.21,[-4,6,10],[4,6,10])
    line(steel,1.2,[-2,3.85,5],[2,3.85,5])
    for(const x of [-2,2])box(dark,x,3.86,5,.38,2.68,2.68)
    for(const z of [-17,-16,16,17])box(steel,0,3.1,z,3,1,1)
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
    for(const z of [-16,4,24,44]){
      box(navy,0,8,z,15,2.1,18)
      for(let i=0;i<6;i++)box(0x97866e,0,9.33,z-7.5+i*3,15.6,.61,2.86)
      for(const side of [-1,1]){
        box(steel,side*6,9.66,z,.18,.21,17.7)
        for(let j=-2;j<=2;j++)box(steel,side*7.6,8,z+j*3,.36,2.1,.33)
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
          box(ochre,0,18,z+1.5*end,20,1.65,.86)
        }
        box(orange,x,18,z,1.45,1.75,4.5)
      }
      box(steel,0,19.4,z,5,1.18,4.2)
      box(ochre,-6,16.1,z,2.2,2.1,2.8)
      box(pane,-6,16.37,z,2.3,1,2.88)
      for(const x of [-1,1])line(dark,.07,[x,18,z],[x,13,z])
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
          const c=[0xa14b34,0x4e726f,0x9b9275,0x304953,0x854232][(col*2+row+i+j)%5]
          box(c,x,9.91+2.58*j,offset,2.37,2.53,6.23)
          if(col===0||col===5)for(let k=-2;k<=2;k++)
            box(c,x+Math.sign(x)*1.18,9.91+j*2.58,offset+k,.15,2.45,.14)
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
        line(dark,.06,[side,24,z+1],[side,22,z-21])
        line(dark,.06,[side,24,z+1],[side,17,z+2])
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
  const g=new T.BufferGeometry()
  for(const [name,a] of [['position',pos],['normal',normals],['color',colors]])
    g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}))
  root.add(mesh)
  return root
}
