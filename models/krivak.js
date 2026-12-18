import {bridgeLamps} from './krivak-lamps.js'
import * as T from 'three'
import {escortNumber} from './escort-paint.js'
import {escortDeck} from './escort-deck.js'
import {pennant,pennantMotion} from './deck-pennant.js'
import {sternTwin} from './krivak-twin.js'
import {rigBattery} from './iowa-motion.js'

// Project 1135. The encounter's 123 m escort faces -Z.
export function krivak(unit,primitives,p,c){
  const vertexCount=()=>p.length/3
  const tint=new T.Color()
  function gradient(...corners){
    for(const [point,paint] of corners){
      p.push(...point)
      tint.setHex(paint)
      c.push(tint.r,tint.g,tint.b)
    }
  }
  const {length:L,beam:B}=unit
  const {quad,pole}=primitives,lines=[]
  // Long railings and struts need silhouettes, with no visible end caps.
  const up=new T.Vector3(0,1,0)
  function rail(color,a,b,r,sides=3){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const q=new T.Quaternion().setFromUnitVectors(up,dir)
    const ring=v=>Array.from({length:sides},(_,i)=>{
      const t=i*2*Math.PI/sides
      return new T.Vector3(r*Math.cos(t),0,r*Math.sin(t)).applyQuaternion(q).add(new T.Vector3(...v)).toArray()
    })
    const lo=ring(a),hi=ring(b)
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides
      quad(color,lo[i],hi[i],hi[j],lo[j])
    }
  }
  function spar(color,a,b,r=.055){
    if(r<.1)lines.push([color,a,b,r])
    else if(r<.15)rail(color,a,b,r,5)
    else pole(color,a,b,r)
  }
  const y=4.6
  const shell=0x728891
  const rim=0x9cafaf
  const deck=0x785243
  const ink=0x1c3038
  const stations=[
    [-.5,.002],[-.488,.055],[-.466,.145],[-.436,.251],
    [-.4,.35],[-.36,.447],
    [-.30,.50],[.32,.50],
    [.39,.475],[.45,.38],
    [.48,.33],[.50,.29]
  ]
  const courses=[
    // Height, width scale, length scale, paint up to this row.
    [-B*.31,.47,.78],[-B*.24,.79,.86,0x75382e],
    [-B*.12,.925,.915,0x8b4334],[-.56,.969,.945,0x923e30],
    [.64,.982,.958,0x1b292f],[.91,.983,.961,0x516266],
    [y-.96,1,.996,shell],[y-.71,1,.997,shell],
    [y-.22,1,.999,shell],[y,1,1,rim]
  ]
  const rows=courses.map(([h,w,l])=>stations.map(([z,b])=>[b*w*B,h,z*l*L]))
  const mirror=([x,h,z])=>[-x,h,z]
  // Use deck beams between matched stations, including the underside.
  for(const [k,row] of rows.entries()){
    const low=rows[k-1],color=courses[k][3]
    for(let i=1;i<row.length;i++){
      const a=row[i-1],b=row[i]
      if(!k)quad(0x522f2a,a,b,mirror(b),mirror(a))
      else{
        if(k===6||k===8||k===9){
          const foot=k===6?0x485e67:k===8?shell:0x546b73
          const lip=k===8?0x536870:color
          const side=(a,b,c,d)=>{
            gradient([a,foot],[b,lip],[c,lip])
            gradient([a,foot],[c,lip],[d,foot])
          }
          side(low[i-1],a,b,low[i])
          side(mirror(low[i]),mirror(b),mirror(a),mirror(low[i-1]))
        }else{
          quad(color,low[i-1],a,b,low[i])
          quad(color,mirror(low[i]),mirror(b),mirror(a),mirror(low[i-1]))
        }
      }
      if(k===rows.length-1)quad(deck,a,mirror(a),mirror(b),b)
    }
    if(!k)continue
    const a=low[0],b=row[0],c=low.at(-1),d=row.at(-1)
    quad(color,mirror(a),mirror(b),b,a)
    quad(color,c,d,mirror(d),mirror(c))
  }
  escortNumber(primitives,rows[5],rows[6])
  for(const s of [-1,1]){
    let last
    const guards=stations.flatMap(([z,b])=>z===.32?
      [[-30/L,.5],[-28/L,.493],[23/L,.493],[26.95/L,.5],[z,b]]:[[z,b]])
    for(const [z,b] of guards){
      const rise=z>=-28/L&&z<=23/L?3.48:1.48*Math.max(0,(-z-.30)*5)**1.5
      const next=[s*b*B,y+.87+rise,z*L]
      if(last){
        // The forecastle bulwark rises above the flat work deck.
        if(last[1]>y+.87&&z<=-.30){
          const edge=([x,h,t])=>[x,h-.82,t]
          const base=([x,,t])=>[x,y,t]
          const side=[base(last),edge(last),edge(next),base(next)]
          if(s<0)side.reverse()
          quad(shell,...side)
          quad(0x536871,...side.reverse().map(([x,h,t])=>[x-s*.02,h,t]))
          spar(rim,edge(last),edge(next),.114)
        }
        spar(rim,last,next,.052)
        const n=Math.ceil(Math.hypot(next[0]-last[0],next[2]-last[2])/3.35)
        for(let j=0;j<n;j++){
          const x=last[0]+(next[0]-last[0])*j/n,t=last[2]+(next[2]-last[2])*j/n
          const h=last[1]+(next[1]-last[1])*j/n
          spar(rim,[x,h-.87,t],[x,h,t],.048)
        }
      }
      last=next
    }
  }
  // Set paint directly against the raked midship side, with the opening
  // and its upper reflection in separate bands to avoid coplanar faces.
  for(const side of [-1,1]){
    const half=B*.5
    function panel(color,h,z,width,height){
      const edge=(v,u)=>[side*(half*(.983+.017*(v-.91)/(y-1.87))+.025),v,u]
      const a=z-side*width/2,b=z+side*width/2
      quad(color,edge(h,a),edge(h+height,a),edge(h+height,b),edge(h,b))
    }
    for(const z of [-.274*L,.284*L])for(let j=0;j<5;j++)
      panel(0xc9cabb,1.14+.26*j,z,j%2?.25:.5,.094)
    for(const t of [-.19,.032,.156,.186]){
      panel(ink,y-1.72,L*t,1.42,.48)
      panel(0x95a3a2,y-1.24,L*t,1.42,.1)
    }
  }
  // Pack small fittings after the continuous silhouette. The existing
  // draw range then hides fittings, fine lines and cloth in one cut.
  const detail=[]
  const tie=escortDeck({...primitives,gradient,pole:spar,near:draw=>detail.push(draw)},L,B,y)
  const hardware={...primitives,vertexCount}
  const signals=bridgeLamps({...hardware,near:draw=>detail.push(draw)},y)
  const screen=reflector({...hardware,rail},y)
  const battery=[sternTwin(hardware,y+3.48,33.1),sternTwin(hardware,y,42.4)]
  const solid=vertexCount()
  for(const draw of detail)draw()
  for(const args of lines)rail(...args)
  pennant(quad,tie,true)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geometry.computeVertexNormals()
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
  const root=new T.Group()
  root.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.76})))
  root.children[0].material.defines={ABYSS_KRIVAK:1}
  const fly=pennantMotion(geometry,tie,solid)
  const pose=rigBattery(geometry,battery.concat(screen))
  const train=rigBattery(geometry,signals)
  // Hull-local, port then starboard. No light is emitted by this model.
  // A host can attach a cue to the rim after sampling the ship's pose.
  const lamps=signals.map(({pivot})=>({
    origin:new T.Vector3(...pivot).add(new T.Vector3(0,0,-.4)),
    direction:new T.Vector3(0,0,-1),yaw:0,pitch:0
  }))
  const parked=[{yaw:0,pitch:0},{yaw:0,pitch:0}]
  const changed=angles=>lamps.some((l,i)=>l.yaw!==angles[i].yaw||l.pitch!==angles[i].pitch)
  // Cloth and manual poses clear pending ranges. A second tick can arrive
  // before rendering. Keep the lamp spans dirty until the mesh uploads.
  let pending=false
  geometry.attributes.position.onUpload(()=>{pending=false})
  function lightPose(angles){
    if(!pending&&!changed(angles))return
    pending=true
    train(angles.map(({yaw,pitch})=>({yaw,pitch:[pitch]})))
    lamps.forEach((lamp,i)=>{
      const {yaw,pitch}=angles[i],c=Math.cos(pitch)
      lamp.yaw=yaw
      lamp.pitch=pitch
      lamp.direction.set(-Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c)
      lamp.origin.fromArray(signals[i].pivot).addScaledVector(lamp.direction,.4)
    })
  }
  root.userData.signalMounts=signals
  root.userData.lamps=lamps
  root.userData.battery=battery
  root.userData.screen=screen
  let last
  root.userData.poseBattery=(angles,lights=parked)=>{
    last=undefined
    for(const field of ['position','normal'])geometry.attributes[field].clearUpdateRanges()
    pose(angles)
    lightPose(lights)
  }
  root.userData.animateDeck=(time,speed,storm,near,loss,lights=parked)=>{
    const key=near?(loss?0:time):null
    const active=near&&!loss?lights:parked
    if(key===last&&!changed(active))return
    last=key
    fly(key??0,speed,storm)
    pose(krivakPose((key??0)%12))
    lightPose(active)
    if(!near)geometry.setDrawRange(0,solid)
  }
  return root
}

