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
      // Discourage leaders which cross a different symbol or caption.
      for(const b of used){
        if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)continue
        const t=((b.left+b.right-2*x)*dx+(b.top+b.bottom-2*y)*dy)/(2*(dx*dx+dy*dy))
        if(t<=0||t>=1)continue
        const u=x+t*dx,v=y+t*dy
        if(u>b.left-2&&u<b.right+2&&v>b.top-2&&v<b.bottom+2)cost+=58
      }
      if(cost>=score)return
      score=cost
      best={item,left,right,top,bottom,cy,endX,endY}
    }
    if(item.slot?.dx!=null)tryAt(x+item.slot.dx,y+item.slot.dy,-100)
    if(item.vertical)tryAt(x-width/2,y+item.vertical,0)
    for(const extra of item.slot?[0,16,32,48,78,126,180]:[0,36,78,126,180]){
      if(extra>=score)break
      for(const dir of [side,-side]){
        const left=dir>0?x+gap+extra:x-gap-extra-width
        for(const dy of [0,-24,24,-48,48,-72,72,-96,96,-120,120,-144,144]){
          const cost=Math.abs(dy)+extra+(dir===side?1:17)
          if(cost>=score)break
          tryAt(left,y+dy,cost)
        }
      }
      if(best&&score<50)break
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
  }
  const placed=placeLabels(items,blocks,w,h)
  for(const {item,endX,endY} of placed){
    const {x,y,color,start=12}=item
    const distance=Math.hypot(endX-x,endY-y)
    if(distance<=start+5)continue
    const dx=(endX-x)/distance,dy=(endY-y)/distance
    const outlined=item.outlineLeader||distance-start-3>=20
    c.beginPath()
    c.moveTo(x+dx*start,y+dy*start)
    c.lineTo(endX-dx*3,endY-dy*3)
    // Separate long runs from chart contours without outlining short ticks.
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
    for(const [i,[text,font,color]] of item.lines.entries()){
      c.font=font
      c.fillStyle=color||item.color
      const row=top+15+i*18
      c.strokeText(text,left,row)
      c.fillText(text,left,row)
    }
  }
  c.restore()
}
