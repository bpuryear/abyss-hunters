import {iowaOutfit} from './iowa-outfit.js'
import {secondaries} from './iowa-secondaries.js'
import * as T from 'three'
import {batteryPose,secondaryPose,rigBattery} from './iowa-motion.js'
import {capitalBridge} from './capital-bridge.js'
import {capitalTop} from './capital-tops.js'
import {capitalStacks} from './capital-stacks.js'
import {pennant,pennantMotion} from './deck-pennant.js'

// Original exterior for the 270 m P6 slot. Each row gives local Z, deck
// half-width, then sheer. The lower courses pull back from both ends.
const outline=[
  [-135,.12,3.8],[-132,.72,3.39],[-125,2.07,2.61],[-116,3.84,1.63],
  [-104,6.56,.65],[-94,8.82,.14],[-87,10.35,0],[-73,13.05,0],
  [-60,14.85,0],[-46,15.94,0],[-32,16.46,0],[-20,16.5,0],
  [18,16.5,0],[42,16.36,0],[64,15.96,0],[82,15.33,0],[99,14.58,0],
  [113,13.64,0],[125,12.04,0],[131,10.31,0],[134,8.26,0],[135,6.28,0]
]
const deckY=8.4,ink=0x202d35,steel=0x78878f,edge=0x9fadb2,slate=0x48565e
const chalk=0xdad8c4,ochre=0xd19a43
const mirror=([x,h,z])=>[-x,h,z]
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Paint and recesses follow the same corners as the side plating, including
// the bow flare. Offset only the outer face to avoid depth fighting.
function topsides(quad,i,h,u,v,a,b){
  const at=(t,y)=>{
    const [x,d,z]=lerp(lerp(u,v,t),lerp(a,b,t),y)
    return [x+.046,d,z]
  }
  const strip=(color,t,w,y,height,lean=0)=>{
    const face=[at(t,y),at(t+lean,y+height),at(t+w+lean,y+height),at(t+w,y)]
    quad(color,...face)
    quad(color,...face.map(mirror).reverse())
  }
  if(h===7.88&&i>=6&&i<=19){
    const span=b[2]-a[2],n=Math.ceil(span/9)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      strip(ink,t-.87/span,1.74/span,.28,.32)
      strip(edge,t-.98/span,1.96/span,.60,.12)
    }
  }
  if(h!==6.78)return
  if(i===4){
    // Hull number with an offset dark shadow. Reverse the reading
    // direction along the opposite hull so the digits stay upright.
    const strokes=[[0,0,.20,1],[.20,.8,.48,.2],[.20,.41,.48,.19],
      [.20,0,.48,.2],[.48,.20,.20,.21],[.97,0,.22,1],[.83,.76,.14,.17]]
    for(const side of [-1,1])for(const back of [true,false]){
      const mark=(u,v)=>{
        const [x,y,z]=at(.51-side*(u-.6+(back?.058:0))*.269,.22+(v-(back?.064:0))*.47)
        return [side*(x+(back?.01:.042)),y,z]
      }
      for(const [x,y,w,h] of strokes)
        quad(back?ink:0xeeeae0,mark(x,y),mark(x+w,y),mark(x+w,y+h),mark(x,y+h))
    }
  }
  if(i===5||i===18){
    for(let j=0;j<7;j++)strip(chalk,.62,j%2?.044:.077,.055+j*.047,.018)
  }
  if(i===3||i===19){
    strip(ink,.38,.22,.57,.22)
    strip(slate,.35,.28,.63,.1)
    strip(edge,.36,.26,.79,.05)
  }
}

