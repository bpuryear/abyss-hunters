// North is up on the plot. Keep the glyph in CSS pixels at every chart scale.
const deep='#091920'
const tint=t=>t.type==='vls'?'#ffb16b':'#74e7ff'

export function weaponTrail(c,t,X,Y){
  const x=X(t.x),y=Y(t.y),a=X(t.from.x),b=Y(t.from.y)
  c.save()
  c.lineCap='round'
  c.setLineDash([4,6])
  if(!t.impact){
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(X(t.to.x),Y(t.to.y))
    c.lineWidth=1.5
    c.strokeStyle=tint(t)
    c.stroke()
  }
  c.setLineDash([])
  c.beginPath()
  c.moveTo(a,b)
  c.lineTo(x,y)
  c.lineWidth=4
  c.strokeStyle=deep
  c.stroke()
  c.lineWidth=2
  c.strokeStyle=tint(t)
  c.stroke()
  c.beginPath()
  c.arc(a,b,4,0,Math.PI*2)
  c.fillStyle=deep
  c.fill()
  c.stroke()
  c.restore()
}

export function weaponMarker(c,t,X,Y,mini,ownX,ownY){
  const missile=t.type==='vls',color=tint(t)
  const px=X(t.x),py=Y(t.y)
  let x=px,y=py
  c.save()
  // Keep the actual trail endpoint fixed. While symbols would overlap,
  // carry the directional glyph on a short leader beside the track.
  if(!t.impact&&ownX!=null){
    const gap=Math.min(Math.hypot(px-ownX,py-ownY),Math.hypot(px-X(t.to.x),py-Y(t.to.y)))
    const offset=Math.min(mini?22:34,2*((mini?25:38)-gap))
    if(offset>0){
      const a=t.heading*Math.PI/180
      x+=offset*Math.cos(a)
      y+=offset*Math.sin(a)
      c.beginPath()
      c.moveTo(px,py)
      c.lineTo(x,y)
      c.lineWidth=1
      c.strokeStyle=color
      c.stroke()
    }
  }
  c.translate(x,y)
  if(mini)c.scale(.75,.75)
  c.setLineDash([])
  c.beginPath()
  if(t.impact){
    // Leave the damaged ship or wreck visible through the centre.
    const radius=15+11*Math.min(1,t.age/2)
    c.arc(0,0,radius,0,Math.PI*2)
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4)
      c.moveTo(0,radius+3)
      c.lineTo(0,radius+(missile&&i%2===0?12:7))
    }
  }else{
    c.rotate(t.heading*Math.PI/180)
    c.moveTo(0,-11)
    c.lineTo(missile?8:4,8)
    c.lineTo(0,5)
    c.lineTo(missile?-8:-4,8)
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  c.strokeStyle=deep
  c.lineWidth=4
  c.stroke()
  c.strokeStyle=t.impact?'#ffe1a0':color
  c.lineWidth=2
  c.stroke()
  c.restore()
  const name=missile?'VLS':'TORPEDO'
  const status=t.impact?'IMPACT':Math.ceil(-t.age)+' s'
  return {x,y,color,text:name+' · '+status,radius:t.impact?36:14}
}
