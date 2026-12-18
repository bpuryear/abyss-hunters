import {flightStations} from './flight-stations.js'
import * as T from 'three'
import {seaHarrier} from './sea-harrier.js'
import {deckRescue} from './deck-rescue.js'
import {deckTug} from './deck-tug.js'
import {flightDeck} from './flight-deck.js'
import {pennant,pennantMotion} from './deck-pennant.js'
import {islandRig,spinAerials} from './invincible-island.js'

// Match the 210 m patrol contact. The gallery and bridge overhang the hull.
export function invincible(unit,primitives){
  const {vertexCount,vertex}=primitives
  function gradient(...corners){
    for(const [point,paint] of corners)vertex(point,paint)
  }
  const {length:L,beam:B}=unit
  const {quad,pole,rail}=primitives,lines=[]
  function spar(color,a,b,r=.055){
    if(r<.1)lines.push([color,a,b,r])
    else pole(color,a,b,r)
  }
  const y=10,shell=0x79898e,rim=0x465860,deck=0x35464b,ink=0x1c3038
  const stations=[
    [-.5,.002],[-.488,.055],[-.466,.145],[-.436,.251],
    [-.4,.30],[-.36,.36],
    [-.30,.39],[.32,.39],
    [.39,.34],[.45,.23],
    [.48,.21],[.50,.17]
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
        function skin(w,u,v,t){
          const shade=k===8?0x445963:k===6?0x657980:color
          gradient([w,shade],[u,color],[v,color])
          gradient([w,shade],[v,color],[t,shade])
        }
        skin(low[i-1],a,b,low[i])
        skin(mirror(low[i]),mirror(b),mirror(a),mirror(low[i-1]))
      }
      if(k===rows.length-1)quad(deck,a,mirror(a),mirror(b),b)
    }
    if(!k)continue
    const a=low[0],b=row[0],c=low.at(-1),d=row.at(-1)
    quad(color,mirror(a),mirror(b),b,a)
    quad(color,c,d,mirror(d),mirror(c))
  }
  // Set paint directly against the raked midship side, with the opening
  // and its upper reflection in separate bands to avoid coplanar faces.
  for(const side of [-1,1]){
    // An anchor and hawse opening follow the forward flare.
    const anchor=(u,v)=>{
      const a=rows[5][2],b=rows[5][3],c=rows[6][2],e=rows[6][3]
      return a.map((_,i)=>(i===0?side:1)*((1-v)*(a[i]*(1-u)+b[i]*u)+v*(c[i]*(1-u)+e[i]*u)))
    }
    const patch=(color,u,v,w,h,lift)=>{
      const edge=(a,b)=>{
        const [x,y,z]=anchor(a,b)
        return [x+side*lift,y,z]
      }
      const points=[edge(u,v),edge(u,v+h),edge(u+w,v+h),edge(u+w,v)]
      quad(color,...(side>0?points:points.reverse()))
    }
    patch(0x54646a,.26,.56,.47,.29,.044)
    patch(ink,.31,.62,.34,.17,.085)
    const hook=(u,v)=>{
      const [x,y,z]=anchor(u,v)
      return [x+side*.21,y,z]
    }
    pole(ink,hook(.5,.72),hook(.48,.44),.25)
    for(const u of [.26,.73])pole(ink,hook(.48,.44),hook(u,.53),.2)
    const half=B*.39
    function panel(color,h,z,width,height){
      const edge=(v,u)=>[side*(half*(.983+.017*(v-.91)/(y-1.87))+.025),v,u]
      const a=z-side*width/2,b=z+side*width/2
      quad(color,edge(h,a),edge(h+height,a),edge(h+height,b),edge(h,b))
    }
    for(const z of [-.274*L,.284*L])for(let j=0;j<5;j++)
      panel(0xc9cabb,1.14+.26*j,z,j%2?.25:.5,.094)
    for(const t of [-.225,-.181,-.061,.125,.15,.231]){
      panel(ink,y-1.72,L*t,2.48,.48)
      panel(0x95a3a2,y-1.24,L*t,2.48,.1)
    }
  }
  // Pack small fittings after the continuous silhouette. The existing
  // draw range then hides fittings, fine lines and cloth in one cut.
  const detail=[]

  const contacts={Rescue:[],Tractor:[],Harrier:[]}
  function contact(name,build){
    const start=vertexCount()
    build()
    contacts[name].push([start,vertexCount()])
  }
  const tools={...primitives,gradient,contact,pole:spar,near:draw=>detail.push(draw)}
  flightDeck(tools,L,B,y)
  const {tie,aerials,launcher}=islandRig({...primitives,vertexCount},y+4.6,B*.35)
  // The parked craft are separate objects in Blender. In the game their
  // fine fittings retire with the galleries at the end of the same draw.
  const craft=[]
  function park(name,draw,x,z,yaw=0){
    const pivot=[x,y+4.6,z],ranges=[],rotors=[]
    function rotor(kind,build,fields){
      const start=vertexCount()
      build()
      rotors.push({kind,start,end:vertexCount(),...fields})
    }
    const footprint=build=>contact(name,build)
    function record(build){
      let start=vertexCount()
      const before=contacts[name].length
      build()
      // The Harrier draws its tyre patches between wheel assemblies.
      for(const [a,b] of contacts[name].slice(before)){
        if(start<a)ranges.push([start,a])
        start=b
      }
      if(vertexCount()>start)ranges.push([start,vertexCount()])
    }
    const near=build=>detail.push(()=>record(build))
    record(()=>draw({...primitives,gradient,near,rotor,footprint},...pivot,yaw))
    craft.push({name,pivot,ranges,yaw,contacts:contacts[name],rotors})
  }
  park('Rescue',deckRescue,8.7,43)
  park('Tractor',deckTug,8.7,31.9)
  park('Harrier',seaHarrier,8.42,77,-.03)
  const solid=vertexCount()
  for(const draw of detail)draw()
  for(const args of lines)rail(...args)
  pennant(quad,tie,false)
  const geometry=primitives.finish()
  const root=new T.Group()
  root.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.76})))
  root.children[0].material.defines={ABYSS_R05:1}
  const fly=pennantMotion(geometry,tie,solid)
  const spin=spinAerials(geometry,[...aerials,launcher])
  root.userData.aerials=aerials
  root.userData.launcher=launcher
  root.userData.craft=craft
  const detailDeck=flightStations(root,geometry,solid,craft)
  let last
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    const key=near?(loss?0:time):null
    if(key===last)return
    last=key
    fly(key??0,speed,storm)
    spin(key??0)
    detailDeck(near)
  }
  return root
}
