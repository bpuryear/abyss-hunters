import {forecast,rendezvous,stationFor,tugClearance} from './sim.js'
export function chart(canvas, steer){
  const c=canvas.getContext('2d')
  let zoom=1,follow=false,focus={x:4100,y:2900},scale,w,h,drag
  function adjust(action){
    if(action==='reset'){zoom=1;follow=false;focus={x:4100,y:2900}}
    else if(action==='center') follow=true
    else zoom=Math.max(.5,Math.min(8,zoom*(action==='in'?1.3:1/1.3)))
  }
  canvas.onwheel=e=>{e.preventDefault();adjust(e.deltaY<0?'in':'out')}
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.offsetX,y:e.offsetY,...{start:focus}}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y
    if(Math.hypot(dx,dy)>5||drag.moved){
      drag.moved=true;follow=false
      focus={x:drag.start.x-dx/scale,y:drag.start.y+dy/scale}
    }
  }
  canvas.onpointercancel=()=>drag=null
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved)steer({x:focus.x+(e.offsetX-w/2)/scale,y:focus.y-(e.offsetY-h/2)/scale})
    drag=null
  }
  const X=x=>w/2+(x-focus.x)*scale,Y=y=>h/2-(y-focus.y)*scale
  function circle(x,y,r,line,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=line;c.stroke()
    if(fill){c.fillStyle=fill;c.fill()}
  }
  function line(x,y,a,b,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.stroke()
  }
  function label(t,x,y,color='#b5d6d4'){
    c.strokeStyle='#081e28';c.lineWidth=3;c.strokeText(t,x,y);c.lineWidth=1;c.fillStyle=color;c.fillText(t,x,y)
  }
  function draw(s){
    w=canvas.clientWidth;h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    c.setTransform(ratio,0,0,ratio,0,0)
    c.fillStyle='#091f2a';c.fillRect(0,0,w,h)
    c.font='12px "IBM Plex Mono"'
    if(follow)focus={x:s.x,y:s.y}
    scale=zoom*Math.min(w/12400,h/10200)
    const km=scale*1000
    for(let x=X(0)%km;x<w;x+=km)line(x,0,x,h,'#183842')
    for(let y=Y(0)%km;y<h;y+=km)line(0,y,w,y,'#183842')
    for(const a of s.hazards){
      const x=X(a.x),y=Y(a.y),r=a.radius*scale
      for(let i=5;i>=1;i--){
        c.beginPath()
        for(let j=0;j<=100;j++){
          const t=j*Math.PI/50,d=r*(1+i*.23+(.13*Math.sin(3*t+a.x)+.09*Math.cos(5*t+i*.3)+.05*Math.sin(10*t))*Math.sqrt(i))
          c.lineTo(x+d*Math.cos(t),y+d*Math.sin(t)*.98)
        }
        c.strokeStyle='#38606580';c.stroke();c.fillStyle='#447a7b13';c.fill()
      }
      circle(x,y,r,'#ce9b68','#b8895026')
      c.save();c.clip()
      for(let j=-2*r;j<2*r;j+=8)line(x+j-r,y+r,x+j+r,y-r,'#eaaa6433')
      c.restore()
      const busy=[s,...s.contacts].some(v=>Math.abs(X(v.x)-x)<60&&Math.abs(Y(v.y)-y)<34)
      const ly=busy?y-r-17:y
      c.textAlign='center'
      if(km>=36)label(a.name,x,ly-3,'#ffd2a1')
      label('≤ '+(a.limit??60)+' m',x,ly+(km>=36?13:4),'#ffd2a1')
    }
    const x=X(s.x),y=Y(s.y),g=s.goal,gx=X(g.x),gy=Y(g.y),orange='#ff8353'
    if(s.rescue&&!s.rescued){
      const alt=s.rescue.active?rendezvous:s.rescue
      const ax=X(alt.x),ay=Y(alt.y),r=alt.radius*scale
      c.setLineDash([4,4])
      circle(ax,ay,r,'#95dace','#95dace14')
      line(ax,ay,gx,gy,'#95dace66')
      c.setLineDash([])
      c.textAlign='center'
      label(alt.name.toUpperCase(),ax,ay+(ay>h*.75?-r-8:r+16),'#95dace')
    }
    circle(gx,gy,g.radius*scale,orange,'#ff642522')
    c.textAlign='center';label(g.name.toUpperCase(),gx,gy-g.radius*scale-10,orange)
    c.setLineDash([5,6]);line(x,y,gx,gy,'#ff966585');c.setLineDash([])
    if(s.rescue?.ready&&!s.rescued){
      const station=stationFor(s.rescue)
      circle(X(station.x),Y(station.y),tugClearance*scale,'#ff7654','#ff552240')
    }
    for(const v of s.contacts){
      const a=X(v.x),b=Y(v.y),color=v.kind==='sub'?'#ffae96':'#91c8e2'
      circle(a,b,9+km*.55*(1-v.confidence),color+'77',color+'18')
      c.save();c.translate(a,b);c.rotate(v.heading*Math.PI/180)
      c.strokeStyle=color;c.strokeRect(-4,-7,8,14);line(0,-7,0,-19,color);c.restore()
      const left=a<x&&x-a<65&&Math.abs(b-y)<42
      c.textAlign=left?'right':'left'
      label(v.id,a+(left?-13:13),b+5,color)
    }
    const {points,warning}=forecast(s)
    let last={x,y}
    c.textAlign='left'
    for(const point of points){
      const a=X(point.x),b=Y(point.y)
      const color=warning&&point.t>=warning.t?'#ff7853':'#93ffe5'
      line(last.x,last.y,a,b,color)
      if(point.t%60===0 && Math.hypot(a-x,b-y)>22){
        circle(a,b,2,color,'#081e28')
        if(point.t===360)label('+6m',a+6,b-6,color)
      }
      last={x:a,y:b}
    }
    if(warning){
      const a=X(warning.x),b=Y(warning.y)
      circle(a,b,9,'#ff9254','#662e1e')
      c.textAlign='center';label('!',a,b+4,'#ffdcb5')
    }
    c.save();c.translate(x,y);c.rotate(s.heading*Math.PI/180);c.beginPath()
    c.moveTo(0,-13);c.lineTo(8,10);c.lineTo(0,6);c.lineTo(-8,10);c.closePath();c.fillStyle='#8effde';c.fill();c.restore()
    circle(x,y,17,'#82ffe1aa')
    c.textAlign='center';label('SABLE',x,y+33,'#8effde')
    c.textAlign='left';label('↑ N',18,27);label('1 km',18,48);line(18,55,18+km,55,'#aac3c1')
  }
  return {draw,adjust}
}
