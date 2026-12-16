import {escortNumber} from './escort-paint.js'
import {escortDeck} from './escort-deck.js'
import {flightDeck} from './flight-deck.js'
import {pennant,pennantMotion} from './deck-pennant.js'

const decks=new Map([
  ['Invincible',flightDeck],
  ['Krivak I',escortDeck]
])

// Length and beam come from the game's register. The widths below are
// fractions of the beam, allowing an overhanging gallery on the carrier.
export function norwegianSurface(unit,primitives,vertexCount){
  const fit=decks.get(unit.name)
  if(!fit)return
  const {length:L,beam:B}=unit
  const {quad,pole}=primitives,lines=[]
  function spar(color,a,b,r=.055){
    if(r<.1)lines.push([color,a,b,r])
    else pole(color,a,b,r)
  }
  const flight=fit===flightDeck
  const y=flight?10:4.6
  const shell=flight?0x63777e:0x728891
  const rim=flight?0x465860:0x9cafaf
  const deck=flight?0x35464b:0x8d5b48
  const ink=0x1c3038
  const stations=[
    [-.5,.002],[-.488,.055],[-.466,.145],[-.436,.251],
    [-.4,flight?.30:.35],[-.36,flight?.36:.447],
    [-.30,flight?.39:.50],[.32,flight?.39:.50],
    [.39,flight?.34:.475],[.45,flight?.23:.38],
    [.48,flight?.21:.33],[.50,flight?.17:.29]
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
        if(!flight&&(k===6||k===8||k===9)){
          const foot=k===6?0x485e67:k===8?shell:0x546b73
          const lip=k===8?0x536870:color
          const side=(a,b,c,d)=>{
            primitives.gradient([a,foot],[b,lip],[c,lip])
            primitives.gradient([a,foot],[c,lip],[d,foot])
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
  if(!flight){
    escortNumber(primitives,rows[5],rows[6])
    for(const s of [-1,1]){
      let last
      for(const [z,b] of stations){
        const rise=1.48*Math.max(0,(-z-.30)*5)**1.5
        const next=[s*b*B,y+.87+rise,z*L]
        if(last){
          // The forecastle bulwark rises above the flat work deck.
          if(last[1]>y+.87){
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
  }
  // Set paint directly against the raked midship side, with the opening
  // and its upper reflection in separate bands to avoid coplanar faces.
  for(const side of [-1,1]){
    const half=B*(flight?.39:.5)
    function panel(color,h,z,width,height){
      const edge=(v,u)=>[side*(half*(.983+.017*(v-.91)/(y-1.87))+.025),v,u]
      const a=z-side*width/2,b=z+side*width/2
      quad(color,edge(h,a),edge(h+height,a),edge(h+height,b),edge(h,b))
    }
    for(const z of [-.274*L,.284*L])for(let j=0;j<5;j++)
      panel(0xc9cabb,1.14+.26*j,z,j%2?.25:.5,.094)
    for(const t of (flight?[-.225,-.181,-.061,.125,.15,.231]:[-.19,.032,.156,.186])){
      panel(ink,y-1.72,L*t,flight?2.48:1.42,.48)
      panel(0x95a3a2,y-1.24,L*t,flight?2.48:1.42,.1)
    }
  }
  // Pack small fittings after the continuous silhouette. The existing
  // draw range then hides fittings, fine lines and cloth in one cut.
  const detail=[]
  const tie=fit({...primitives,pole:spar,near:draw=>detail.push(draw)},L,B,y)
  const solid=vertexCount()
  for(const draw of detail)draw()
  for(const args of lines)pole(...args)
  pennant(quad,tie,!flight)
  return geometry=>{
    const fly=pennantMotion(geometry,tie,solid)
    fly(0,0,0)
    return fly
  }
}
