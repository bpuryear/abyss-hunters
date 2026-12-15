import {reportRows} from './ledger166.js'

const papers={
  Sonar:['#0b1820','#183644','#90e4ff'],
  Radar:['#0c1917','#193b30','#a1ecb7'],
  all:['#101a1f','#243738','#b3e3dc']
}

// This chart reads only the crew's written snapshots and Sable's own position.
// Scale once against the whole written log, independent of station or cursor.
export function drawReportMap(canvas,s,station,selectedId,atTime=s.time){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  const cx=w/2,cy=h/2
  const [edge,centre,ink]=papers[station]??papers.all
  const reports=s.battle.reports166??[]
  const earlier=atTime<s.time
  const view={time:atTime,battle:{reports166:reports.filter(r=>r.time<=atTime)}}
  const span=reports.reduce((v,r)=>Math.max(v,
    Math.abs(r.x-s.x)/(cx-30),Math.abs(r.y-s.y)/(cy-50)),100)
  const metres=Math.ceil(span/25)*25
  const points=reportRows(view,station).map(r=>({
    id:r.id,x:Math.round(cx+(r.x-s.x)/metres),y:Math.round(cy-(r.y-s.y)/metres),r
  }))
  c.save()
  const paper=c.createRadialGradient(cx,cy,0,cx,cy,cx*1.12)
  paper.addColorStop(0,centre)
  paper.addColorStop(1,edge)
  c.fillStyle=paper
  c.fillRect(0,0,w,h)
  function line(a,b,x,y,color){
    c.beginPath()
    c.moveTo(a,b)
    c.lineTo(x,y)
    c.strokeStyle=color
    c.stroke()
  }
  const km=metres>175?10:5,step=km*1000/metres
  for(let i=-Math.floor(cx/step);i<=cx/step;i++){
    const x=Math.round(cx+i*step)+.5,y=Math.round(cy+i*step)+.5
    const color=ink+(i?'24':'55')
    line(x,0,x,h,color)
    line(0,y,w,y,color)
    line(x,0,x,5,ink+'82')
    line(x,h,x,h-5,ink+'82')
    line(0,y,5,y,ink+'82')
    line(w,y,w-5,y,ink+'82')
  }
  c.strokeStyle=ink+'58'
  c.strokeRect(.5,.5,w-1,h-1)
  c.textBaseline='middle'
  c.font='500 12px "IBM Plex Mono", monospace'
  c.fillStyle=ink
  c.textAlign='left'
  c.fillText((station||'All stations').toUpperCase()+'  /  REPORTS',14,19)
  c.fillText(km+' km',22+step,h-19)
  line(14,h-19.5,14+step,h-19.5,ink)
  for(const x of [14.5,14.5+step])line(x,h-24,x,h-15,ink)
  c.textAlign='right'
  c.fillText('N',w-31,19)
  c.fillText('LAST REPORTED POSITIONS',w-14,h-19)
  line(w-18.5,10,w-18.5,28,ink)
  line(w-23,18,w-18.5,10,ink)
  line(w-14,18,w-18.5,10,ink)
  c.textAlign='center'
  c.fillStyle='#a1f3d5'
  c.beginPath()
  c.arc(cx,cy,4,0,Math.PI*2)
  c.fill()
  c.strokeStyle=c.fillStyle
  c.beginPath()
  c.arc(cx,cy,8,0,Math.PI*2)
  c.stroke()
  const own=earlier?'SABLE NOW':'SABLE'
  c.fillText(own,cx,cy+21)
  if(!points.length){
    c.fillStyle='#daebe7'
    c.fillText('No reports yet',cx,cy+67)
  }

  // Reserve symbols before placing labels. Give the selected entry first pick.
  const blocks=[[cx,cy+8,c.measureText(own).width/2+7,21],...points.map(p=>[p.x,p.y,11,11])]
  const ordered=points.slice().sort((a,b)=>Number(b.id===selectedId)-Number(a.id===selectedId))
  const labels=[]
  for(const {id,x,y,r} of ordered){
    const text=r.name.toUpperCase()+(r.expired?' · EXPIRED':'')
    const half=Math.ceil(c.measureText(text).width/2)+5
    const color=r.expired?'#aebfc0':id===selectedId?'#ffd28b':ink
    for(const dy of [0,-25,25,-50,50,-75,75]){
      const top=y+dy
      if(top<43||top>h-43)continue
      const left=[x+half+14,x-half-14,x].find(px=>px-half>6&&px+half<w-6&&
        blocks.every(([u,v,a,b])=>Math.abs(px-u)>a+half||Math.abs(top-v)>b+10))
      if(left===undefined)continue
      blocks.push([left,top,half,10])
      if(dy)line(x,y,left,top,color+'80')
      labels.push({left,top,half,text,color})
      break
    }
  }
  for(const {left,top,half,text,color} of labels){
    c.fillStyle=edge
    c.fillRect(left-half,top-9,half*2,18)
    c.fillStyle=color
    c.fillText(text,left,top)
  }
  for(const {id,x,y,r} of ordered.slice().reverse()){
    const active=id===selectedId
    if(active){
      c.strokeStyle='#ffd28b'
      c.strokeRect(x-10.5,y-10.5,21,21)
    }
    c.strokeStyle=r.expired?'#aebfc0':active?'#ffd28b':ink
    c.beginPath()
    c.moveTo(x,y-7)
    c.lineTo(x+7,y)
    c.lineTo(x,y+7)
    c.lineTo(x-7,y)
    c.closePath()
    c.fillStyle=r.expired?edge:c.strokeStyle
    c.fill()
    c.stroke()
  }
  c.restore()
  return ordered.map(({id,x,y})=>({id,x,y}))
}
