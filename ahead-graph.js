import {keel} from './seabed.js'

const left=53,right=733,top=10,bottom=97,width=760

const round=n=>Math.round(n*100)/100
const timeX=(t,end)=>round(left+(right-left)*t/Math.max(1,end))
const depthY=(d,max)=>round(top+(bottom-top)*Math.max(0,Math.min(1,d/max)))
const selected=(points,cursor)=>points[Math.max(0,Math.min(points.length-1,Math.round(cursor)))]
const cursorLine=u=>'M'+u+' '+(top-4)+'V'+(bottom+4)

// A scrub changes only the marker. Reuse the scale computed for this plot.
export function scrubAhead(svg,points,cursor=0){
  if(!svg || !points.length)return
  const line=svg.querySelector('[data-ahead-max]')
  if(!line)return
  const dot=line.nextElementSibling
  const pick=selected(points,cursor)
  const u=timeX(pick.t,points.at(-1).t)
  if(dot.getAttribute('cx')===String(u))return
  line.setAttribute('d',cursorLine(u))
  dot.setAttribute('cx',u)
  dot.setAttribute('cy',depthY(pick.depth+keel,Number(line.getAttribute('data-ahead-max'))))
}

// Pointer fractions include the depth scale and the space after the last tick.
export function aheadIndex(xFraction,points){
  if(!points.length)return -1
  const t=(xFraction*width-left)/(right-left)*points.at(-1).t
  let lo=0,hi=points.length-1
  while(lo<hi){
    const i=(lo+hi)>>1
    if(points[i].t<t)lo=i+1
    else hi=i
  }
  return lo && t-points[lo-1].t<points[lo].t-t ? lo-1 : lo
}

export function firstHazard(points){
  return points.findIndex(p=>p.grounded||p.coastStop||p.storm||p.depth>p.limit)
}

export function aheadGraph(points,cursor=0,risk=firstHazard(points)){
  if(!points.length)return ''
  const end=points.at(-1).t
  const pick=selected(points,cursor)
  // Keep the boat and limit legible over deep water. The scale stays fixed on scrub.
  const required=Math.max(...points.map(p=>Math.max(p.depth,p.limit)+keel))
  const deepest=Math.max(...points.map(p=>p.floor))
  const extent=Math.max(required*1.08,Math.min(deepest*1.05,Math.max(300,required*1.5)))
  const step=[10,15,20,25,30,40,50,60,75,100,125,150,200].find(n=>4*n>=extent)??Math.ceil(extent/100)*25
  const max=step*4
  const x=t=>timeX(t,end)
  const y=d=>depthY(d,max)
  const xs=points.map(p=>x(p.t))
  const path=fn=>points.map((p,i)=>(i?'L':'M')+xs[i]+' '+y(fn(p))).join('')
  let grid='',labels='',minor=''
  for(let i=0;i<=4;i++){
    const d=i*step
    grid+='M'+left+' '+y(d)+'H'+right
    labels+='<text x="45" y="'+(y(d)+4)+'" text-anchor="end">'+d+' m</text>'
    if(i<4)minor+='M'+left+' '+y(d+step/2)+'H'+right
  }
  const tick=t=>{
    grid+='M'+x(t)+' '+top+'V'+bottom
    const time=t?'+'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Now'
    labels+='<text x="'+x(t)+'" y="117" text-anchor="middle">'+time+'</text>'
  }
  tick(0)
  for(let t=15;t<end;t+=15){
    if(t%60===0 && right-x(t)>55 && (deepest<=max || x(t)>250))tick(t)
    else minor+='M'+x(t)+' '+top+'V'+bottom
  }
  if(end)tick(end)

  const bed=path(p=>p.floor)
  // Do not draw a false flat bottom across portions deeper than the scale.
  let edge=''
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    if(a.floor>=max && b.floor>=max)continue
    if(!edge || a.floor>=max)edge+='M'+xs[i-1]+' '+y(a.floor)
    edge+='L'+xs[i]+' '+y(b.floor)
  }
  const crop=deepest>max?'↓ Seabed beyond '+max+' m':''
  const u=x(pick.t),v=y(pick.depth+keel)
  // The first hazard stays pinned as the player inspects other times.
  const hazard=risk<0?'':`<path data-hazard="${points[risk].t}" transform="translate(${xs[risk]} ${y(points[risk].depth+keel)})" d="M0 -10L10 0L0 10L-10 0Z" fill="#48251c" stroke="#ffb180" stroke-width="2"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 124" width="100%" style="display:block" role="img" aria-label="Projected keel and seabed over ${end} seconds. ${crop}">
    <rect width="760" height="124" fill="#152325"/>
    <rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="#183337"/>
    <path d="${bed}V${bottom}H${left}Z" fill="#584934"/>
    <path d="${path(p=>p.floor+step*.28)}${path(p=>p.floor+step*.7)}" stroke="#bd9958" stroke-opacity=".32" fill="none"/>
    <path d="${minor}" stroke="#9bb6ab" stroke-opacity=".1" fill="none"/>
    <path d="${grid}" stroke="#a4c0b8" stroke-opacity=".25" fill="none"/>
    <path d="${edge}" stroke="#edbf74" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/>
    <path d="${path(p=>p.limit+keel)}" stroke="#ff9583" stroke-dasharray="6 4" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>
    <path d="${path(p=>p.depth+keel)}" stroke="#94efce" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" fill="none"/>
    ${hazard}
    <path data-ahead-max="${max}" d="${cursorLine(u)}" stroke="#eff5e9" stroke-opacity=".85"/>
    <circle cx="${u}" cy="${v}" r="4" fill="#94efce" stroke="#0c2021" stroke-width="1.5"/>
    <g fill="#c4d5d0" style="font:500 12px var(--mono,monospace)">${labels}
      ${crop?`<text x="84" y="117" fill="#edbf74">${crop}</text>`:''}
    </g>
  </svg>`
}
