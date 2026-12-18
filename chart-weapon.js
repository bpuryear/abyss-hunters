// North is up on the plot. Keep the glyph in CSS pixels at every chart scale.
const deep='#091920'
const tint=t=>t.type==='vls'?'#ffb16b':'#74e7ff'

export function weaponTrail(c,t,X,Y){
  // The impact ring replaces the live course. A line back to the launch
  // point can look like a range line to a newly selected nearby contact.
  if(t.impact)return
  const x=X(t.x),y=Y(t.y),a=X(t.from.x),b=Y(t.from.y)
  c.save()
  c.lineCap='round'
  c.setLineDash([4,6])
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(X(t.to.x),Y(t.to.y))
  c.lineWidth=1.5
  c.strokeStyle=tint(t)
  c.stroke()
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
  const x=X(t.x),y=Y(t.y)
  // Keep the centre on the course. Open up the symbol over a hull.
  let arrow=1
  if(!t.impact&&ownX!=null){
    const gap=Math.min(Math.hypot(x-ownX,y-ownY),Math.hypot(x-X(t.to.x),y-Y(t.to.y)))
    arrow=Math.max(0,Math.min(1,(gap-(mini?15:24))/(mini?10:14)))
  }
  c.save()
  c.translate(x,y)
  if(mini)c.scale(.75,.75)
  c.setLineDash([])
  if(arrow<1){
    c.globalAlpha=1-arrow
    c.beginPath()
    c.arc(0,0,6,0,Math.PI*2)
    outline(c,color)
    c.globalAlpha=arrow
  }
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
  }else if(arrow>0){
    c.rotate(t.heading*Math.PI/180)
    c.moveTo(0,-11)
    c.lineTo(missile?8:4,8)
    c.lineTo(0,5)
    c.lineTo(missile?-8:-4,8)
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  if(arrow>0)outline(c,t.impact?'#ffe1a0':color)
  c.restore()
  const name=missile?'VLS':'TORPEDO'
  const status=t.impact?'IMPACT':'Estimate · Report in '+Math.ceil(-t.age)+' s'
  return {x,y,color,text:name+' · '+status,radius:t.impact?36:14}
}

function outline(c,color){
  c.strokeStyle=deep
  c.lineWidth=4
  c.stroke()
  c.strokeStyle=color
  c.lineWidth=2
  c.stroke()
}