function plating({quad,pole}){
  // A flared entry, red lower paint, black boot stripe and rolled deck edge.
  const bands=[
    [-10.2,.31,1,0x563932],[-9.4,.64,.85,0x64382f],[-6.4,.90,.61,0x803d34],
    [-2,.98,.42,0x924938],[-1.09,.984,.35,0x76382e],[.96,.988,.26,0x1d262b],
    [1.18,.989,.25,0x535f66],[6.78,.994,.055,steel],[7.88,.996,.016,0x7f8f97],
    [8.19,1,0,slate],[deckY,1,0,0xc4cbc8]
  ]
  let last
  for(const [h,f,t,col] of bands){
    const row=outline.map(([z,x,rise])=>{
      const end=Math.max(0,(Math.abs(z)-82)/53)
      return [x*f*(1-.47*end*t),h+rise*(1-t)**4,z+(z<0?9:-23)*t*end**2]
    })
    for(let i=1;i<row.length;i++){
      const a=row[i-1],b=row[i]
      if(!last)quad(col,a,b,mirror(b),mirror(a))
      else{
        const u=last[i-1],v=last[i]
        quad(col,u,a,b,v)
        topsides(quad,i,h,u,v,a,b)
        quad(col,mirror(v),mirror(b),mirror(a),mirror(u))
      }
    }
    if(last){
      const a=last[0],b=row[0],c=last.at(-1),d=row.at(-1)
      quad(col,mirror(a),mirror(b),b,a)
      quad(col,c,d,mirror(d),mirror(c))
    }
    last=row
  }
  for(let i=1;i<last.length;i++){
    const a=last[i-1],b=last[i]
    const inner=([x,h,z])=>[Math.max(x*.72,x-.84),h,z]
    const u=inner(a),v=inner(b)
    const wood=i<5?[0x576671,0x596870,0x576671,0x586772]:[0xa08c73,0xa9967d,0xa49177,0x9b876f]
    // Narrow plank runs span the width with a darker steel margin.
    const n=7
    for(let j=0;j<n;j++){
      const at=(p,k)=>lerp(p,mirror(p),k/n)
      quad(wood[(j*3+i%2)%4],at(u,j),at(u,j+1),at(v,j+1),at(v,j))
    }
    quad(slate,a,u,v,b)
    quad(slate,mirror(u),mirror(a),mirror(b),mirror(v))
  }
  for(const s of [-1,1]){
    const side=last.map(([x,h,z])=>[s*(x-.083),h,Math.max(-134.93,Math.min(134.93,z))])
    side.push([0,deckY,134.93])
    for(let i=1;i<side.length;i++){
      const a=side[i-1],b=side[i]
      const high=([x,h,z],dy)=>[x,h+dy,z]
      for(const h of [.55,1.06])pole(edge,high(a,h),high(b,h),.041)
      const n=Math.ceil(Math.hypot(b[2]-a[2],b[0]-a[0])/3.85)
      for(let j=0;j<n;j++){
        const foot=lerp(a,b,j/n)
        pole(steel,foot,high(foot,1.06),.057)
      }
    }
  }
  pole(steel,[0,deckY,134.93],[0,deckY+1.06,134.93],.057)
}

