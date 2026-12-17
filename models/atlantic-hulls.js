import {oberonBridge} from './oberon-bridge.js'
import {victorBridge} from './victor-bridge.js'

// Spend rings on the bow where the silhouette turns quickly. Preserve the
// original shoulder stations and the two full-width rings used for paint.
export function atlanticStations({name}){
  if(name==='Victor III')return [
    [-.5,.01],[-.49965,.12],[-.49855,.24],[-.4967,.355],[-.494,.47],
    [-.4903,.565],[-.4857,.647],[-.481,.715],[-.476,.77],
    [-.468,.833],[-.458,.885],[-.445,.93],[-.427,.973],[-.408,.993],[-.385,1],
    [.165,1],[.275,.93],[.38,.71],[.455,.38],[.5,.051]
  ]
  if(name==='Oberon')return [
    [-.487,.01],[-.4867,.063],[-.4858,.123],[-.4845,.19],[-.4828,.26],
    [-.48,.34],[-.475,.444],[-.465,.555],[-.449,.66],
    [-.432,.743],[-.412,.818],[-.39,.88],[-.358,.938],[-.316,.982],[-.265,1],
    [.19,1],[.292,.9],[.375,.69],[.46,.31],[.5,.11]
  ]
}

export function atlanticCasing({block,quad,tri,closeOnly,loft},{name,beam:B,length:L}){
  const broad=name==='Victor III',y=B/2
  const coal=0x111c21,steel=broad?0x37464c:0x435152
  const rim=broad?0x536167:0x646f69,wall=broad?0x29353c:0x354244
  const deck=broad?.23:.72

  // A deep skirt buries the joins in the curved plating. Roll the light
  // over the shoulder and leave the top walk a dull charcoal.
  const spine=broad?
    [[-.433,-.5,.045],[-.372,.12,.119],[-.238,deck,.154],[.16,deck,.154],[.26,.04,.11],[.335,-1.27,.038]]:
    [[-.471,-2.3,.05],[-.438,-.65,.106],[-.402,.24,.175],[-.312,deck,.21],[.218,deck,.21],[.298,.47,.176],[.339,-.04,.132],[.398,-1.94,.046]]
  let previous
  for(const [z,h,w] of spine){
    const edge=[[1,-1.35],[1,-.31],[.97,-.16],[.84,-.045],[.72,0]]
    const row=edge.concat(edge.slice().reverse().map(([x,v])=>[-x,v]))
      .map(([x,v])=>[x*w*B,y+h+v,z*L])
    if(previous)for(let i=0;i<9;i++){
      const paint=[wall,coal,steel,wall,coal][Math.min(i,8-i)]
      quad(paint,previous[i],previous[i+1],row[i+1],row[i])
    }
    previous=row
  }
  closeOnly(()=>{
    for(const z of broad?[-.299,.065,.129]:[-.274,-.203,.091,.174]){
      // Foremost panel on the swept casing sits on the sloped section.
      const h=broad&&z<-.238?deck-.05:deck
      block(steel,0,y+h-.055,z*L,1.53,.113,2.02,.48)
      block(wall,0,y+h+.058,z*L,1.27,.042,1.77,.39)
    }
    // Broken runs of dark inset paint on the tall casing.
    if(!broad)for(const side of [-1,1]){
      for(let i=0;i<21;i++){
        if([3,7,8,14,19].includes(i))continue
        const x=side*(.21*B+.024),z=L*(-.29+i*.024),w=i%3===0?.29:.58
        const corners=[[x,y+.08,z-w],[x,y+.29,z-w],[x,y+.29,z+w],[x,y+.08,z+w]]
        quad(coal,...(side>0?corners:corners.reverse()))
        const end=z+w*.69
        const streak=[[x,y+.08,end],[x,y+.08,end-.098],[x,y-.21+(i%4)*.07,end-.04]]
        tri(0x253133,...(side>0?streak:streak.reverse()))
      }
    }
  })

  // Each course gives height over the walk, half-width, and the two
  // ends of the outline. Rake the long blue sail into the deck or
  // carry the green one nearly upright to its projecting eyebrow.
  const courses=broad?[
    [-1.04,2.39,-.254,.029],[.34,2.16,-.239,.014,steel],
    [.89,1.85,-.225,-.008,wall],[3.93,1.67,-.211,-.048,wall],
    [4.06,1.69,-.21,-.051,rim],[4.65,1.65,-.204,-.059,coal],
    [4.86,1.57,-.202,-.063,steel],[5.07,1.31,-.194,-.073,rim]
  ]:[
    [-.36,1.66,-.152,.055],[.43,1.62,-.142,.044,steel],
    [.69,1.43,-.139,.04,coal],[4.91,1.37,-.134,.033,wall],
    [5.17,1.4,-.135,.032,steel],[5.29,1.42,-.136,.032,rim],
    [6.03,1.42,-.136,.031,0x202d31],[6.19,1.46,-.138,.03,rim],
    [6.45,1.37,-.136,.028,wall]
  ]
  const edge=broad?
    [[.19,0],[.61,.022],[.9,.072],[1,.164],[1,.5],[.88,.705],[.64,.868],[.37,.962],[.13,1]]:
    [[.32,0],[.71,.021],[.94,.066],[1,.123],[1,.662],[.84,.863],[.56,.966],[.31,1]]
  const outline=edge.concat(edge.slice().reverse().map(([x,t])=>[-x,t]))
  const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  let lower
  for(const [height,width,fore,aft,paint] of courses){
    const upper=outline.map(([x,t])=>[x*width,y+deck+height,L*(fore+(aft-fore)*t)])
    if(lower)for(let i=0;i<outline.length;i++){
      const j=(i+1)%outline.length
      const a=lower[i],b=upper[i],c=upper[j],d=lower[j]
      const face=Math.min(i,outline.length-2-i)
      // Recessed apertures on the Soviet fin. The Canadian sail
      // has continuous plating with a projecting light on each side.
      if(broad&&height===3.93&&face===3){
        const [lo,hi,end,start]=i===3?[a,b,c,d]:[d,c,b,a]
        const point=(u,t)=>blend(blend(lo,start,u),blend(hi,end,u),t)
        const band=(color,u,v,t,w)=>{
          const corners=[point(u,t),point(u,w),point(v,w),point(v,t)]
          quad(color,...(i===3?corners:corners.reverse()))
        }
        band(paint,0,1,0,.62)
        band(paint,0,1,.88,1)
        let last=0
        for(const stop of [.17,.23,.31,.37,.83,.89,1]){
          band(last===.17||last===.31||last===.83?0x0e181c:paint,last,stop,.62,.88)
          last=stop
        }
      }else quad(paint,a,b,c,d)
    }
    lower=upper
  }
  for(let i=1;i<lower.length-1;i++)tri(coal,lower[0],lower[i+1],lower[i])
  if(!broad)closeOnly(()=>{
    for(const s of [-1,1]){
      block(coal,s*1.42,y+deck+3.3,-.079*L,.25,.55,.78,.1)
      block(s<0?0x85443a:0x356353,s*1.565,y+deck+3.37,-.079*L,.056,.35,.57)
      block(rim,s*1.47,y+deck+3.85,-.079*L,.34,.064,.87,.09)
    }
  })
  const crown=broad?victorBridge:oberonBridge
  crown({block,quad,tri,closeOnly,loft},{beam:B,length:L})
}

