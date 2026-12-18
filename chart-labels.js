// A line can cross a long label near either end, far from its centre.
function crosses(x,y,dx,dy,left,top,right,bottom){
  let lo=0,hi=1
  if(dx){
    const a=(left-x)/dx,b=(right-x)/dx
    lo=Math.max(lo,Math.min(a,b))
    hi=Math.min(hi,Math.max(a,b))
  }else if(x<left||x>right)return false
  if(dy){
    const a=(top-y)/dy,b=(bottom-y)/dy
    lo=Math.max(lo,Math.min(a,b))
    hi=Math.min(hi,Math.max(a,b))
  }else if(y<top||y>bottom)return false
  return lo<=hi
}

// Only score the visible stroke, excluding the gap at each endpoint.
function leader({x,y,start=12},dx,dy){
  const length=Math.hypot(dx,dy)
  if(length<=start+5)return
  const u=dx/length,v=dy/length
  return {x:x+u*start,y:y+v*start,endX:x+dx-u*3,endY:y+dy-v*3,outlined:length-start-3>=20}
}

function straddles(a,b){
  const dx=a.endX-a.x,dy=a.endY-a.y
  return (dx*(b.y-a.y)-dy*(b.x-a.x))*(dx*(b.endY-a.y)-dy*(b.endX-a.x))<=0
}

function intersect(a,b){
  return Math.max(a.x,a.endX)>=Math.min(b.x,b.endX)&&Math.max(b.x,b.endX)>=Math.min(a.x,a.endX)&&
    Math.max(a.y,a.endY)>=Math.min(b.y,b.endY)&&Math.max(b.y,b.endY)>=Math.min(a.y,a.endY)&&
    straddles(a,b)&&straddles(b,a)
}

// The 19px label reservation surrounds a smaller glyph and a heading tick.
function nearMarker({x,y,heading},a,b,dx,dy){
  const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
  if((x-a-t*dx)**2+(y-b-t*dy)**2<14**2)return true
  if(heading==null)return false
  const angle=heading*Math.PI/180
  return intersect({x:a,y:b,endX:a+dx,endY:b+dy},{x,y,endX:x+24*Math.sin(angle),endY:y-24*Math.cos(angle)})
}

// A line can reach a different point on the same edge without moving a name.
function separateLeaders(placed,blocks){
  for(const p of placed){
    if(!p.line||!placed.some(q=>q!==p&&q.line&&intersect(p.line,q.line)))continue
    const {x,y}=p.item,dy=p.endY-y
    if(Math.abs(dy)<32)continue
    // Try either direction at one row pitch, keeping a visible approach angle.
    for(let n=1;n<=16;n++){
      const shift=Math.ceil(n/2)*24*(n%2?1:-1)
      const end=p.endX+shift,dx=end-x
      if(end<p.left||end>p.right||Math.abs(dx)>3*Math.abs(dy))continue
      const line=leader(p.item,dx,dy)
      if(!line||placed.some(q=>q!==p&&(
        q.line&&intersect(line,q.line)||crosses(x,y,dx,dy,q.left-4,q.top-5,q.right+4,q.bottom+5))))continue
      if(blocks.some(b=>{
        if(b.marker)return (b.marker.x!==x||b.marker.y!==y)&&nearMarker(b.marker,x,y,dx,dy)
        if(!b.opaque&&x===(b.left+b.right)/2&&y===(b.top+b.bottom)/2)return false
        return crosses(x,y,dx,dy,b.left,b.top,b.right,b.bottom)
      }))continue
      // Leave space for the text outline even on a diagonal approach.
      line.endX=end-4*dx/Math.abs(dy)
      line.endY=p.endY-4*Math.sign(dy)
      p.line=line
      break
    }
  }
}

