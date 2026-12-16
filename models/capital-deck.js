import {capitalBridge} from './capital-bridge.js'
import {capitalStacks} from './capital-stacks.js'
import {pennant,pennantMotion} from './pennant.js'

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
  if(i===7){
    // Paired slashes are a fictional house mark shared by both sides.
    for(const t of [.39,.54]){
      strip(slate,t-.034,.034,.24,.62,-.15)
      strip(chalk,t,.084,.24,.62,-.15)
    }
  }
  if(i===5||i===18){
    for(let j=0;j<7;j++)strip(chalk,.62,j%2?.044:.077,.055+j*.047,.018)
  }
  if(i===4||i===19){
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
    const wood=[0x938471,0x948572,0x968773,0x90816e]
    // Narrow plank runs span the width with a darker steel margin.
    const n=26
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

function outfit({block,pole,quad,tri}){
  const y=deckY
  // Faceted low deckhouses with sloped weather covers and shadow reveals.
  function shelter(z,base,r,sign){
    const corners=[[-.67,-1],[.67,-1],[1,-.55],[1,.59],[.63,.96],[-.63,.96],[-1,.59],[-1,-.55]]
    const ring=(h,f,bias=0)=>corners.map(([u,v])=>[sign*r*u*f,base+h,z+sign*(v*r*1.1*f+bias)])
    if(base===y){
      const inner=ring(.03,1.085),outer=ring(.03,1.165)
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        quad(0x60594f,inner[i],inner[j],outer[j],outer[i])
      }
    }
    let prev=ring(0,1.09)
    for(const [h,f,bias,col] of [[.52,1.09,0,slate],[.78,1,0,edge],[1.09,1,0,ink],
      [1.36,1.04,0,steel],[4.46,.95,.29,0x829198],[4.63,.96,.30,slate],
      [4.76,.96,.32,edge],[5.85,.82,.64,edge],[6,.82,.64,slate]]){
      const next=ring(h,f,bias)
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        quad(col,prev[i],next[i],next[j],prev[j])
        if(h===4.46&&(i===2||i===6)){
          const point=(t,d)=>{
            const p=lerp(lerp(prev[i],prev[j],t),lerp(next[i],next[j],t),d)
            p[0]+=Math.sign(p[0])*.045
            return p
          }
          for(let k=0;k<5;k++){
            const bottom=.46+.067*k
            quad(ink,point(.19,bottom),point(.19,bottom+.036),
              point(.45,bottom+.036),point(.45,bottom))
          }
          for(const t of [.67,.76])pole(edge,point(t,.12),point(t,1),.061)
          for(let k=0;k<8;k++)pole(slate,point(.67,.16+.11*k),point(.76,.16+.11*k),.048)
        }
      }
      prev=next
    }
    for(let i=2;i<8;i++)tri(slate,prev[0],prev[i],prev[i-1])
    for(const s of [-1,1]){
      block(ink,s*2.7,base+6,z+.42*sign,2.46,.1,1.95,.27)
      block(steel,s*2.7,base+6.1,z+.42*sign,2.28,.22,1.77,.21)
      for(const u of [-1,1])
        pole(edge,[s*2.7+u*.87,base+6.32,z-.1],[s*2.7+u*.87,base+6.32,z+.1],.063)
    }
  }
  block(slate,0,y,-53.1,17.1,2.86,26.6,4.1)
  block(steel,0,y+2.86,-53.1,17.36,.36,26.8,4.2)
  shelter(-76.5,y,7.15,1)
  shelter(-56,y+3.22,7.41,1)
  shelter(65,y,7.63,-1)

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
      block(ink,x*s,y,z,1.26,.17,2.45,.22)
      for(const d of [-.62,.62]){
        pole(slate,[x*s,y+.17,z+d],[x*s,y+.77,z+d],.29)
        pole(edge,[x*s,y+.77,z+d],[x*s,y+.92,z+d],.38)
      }
    }
    for(const [x,z] of [[7.5,-87],[9.7,-58],[9.8,70],[6.8,81],[3.5,126]]){
      paint(0x60594f,x*s,z,3.14,4.58,.028)
      block(slate,x*s,y,z,2.4,1.28,3.84,.25)
      block(edge,x*s,y+1.28,z,2.61,.19,4.02,.26)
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

export function capitalDeck(primitives,vertexCount){
  const lines=[]
  const tools={...primitives,pole:(col,a,b,r=.055)=>{
    if(r<.10)lines.push([col,a,b,r])
    else primitives.pole(col,a,b,r)
  }}
  plating(tools)
  outfit(tools)
  const tie=capitalBridge(tools,deckY)
  capitalStacks(tools,deckY)
  const solid=vertexCount()
  for(const args of lines)primitives.pole(...args)
  pennant(primitives.quad,tie,true)
  return geometry=>{
    const fly=pennantMotion(geometry,tie,solid)
    fly(0,0,0)
    return fly
  }
}