// Illustrative training cycle. Leave yaw continuous for Blender keyframes.
export function krivakPose(seconds){
  const phase=seconds*Math.PI/6
  return [0,1].map(i=>({
    yaw:.36*Math.sin(phase-i*.6),
    pitch:[0,1].map(j=>-.14-.09*Math.cos(phase*2-i*.8-j*.3))
  })).concat({yaw:phase*2,pitch:[]})
}

// Swept wire basket above the yardarms. The feed and rear truss turn
// with the rim, while the lower bearing stays with the tower.
function reflector({pole,rail,vertexCount},y){
  const mid=y+23.72,z=-9.1
  const frame=0x40525a,wire=0x6e7e80
  pole(frame,[0,y+22.42,z],[0,mid-.12,z],.48)
  pole(wire,[0,mid-.28,z],[0,mid,z],.65)
  const start=vertexCount()
  pole(frame,[0,mid+.005,z],[0,mid+.46,z],.61)
  const point=(i,j)=>[i*(.52-.008*j),mid+.45+.41*j+.004*i*i,z+.59-.021*i*i-.07*(j-2)**2+.12*j]
  for(let j=0;j<=6;j++){
    const n=j===6?6:j===5?7:8
    for(let i=-n;i<n;i++)rail(j%3?wire:frame,point(i,j),point(i+1,j),j%3?.031:.064)
  }
  for(let i=-8;i<=8;i++){
    const n=Math.min(6,12-Math.abs(i))
    for(let j=0;j<n;j++)rail(i%2?wire:frame,point(i,j),point(i,j+1),i%2?.027:.054)
  }
  for(const s of [-1,1]){
    const hub=[0,mid+1,z+1.24],feed=[0,mid+1.66,z-1.95]
    for(const [i,j] of [[7,0],[1,5],[5,6]])rail(frame,hub,point(s*i,j),.072)
    for(const j of [0,4])rail(frame,feed,point(s*5,j),.047)
    rail(frame,[0,mid+.24,z],point(s*7,0),.094)
  }
  pole(frame,[0,mid+1.66,z-2.14],[0,mid+1.66,z-1.7],.23)
  return {pivot:[0,mid,z],ranges:[[start,vertexCount()]],rifles:[]}
}