// Work entirely in CSS pixels. Each chart frame starts with symbols and
// furniture reserved, then allocates captions in priority order.
export function placeLabels(items,blocks,w,h){
  const used=blocks.slice()
  const placements=[]
  for(const item of items){
    const {x,y,width,height=20,gap=27,side=1}=item
    if(x<0||y<0||x>w||y>h)continue
    // Never draw a leader from a symbol concealed by the inset ruler.
    if(!item.required&&blocks.some(b=>b.opaque&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom))continue
    const half=height/2
    let best,score=Infinity
    function tryAt(left,cy,cost){
      // Retain a stationary caption when safe. If blocked, prefer the
      // closest readable slot over crossing to the opposite side.
      if(item.slot?.dx!=null)cost+=Math.hypot(left-x-item.slot.dx,cy-y-item.slot.dy)*1.5
      if(cost>=score)return
      const right=left+width,top=cy-half,bottom=cy+half
      if(left<34||right>w-6||top<32||bottom>h-47)return
      if(left<128&&top<132||left<170&&bottom>h-91)return
      for(const b of used){
        if(left>=b.right+5||right<=b.left-5)continue
        // Two single-row captions have 24px pointer targets around 20px of text.
        const gap=item.hit&&b.item?.hit&&height===20&&b.item.height===20?4:2
        if(top<b.bottom+gap&&bottom>b.top-gap)return
      }
      const endX=Math.max(left,Math.min(right,x)),endY=Math.max(top,Math.min(bottom,y))
      const dx=endX-x,dy=endY-y
      const line=leader(item,dx,dy)
      // Protect both directions, including an earlier line behind this new text.
      // A blocked slot must lose its reuse bonus, but keep it as a last resort.
      for(const b of placements){
        if(crosses(x,y,dx,dy,b.left-2,b.top-3,b.right+2,b.bottom+3)||
           crosses(b.item.x,b.item.y,b.endX-b.item.x,b.endY-b.item.y,left-2,top-3,right+2,bottom+3))cost+=2000
        // A new name can switch sides. For a moving one prefer a small
        // correction over losing its slot or paying the 16px side change.
        if(line&&b.line&&intersect(line,b.line))cost+=item.slot?.dx==null?48:12
      }
      // Keep the lighter penalty for crossing a symbol.
      for(const b of blocks){
        if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)continue
        const t=((b.left+b.right-2*x)*dx+(b.top+b.bottom-2*y)*dy)/(2*(dx*dx+dy*dy))
        if(t<=0||t>=1)continue
        const u=x+t*dx,v=y+t*dy
        if(u>b.left-2&&u<b.right+2&&v>b.top-2&&v<b.bottom+2)cost+=58
      }
      if(cost>=score)return
      score=cost
      best={item,line,left,right,top,bottom,cy,endX,endY}
    }
    if(item.slot?.dx!=null){
      const left=x+item.slot.dx,cy=y+item.slot.dy
      tryAt(left,cy,-100)
      // Try a fraction of the 24px row pitch before switching rows.
      if(score>=0){
        for(const delta of [-6,6,-12,12,-18,18]){
          tryAt(left,cy+delta,0)
          tryAt(left+delta,cy,0)
        }
      }
    }
    if(item.vertical)tryAt(x-width/2,y+item.vertical,0)
    for(const extra of item.slot?[0,16,32,48,78,126,180]:[0,36,78,126,180]){
      if(extra>=score)break
      for(const dir of [side,-side]){
        // A long name can miss the margin by less than its leader gap.
        // Try the edge on that same side. The symbol and text checks still
        // apply, so a tight fit may need a row above or below the marker.
        const ideal=dir>0?x+gap+extra:x-gap-extra-width
        const edge=Math.max(34,Math.min(w-6-width,ideal))
        const left=!extra&&Math.abs(edge-ideal)<gap?edge:ideal
        for(const dy of [0,-24,24,-48,48,-72,72,-96,96,-120,120,-144,144]){
          const cost=Math.abs(dy)+extra+(dir===side?1:17)
          if(cost>=score)break
          tryAt(left,y+dy,cost)
        }
      }
      if(best&&score<50)break
    }
    // Check directly above and below before dropping a name, even on the first frame.
    if(!best&&item.slot){
      for(const left of [x-width/2,x,x-width]){
        for(let cy=32+half;cy<=h-47-half;cy+=6)tryAt(left,cy,Math.abs(cy-y))
      }
    }
    // A two-line group report can fit between ordinary row candidates.
    // Only scan the gaps when the cheap placements have all failed.
    if(!best&&item.required){
      for(let cy=32+half;cy<=h-47-half;cy+=6){
        for(let left=34;left<=w-6-width;left+=8)
          tryAt(left,cy,Math.hypot(left+width/2-x,cy-y))
      }
    }
    if(!best)continue
    if(item.slot)Object.assign(item.slot,{dx:best.left-x,dy:best.cy-y})
    placements.push(best)
    used.push(best)
  }
  return placements
}

