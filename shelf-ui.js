import {transect,startSection,advanceSection} from './shelf-run.js'
import {hullLimit} from './pressure.js'
import {shelf} from './shelf.js'
import {keel} from './seabed.js'

export function depthPractice(sheet){
  sheet.innerHTML=`<div id="shelf">
    <header><span>Synthetic terrain · West to east · Vertical scale ×2</span>
      <select aria-label="Terrain section"><option value="0">Centre bank</option><option value="250">Northern gap</option></select></header>
    <canvas width="1580" height="540" aria-label="Depth profile. Dashed amber shows the pressure limit. White outline shows ordered depth."></canvas>
    <div class="shelfStats"></div>
    <p role="status"></p>
    <footer>
      <label>Depth order <output></output><input aria-label="Depth order in metres" type="range" min="0" max="210" value="80"></label>
      <select aria-label="Speed"><option value="-8">Astern 8 kn</option><option value="0">Stop</option><option value="6">Ahead 6 kn</option><option selected value="12">Ahead 12 kn</option></select>
      <select aria-label="Time scale"><option>1×</option><option>4×</option><option selected>8×</option><option>16×</option></select>
      <button id="shelfPlay">Run</button><button id="shelfStep">+1 s</button><button id="shelfReset">Reset</button>
    </footer></div>`
  const get=q=>sheet.querySelector(q)
  const [row,speed,rate]=sheet.querySelectorAll('select')
  const canvas=get('canvas'),ctx=canvas.getContext('2d')
  const order=get('input'),play=get('#shelfPlay'),step=get('#shelfStep')
  const tile=shelf()
  const X=x=>420+x*.4,Y=d=>47+d*.8
  let s,section,running=false,frame,previous,elapsed
  ctx.scale(2,2)
  function draw(){
    const c=ctx,p=s.battle.pressure,limit=hullLimit(s),col=section.column(s.x,s.depth)
    const text=(v,x,y,color='#e4eee5')=>{c.fillStyle=color;c.fillText(v,x,y)}
    const line=(x,y,end,bottom,color)=>{
      c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(end,bottom);c.stroke()
    }
    c.fillStyle='#10262c';c.fillRect(0,0,790,270)
    c.font='14px "IBM Plex Mono", monospace'
    const fill=c.createLinearGradient(0,47,0,235)
    fill.addColorStop(0,'#286068');fill.addColorStop(1,'#102d39')
    c.fillStyle=fill;c.fillRect(70,47,700,188)
    for(let d=0;d<=200;d+=50){
      text(d+' m',11,Y(d)+5)
      line(70,Y(d),770,Y(d),d?'#ffffff36':'#a8dfda')
    }
    let gap
    for(let u=70;u<=770;u++){
      const h=section.z((u-420)/.4)
      if(h===null){
        gap??=u
        c.fillStyle=u%8<2?'#586066':'#394349';c.fillRect(u,47,1,188)
      }else{
        c.fillStyle=h>=0?'#b29c6e':'#544f42';c.fillRect(u,Y(-h),1,235-Y(-h))
        c.fillStyle='#e1c794';c.fillRect(u,Y(-h),1,1.6)
      }
    }
    for(let m=0;m<=1500;m+=250){
      const x=X(m-750)
      line(x,47,x,239,'#ffffff29')
      text(m+' m',x-14,258)
    }
    if(gap)text('Unknown',gap+5,105)
    c.setLineDash([6,4])
    line(70,Y(limit),770,Y(limit),'#efb268')
    c.setLineDash([])
    text('Limit '+limit+' m',X(s.x)<190?208:80,Y(limit)-6,'#ffe3a1')
    text('Depth below sea level',10,21)
    text('Distance from start',372,21)
    const x=X(s.x),y=Y(s.depth)
    c.strokeStyle='#eefaff';c.strokeRect(x-14,Y(s.order)-5,28,10)
    c.fillStyle=p.grounded?'#ff9875':'#ffda85'
    c.fillRect(x-14,y-4,28,8)
    c.fillRect(x-4,y-8,6,4)
    line(X(col.at),Y(s.depth+keel),X(col.at),Y(col.floor),'#fff4b4')
    get('.shelfStats').innerHTML=[['Time',s.t+' s'],['Depth',s.depth.toFixed(1)+' m'],
      ['Keel clear',col.clearance.toFixed(1)+' m'],['Stress',Math.round(p.load*100)+'%'],
      ['Hull',s.hull>75?'Sound':s.hull>30?'Strained':s.hull?'Critical':'Lost']]
      .map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('')
    get('output').textContent=s.order+' m'
    const msg=get('[role=status]')
    const hint=!s.hull?'Hull lost. Reset to try again.':s.message||'Gold shows the boat. White shows ordered depth. Rise before the bank.'
    if(msg.textContent!==hint)msg.textContent=hint
    msg.classList.toggle('alert',!!s.message||!s.hull)
    play.textContent=running?'Pause':'Run'
    play.disabled=!s.hull||!!(s.blocked&&!s.knots)
    step.disabled=running||!s.hull
  }
  function stop(){
    running=false
    cancelAnimationFrame(frame)
  }
  function tick(){
    advanceSection(s,section)
    if(s.blocked||!s.hull){stop();speed.value=String(s.knots)}
  }
  function loop(now){
    if(!running||!canvas.isConnected||!canvas.closest('dialog[open]'))return
    if(document.hidden){stop();draw();return}
    elapsed+=Math.min(250,now-previous)*parseInt(rate.value)
    previous=now
    if(elapsed>=1000){
      while(running&&elapsed>=1000){tick();elapsed-=1000}
      draw()
    }
    if(running)frame=requestAnimationFrame(loop)
  }
  function reset(){
    stop()
    s=startSection()
    section=transect(tile,+row.value)
    speed.value=String(s.knots)
    order.value=String(s.order)
    draw()
  }
  play.onclick=()=>{
    if(running)stop()
    else{running=true;elapsed=0;previous=performance.now();frame=requestAnimationFrame(loop)}
    draw()
  }
  order.oninput=()=>{s.order=+order.value;draw()}
  speed.onchange=()=>{s.knots=+speed.value;draw()}
  step.onclick=()=>{tick();draw()}
  row.onchange=get('#shelfReset').onclick=reset
  function pauseHidden(){
    if(document.hidden&&running){stop();draw()}
  }
  document.addEventListener('visibilitychange',pauseHidden)
  reset()
  return ()=>{
    stop()
    document.removeEventListener('visibilitychange',pauseHidden)
  }
}
