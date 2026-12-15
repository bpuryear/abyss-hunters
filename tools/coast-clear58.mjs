import {coasts} from '../coasts.js'
import {centers} from '../centers.js'

const size=2000
const charts=coasts.map(rings=>{
  const edges=[],rows=new Map()
  for(const ring of rings){
    for(let i=1;i<ring.length;i++){
      const x=Math.round(ring[i-1][0]*1000),y=Math.round(ring[i-1][1]*1000)
      const u=Math.round(ring[i][0]*1000),v=Math.round(ring[i][1]*1000)
      const dx=u-x,dy=v-y
      if(!dx&&!dy)continue
      const edge={x,y,v,dx,dy,length2:dx*dx+dy*dy}
      edges.push(edge)
      for(let row=Math.floor(Math.min(y,v)/size);row<=Math.floor(Math.max(y,v)/size);row++){
        if(!rows.has(row))rows.set(row,[])
        rows.get(row).push(edge)
      }
    }
  }
  return {edges,rows,cells:new Map()}
})

function distance2(e,x,y){
  const a=x-e.x,b=y-e.y
  const t=Math.max(0,Math.min(1,(a*e.dx+b*e.dy)/e.length2))
  const dx=a-t*e.dx,dy=b-t*e.dy
  return dx*dx+dy*dy
}

function nearest2(edges,x,y){
  let best=Infinity
  for(const e of edges)best=Math.min(best,distance2(e,x,y))
  return best
}

// Exact distance to the game's clipped planning polygons, in metres.
// The exterior land rings are disjoint. Only query within the surveyed chart.
export function coastClearance(s,x,y){
  const {c,index}=s.battle
  const [east,north]=centers[c.region][index]
  x+=east*1000
  y+=north*1000
  const {edges,rows,cells}=charts[c.region]
  const row=Math.floor(y/size),col=Math.floor(x/size)
  let inside=false
  for(const e of rows.get(row)??[]){
    if((e.y>y)!==(e.v>y)&&x<e.x+(y-e.y)*e.dx/e.dy)inside=!inside
  }
  const key=row*1024+col
  let candidates=cells.get(key)
  if(!candidates){
    // Across a cell, two distances can close by at most twice its radius.
    const cx=(col+.5)*size,cy=(row+.5)*size
    const limit=Math.sqrt(nearest2(edges,cx,cy))+size*Math.SQRT2
    candidates=edges.filter(e=>distance2(e,cx,cy)<=limit*limit)
    cells.set(key,candidates)
  }
  const d=Math.sqrt(nearest2(candidates,x,y))
  return inside&&d>0?-d:d
}
