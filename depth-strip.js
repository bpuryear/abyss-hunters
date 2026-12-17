import {clock} from './operations.js'

// Whole-second review samples run from the departure to the paused clock.
// Keep the scale stable as the reader inspects different reports.
export function depthStrip(frames,selectedTime,compact=false,short=false){
  if(!frames.length)return ''
  const width=compact?440:720,height=short?94:compact?126:130
  const left=56,right=width-28,top=12,bottom=height-29,last=frames.length-1
  const pick=Math.min(last,Math.max(0,Math.round(selectedTime??last)))
  const deepest=frames.reduce((max,f)=>Math.max(max,f.depth,Number.isFinite(f.orderedDepth)?f.orderedDepth:0),0)
  const step=[5,10,15,20,25,30,40,50,60,75,100].find(n=>3*n>=deepest)??Math.ceil(deepest/30)*10
  const x=i=>+(left+(right-left)*i/Math.max(1,last)).toFixed(2)
  const y=d=>+(top+(bottom-top)*Math.max(0,d)/(3*step)).toFixed(2)
  const u=x(pick),v=y(frames[pick].depth)
  const label='Sable depth history, sampled each second. At '+clock(pick)+', '+frames[pick].depth+' m.'
  const order=frames[pick].orderedDepth
  const ordered=Number.isFinite(order)
  const description=label+(ordered?' Ordered depth '+order+' m.':'')
  let grid='',labels='',trace='',orders=''
  for(let i=0;i<=3;i++){
    const d=i*step
    grid+='M'+left+' '+y(d)+'H'+right
    labels+='<text x="46" y="'+(y(d)+4)+'" text-anchor="end">'+d+' m</text>'
  }
  const intervals=compact?5:8
  const spacing=[1,2,5,10,15,20,30,60,90,120,180,240,300].find(n=>last<=intervals*n)??Math.ceil(last/intervals)
  function tick(i){
    grid+='M'+x(i)+' '+top+'V'+(bottom+4)
    labels+='<text x="'+x(i)+'" y="'+(height-9)+'" text-anchor="middle">'+clock(i)+'</text>'
  }
  tick(0)
  for(let i=spacing;x(last)-x(i)>=63;i+=spacing)tick(i)
  if(last)tick(last)
  for(let i=0;i<=last;i++){
    // Orders change at the sample boundary. Never interpolate across a gap.
    const target=frames[i].orderedDepth
    if(Number.isFinite(target)){
      const prior=frames[i-1]?.orderedDepth
      if(!Number.isFinite(prior))orders+='M'+x(i)+' '+y(target)
      else if(target!==prior)orders+='H'+x(i)+'V'+y(target)
      else if(!Number.isFinite(frames[i+1]?.orderedDepth))orders+='H'+x(i)
    }
    // Elide redundant samples on straight segments, preserving every turn.
    const d=frames[i].depth
    if(i&&i<last&&2*d===frames[i-1].depth+frames[i+1].depth)continue
    trace+=(i?'L':'M')+x(i)+' '+y(d)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" data-left="${left}" data-right="${right}" role="img" aria-label="${description}">
    <rect width="${width}" height="${height}" fill="#182729"/>
    <path d="${grid}" fill="none" stroke="#8daaa2" stroke-opacity=".25"/>
    <g fill="#bccfc9" style="font:500 12px var(--mono,monospace)">${labels}</g>
    <path d="M${u} ${top-5}V${bottom+5}" stroke="#f3f2e8" stroke-width="1.5" stroke-opacity=".8"/>
    ${orders?`<path d="${orders}" fill="none" stroke="#f2bc68" stroke-width="2" stroke-dasharray="6 4"/>`:''}
    <path d="${trace}" fill="none" stroke="#98e1c7" stroke-width="2" stroke-linejoin="round"/>
    ${ordered?`<rect x="${u-5}" y="${y(order)-5}" width="10" height="10" fill="none" stroke="#f2bc68" stroke-width="2"/>`:''}
    <circle cx="${u}" cy="${v}" r="4" fill="#98e1c7" stroke="#182729" stroke-width="1.5"/>
  </svg>`
}