function outfit(tools,details){
  const {block,pole,quad}=tools,y=deckY
  block(slate,0,y,-53.1,17.1,2.86,26.6,4.1)
  block(steel,0,y+2.86,-53.1,17.36,.36,26.8,4.2)
  details.push(capitalTop(tools,-76.5,y,7.15,1))
  details.push(capitalTop(tools,-56,y+3.22,7.41,1,true))
  details.push(capitalTop(tools,65,y,7.63,-1))

  // Shallow curved breakwater ahead of the first turret.
  for(const s of [-1,1]){
    const wall=[[0,-90.1],[3.2,-89.9],[6.35,-89.23],[8.5,-88.08]]
    const at=([x,z],h)=>[s*x,y+h,z]
    for(let i=1;i<wall.length;i++){
      const a=wall[i-1],b=wall[i]
      const face=[at(a,0),at(a,1.17),at(b,1.17),at(b,0)]
      quad(steel,...face)
      quad(slate,...face.reverse())
      pole(edge,at(a,1.17),at(b,1.17),.073)
      pole(slate,at(b,1.12),[s*b[0],y,b[1]+.83],.08)
    }
  }

  // Aft landing square and compass ring. Thin paint is horizontal throughout.
  block(slate,0,y,104,23,.093,32,2.6)
  const paint=(color,x,z,w,l,h=.113)=>{
    const point=(a,b)=>[x+a*w/2,y+h,z+b*l/2]
    quad(color,point(1,-1),point(-1,-1),point(-1,1),point(1,1))
  }
  for(const s of [-1,1]){
    paint(chalk,s*10.38,104,.22,27)
    paint(chalk,0,104+s*13.5,20.98,.22)
    paint(chalk,s*2.02,104,.72,6.42)
    for(let j=0;j<4;j++)paint(ochre,s*8.44,93.5+7*j,.92,.48)
  }
  paint(chalk,0,104,3.32,.7)
  const arc=(r,i)=>[r*Math.cos(i*Math.PI/24),y+.119,104+r*Math.sin(i*Math.PI/24)]
  for(let j=0;j<48;j++)quad(chalk,arc(8,j),arc(7.65,j),arc(7.65,j+1),arc(8,j+1))

  // Side walkways, pairs of bitts and ventilation boxes establish scale.
  for(const s of [-1,1]){
    // Short stair from the waist to the forward raised deck.
    const x=s*9.33
    for(let j=0;j<12;j++)
      block(j%2?edge:steel,x,y+3.22*(j+1)/12-.17,-45-.29*j,1.5,.17,.32)
    for(const u of [-.66,.66]){
      const start=[x+u,y,-44.84],end=[x+u,y+3.22,-48.31]
      pole(slate,start,end,.135)
      const rail=p=>[p[0],p[1]+1,p[2]]
      pole(edge,rail(start),rail(end),.055)
      for(const t of [0,.5,1]){
        const p=lerp(start,end,t)
        pole(steel,p,rail(p),.061)
      }
    }
    for(const t of [-34,-8,18,44]){
      paint(slate,s*14.35,t,1.04,25.85,.021)
      paint(chalk,s*14.74,t,.10,25.85,.036)
      for(let j=-1;j<=1;j++)paint(ochre,s*13.95,t+7.8*j,.21,.68,.037)
    }
    for(const [x,z] of [[8,-81],[10.6,-68],[11.7,-43],[12.6,56],[11.2,79],[8,125]]){
      paint(0x655d52,x*s,z,1.64,2.9,.026)
      block(ink,x*s,y,z,1.26,.17,2.45)
      for(const d of [-.62,.62]){
        pole(slate,[x*s,y+.17,z+d],[x*s,y+.77,z+d],.29)
        pole(edge,[x*s,y+.77,z+d],[x*s,y+.92,z+d],.38)
      }
    }
    for(const [x,z] of [[7.5,-87],[9.7,-58],[11.65,73.7],[6.8,81],[3.5,126]]){
      paint(0x60594f,x*s,z,3.14,4.58,.028)
      block(slate,x*s,y,z,2.4,1.28,3.84,.25)
      block(edge,x*s,y+1.28,z,2.61,.19,4.02)
      for(let j=0;j<4;j++){
        const a=z-s*1.49,b=z+s*1.49,h=y+.38+j*.225,u=s*(x+1.22)
        quad(ink,[u,h,a],[u,h+.134,a],[u,h+.134,b],[u,h,b])
      }
    }
    // Follow the sweep of the bow from the deck stations.
    for(let i=2;i<6;i++){
      const point=([z,w,r])=>[s*(w*.44),y+r+.11,z]
      pole(ink,point(outline[i]),point(outline[i+1]),.095)
    }
    block(slate,s*3.58,y+.08,-94,1.79,.55,2.51,.36)
    pole(steel,[s*3.58,y+.62,-94],[s*3.58,y+1.5,-94],.72)
    pole(ink,[s*3.58,y+1.5,-94],[s*3.58,y+1.68,-94],.84)
  }
}