// K-324, 1983. Keep the upper fairing in both index ranges. The nose
// is blunt and the tapered end overhangs the rudder towards the stern.
export function victorFairing({tri,smooth},{beam,length}){
  const axis=.85*beam,slate=0x344248,seam=0x263338
  // Axial fraction, radius in metres and paint for the preceding span.
  const profile=[
    [.378,0],[.379,.53,slate],[.382,.94,slate],[.389,1.25,slate],
    [.402,1.41,slate],[.416,1.4,slate],[.417,1.39,seam],
    [.436,1.17,slate],[.46,.74,slate],[.472,.47,slate],
    [.475,.39,seam],[.477,.32,seam]
  ]
  const sides=12
  let last
  for(const [k,[z,r,paint]] of profile.entries()){
    const [za,ra]=profile[Math.max(0,k-1)]
    const [zb,rb]=profile[Math.min(k+1,profile.length-1)]
    const slope=(ra-rb)/((zb-za)*length)
    const scale=1/Math.hypot(1,slope)
    const ring=Array.from({length:sides},(_,i)=>{
      const a=i*2*Math.PI/sides,x=Math.cos(a),y=Math.sin(a)
      return {p:[r*x,axis+r*y,z*length],n:r?{x:x*scale,y:y*scale,z:slope*scale}:{x:0,y:0,z:-1}}
    })
    function facet(a,b,c){
      tri(paint,a.p,b.p,c.p)
      smooth.push(a.n,b.n,c.n)
    }
    if(last)for(let i=0;i<sides;i++){
      const j=(i+1)%sides
      if(ra)facet(last[i],last[j],ring[j])
      facet(ring[j],ring[i],last[i])
    }
    last=ring
  }
  // Keep the dark circular end face flat, separate from the rolled flank.
  for(let i=1;i<sides-1;i++)tri(0x151f24,last[0].p,last[i].p,last[i+1].p)
}

// Tapered edges replace the shared rectangular tail silhouette.
export function atlanticTail({quad,tri},{name,beam:B,length:L}){
  const swept=name==='Victor III'
  for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const upper=swept&&y>0
    const span=B*(upper?.8:x?.675:y>0?.59:.55)
    const section=(r,fore,aft,w)=>{
      const profile=[[0,0],[.68,.04],[1,.22],[.44,.77],[.1,1],[-.1,1],[-.44,.77],[-1,.22],[-.68,.04]]
      return profile.map(([u,t])=>[r*x-y*u*w,r*y+x*u*w,L*(fore+(aft-fore)*t)])
    }
    // The upright carries the pod. Bury its crown inside the housing,
    // leaving clear water below both overhangs.
    const rows=upper?[
      [.9,.401,.448,.32,0x37464c],
      [.95,.401,.448,.31,0x303d43],
      [1,.402,.445,.28,0x263339]
    ]:[
      [.9,swept?.397:.374,.448,.16,0x2c393f],
      [.95,swept?.401:.376,.448,.15,swept?0x39494f:0x52646b],
      [1,swept?.408:.38,.445,.1,0x263339]
    ]
    let last=section(.11*B,upper?.38:swept?.344:.355,.453,B*(x?.031:.054))
    for(const [r,fore,aft,w,paint] of rows){
      const row=section(span*r,fore,aft,w)
      for(let i=0;i<row.length;i++){
        const j=(i+1)%row.length
        quad(paint,last[i],last[j],row[j],row[i])
      }
      last=row
    }
    for(let i=1;i<last.length-1;i++)tri(0x384548,last[0],last[i],last[i+1])
  }
}