// Merge connected clusters of overlapping small symbols. Keep every original
// hit at its public position so the player can click either the count or a mark.
export function groupMarkers(notes,w,h,font){
  const candidates=notes.filter(n=>n.hit?.id&&!n.hit.grouped&&n.x>=0&&n.x<w&&n.y>=0&&n.y<h)
  const grouped=new Set()
  for(const first of candidates){
    if(grouped.has(first))continue
    const cluster=[first]
    for(const a of cluster)for(const b of candidates){
      if(grouped.has(b)||cluster.includes(b))continue
      if((a.x-b.x)**2+(a.y-b.y)**2<14**2)cluster.push(b)
    }
    if(cluster.length<2)continue
    const ids=cluster.map(n=>n.hit.id)
    for(const n of cluster){
      n.hit.ids=ids
      if(n!==first)grouped.add(n)
    }
    const lines=[[ids.length+' names',font]]
    // A selected escort can share the impact marker with a confirmed loss.
    // Preserve the public wreck caption even when the group hides other names.
    for(const n of cluster){
      if(n.namedWreck)lines.push(...n.lines.map(([text,font])=>[text,font,n.color]))
      else if(n===first&&n.priority<=2)lines.push(...n.lines)
    }
    Object.assign(first,{lines,count:true,required:true,color:'#92e9cf'})
  }
  return grouped.size?notes.filter(n=>!grouped.has(n)):notes
}

export function paintLabels(c,items,blocks,w,h){
  c.save()
  c.textAlign='left'
  for(const item of items){
    item.width=0
    for(const [text,font] of item.lines){
      c.font=font
      item.width=Math.max(item.width,c.measureText(text).width)
    }
    item.height=item.lines.length*18+2
    if(item.count){item.width+=16;item.height+=12}
  }
  const placed=placeLabels(items,blocks,w,h)
  separateLeaders(placed,blocks)
  for(const {item,line} of placed){
    if(!line)continue
    const {color}=item
    const outlined=item.outlineLeader||line.outlined
    c.beginPath()
    const dx=line.endX-line.x,dy=line.endY-line.y
    const length=Math.hypot(dx,dy)
    // Leave air at both ends of a fork without moving the caption or its hit
    // area. Even a short tick retains at least three quarters of its length.
    const trim=Math.min(.15,6/length),inset=Math.min(.1,2/length)
    c.moveTo(line.x+dx*inset,line.y+dy*inset)
    c.lineTo(line.endX-dx*trim,line.endY-dy*trim)
    if(outlined){
      c.lineWidth=3.5
      c.strokeStyle='#081619'
      c.stroke()
    }
    c.lineWidth=outlined?1.5:1
    c.strokeStyle=outlined?color:color+'cc'
    c.stroke()
  }
  c.lineJoin='round'
  c.strokeStyle='#132326'
  c.lineWidth=4
  for(const {item,left,right,cy,top} of placed){
    if(item.hit)Object.assign(item.hit,{l:left,r:right,ly:cy,hitHeight:Math.max(12,item.height/2)})
    if(item.count){
      c.save()
      c.fillStyle='#091923'
      c.fillRect(left,top,item.width,item.height)
      c.lineWidth=1
      c.strokeStyle=item.color
      c.strokeRect(left+.5,top+.5,item.width-1,item.height-1)
      c.restore()
    }
    for(const [i,[text,font,color]] of item.lines.entries()){
      c.font=font
      const row=top+15+i*18+(item.count?6:0)
      const x=left+(item.count?8:0)
      // The first report follows the count in a group. Leave the count and
      // adjacent wrecks alone, even if they share this caption's hit area.
      if(item.highlight&&i===(item.count?1:0)){
        c.fillStyle=item.highlight
        const width=item.count?c.measureText(text).width:item.width
        c.fillRect(x-2,row-14,width+4,18)
        c.fillStyle='#091923'
      }else{
        c.fillStyle=color||item.color
        c.strokeText(text,x,row)
      }
      c.fillText(text,x,row)
    }
  }
  c.restore()
}