// Smooth just the long exterior tapers. Preserve the planar crowns,
// dark bores, and the pleats in the main battery sleeves.
function smoothChases(geometry,mounts){
  const {position:p,normal:n}=geometry.attributes
  for(const {rifles} of mounts)for(const {pivot:[x,y,z],ranges} of rifles){
    const root=rifles.length===2?.42:3.46
    for(const [start,end] of ranges)for(let i=start;i<end;i++){
      const dx=p.getX(i)-x,dy=p.getY(i)-y,nz=n.getZ(i)
      if(Math.abs(p.getZ(i)-z)<root||Math.abs(nz)>.5)continue
      if(n.getX(i)*dx+n.getY(i)*dy<=0)continue
      const k=Math.sqrt(1-nz*nz)/Math.hypot(dx,dy)
      n.setXYZ(i,dx*k,dy*k,nz)
    }
  }
}

export function capitalDeck(primitives,p,c){
  const vertexCount=()=>p.length/3
  const tint=new T.Color(),battery=[]
  function glazing(low,high,a,b,d,e){
    p.push(...a,...b,...d,...a,...d,...e)
    for(const paint of [low,high,high,low,high,low]){
      tint.setHex(paint)
      c.push(tint.r,tint.g,tint.b)
    }
  }
  // Narrow stays and rails meet solid supports. Three open faces are
  // enough to keep them visible from every angle at deck scale.
  const up=new T.Vector3(0,1,0)
  function rod(col,a,b,r){
    if(r>=.31||Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<r)return primitives.pole(col,a,b,r)
    const q=new T.Quaternion().setFromUnitVectors(up,new T.Vector3(...b).sub(new T.Vector3(...a)).normalize())
    const ring=v=>[0,1,2].map(i=>{
      const t=i*2*Math.PI/3
      return new T.Vector3(r*Math.cos(t),0,r*Math.sin(t)).applyQuaternion(q).add(new T.Vector3(...v)).toArray()
    })
    const lo=ring(a),hi=ring(b)
    for(let i=0;i<3;i++){
      const j=(i+1)%3
      primitives.quad(col,lo[i],hi[i],hi[j],lo[j])
    }
  }
  const lines=[],details=[]
  const tools={...primitives,glazing,battery,vertexCount,rail:rod,pole:(col,a,b,r=.055)=>{
    if(r<.135)lines.push([col,a,b,r])
    else rod(col,a,b,r)
  }}
  plating(tools)
  outfit(tools,details)
  const tie=capitalBridge(tools,deckY)
  capitalStacks(tools,deckY)
  const twins=secondaries(tools,deckY)
  iowaOutfit(tools,deckY)
  const solid=vertexCount()
  for(const detail of details)detail()
  for(const args of lines)rod(...args)
  pennant(primitives.quad,tie,true)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geometry.computeVertexNormals()
  const mounts=battery.concat(twins)
  smoothChases(geometry,mounts)
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
  const root=new T.Group()
  root.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.74})))
  const fly=pennantMotion(geometry,tie,solid)
  root.children[0].material.defines={ABYSS_IOWA:1}
  const pose=rigBattery(geometry,mounts)
  root.userData.secondaries=twins
  root.userData.battery=battery
  let last
  root.userData.poseBattery=(angles,paired=secondaryPose(0))=>{
    last=undefined
    for(const attr of [geometry.attributes.position,geometry.attributes.normal])
      attr.clearUpdateRanges()
    pose(angles.concat(paired))
  }
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    // An out-of-range contact holds the same pose regardless of the
    // frame it went out of view. Re-enter at current patrol time.
    const key=near?(loss?0:time):null
    if(key===last)return
    last=key
    fly(key??0,speed,storm)
    pose(batteryPose(key??0).concat(secondaryPose(key??0)))
    if(!near)geometry.setDrawRange(0,solid)
  }
  return root
}
