// Prefer the first visit at crossings. At patrol zoom a whole leg can fit
// under the own-boat symbol. Leave that area to the regular chart controls.
export function nearestTime(points,x,y,scale){
  if(!points?.length||!Number.isFinite(x)||!Number.isFinite(y)||!(scale>0)||!Number.isFinite(scale))return -1
  const origin=points[0]
  if(Math.hypot(x-origin.x,y-origin.y)*scale<=14)return -1
  let best=-1,distance=(7/scale)**2
  for(let i=1;i<points.length;i++){
    const p=points[i],d=(p.x-x)**2+(p.y-y)**2
    if(d<distance||best<0&&d===distance){
      distance=d
      best=i
    }
  }
  // At close zoom the one-second positions can be more than two hit
  // radii apart. Bridge consecutive samples only, with the same tolerance.
  if(best>=0)return best
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    if(b.t!==a.t+1)continue
    const dx=b.x-a.x,dy=b.y-a.y
    const along=(x-a.x)*dx+(y-a.y)*dy,length=dx*dx+dy*dy
    if(along<=0||along>=length)continue
    const f=along/length
    const d=(x-a.x-f*dx)**2+(y-a.y-f*dy)**2
    if(d<distance||best<0&&d===distance){
      distance=d
      best=i===1||f>.5?i:i-1
    }
  }
  return best
}

// The cursor sits over the existing chart, outside its hit testing. Keep
// layout reads in the chart paint, never on a profile scrub.
export function profileLink(canvas,marker){
  let frame,points,pick,inspect
  function place(){
    if(!frame||!pick){marker.hidden=true;return}
    const {X,Y,w,h,left,top,mini,warning}=frame
    const a=X(pick.x),b=Y(pick.y)
    const near=Math.hypot(a-X(points[0].x),b-Y(points[0].y))<14
    // Keep the chart's 9 px warning visible inside the cursor. Mask only
    // the overlapping arc so neither position moves as the clock advances.
    const dx=warning?X(warning.x)-a:Infinity,dy=warning?Y(warning.y)-b:Infinity
    const close=Math.hypot(dx,dy)<25
    const r=near?17:close?14:8
    marker.hidden=!(a>=r&&b>=r&&a<=w-r&&b<=h-r)
    if(marker.hidden)return
    marker.classList.toggle('near',near)
    marker.classList.toggle('risk',pick.grounded||pick.coastStop||pick.storm||pick.depth>pick.limit)
    marker.style.transform='translate('+Math.round(left+a)+'px,'+Math.round(top+b)+'px)'
    marker.classList.toggle('aroundWarning',close)
    if(close){
      marker.style.setProperty('--warningX',14+dx+'px')
      marker.style.setProperty('--warningY',14+dy+'px')
    }
    // Put the time on the opposite side of the warning when it would
    // cover the symbol. At the edge the graph still carries the time.
    const below=near||((dx>=-2&&dx<=66&&Math.abs(dy)<36)?dy<0:mini)
    marker.classList.toggle('below',below)
    // Near a different warning second, a bare time reads as the warning's ETA.
    const separate=close&&Number.isInteger(warning.t)&&pick.t!==warning.t
    const extra=separate?54:0
    const fits=near?a+100+extra<=w&&!(dx>=-4&&dx<=58&&Math.abs(dy)<=11)&&!(dx>36&&dx<110&&Math.abs(dy)<21)
      :a+(close?68:64)+extra<=w&&(below?b+30<=h:b>=26)
    marker.textContent=!pick.t||!fits?'':(separate?'Cursor +':'+')+Math.floor(pick.t/60)+':'+String(pick.t%60).padStart(2,'0')
  }
  return {
    get active(){return !!pick},
    frame(view){
      if(!view&&frame)inspect?.(-1)
      frame=view&&pick&&{...view,left:canvas.offsetLeft+canvas.clientLeft,top:canvas.offsetTop+canvas.clientTop}
      place()
    },
    select(samples,index,onInspect){
      points=samples
      pick=samples?.[index]
      if(!pick)frame=null
      inspect=onInspect
      place()
    },
    hover(pos,scale){
      if(!inspect)return
      inspect(frame&&pos?nearestTime(points,pos.x,pos.y,scale):-1)
    }
  }
}
