// North up, east right. Only return circles present in the recorded samples
// are known. Keep one projection through the entire review.
export function coursePlot(samples,index=0){
  const ink='#273c39',paper='#dedcca',rust='#9d3e2f'
  const svg=label=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 246" role="img" aria-label="${label}" style="display:block;width:100%;height:auto" fill="${ink}" font-family="Libre Franklin, sans-serif" font-size="13">
    <rect width="420" height="246" fill="${paper}"/>`
  if(!samples.length)return svg('No course recorded')+'<text x="210" y="127" text-anchor="middle">No course recorded</text></svg>'
  const i=Math.min(samples.length-1,Math.max(0,Math.trunc(index)||0))
  const start=samples[0],end=samples.at(-1),pick=samples[i]
  const gates=new Map()
  let west=Infinity,east=-Infinity,south=Infinity,north=-Infinity
  function include(x,y,r=0){
    west=Math.min(west,x-r);east=Math.max(east,x+r)
    south=Math.min(south,y-r);north=Math.max(north,y+r)
  }
  for(const p of samples){
    include(p.x,p.y)
    if(Number.isFinite(p.gx)&&Number.isFinite(p.gy)&&p.radius>0){
      gates.set(!!p.alternate,p)
      include(p.gx,p.gy,p.radius)
    }
  }
  // Leave a narrow clear margin at left for the compass.
  const k=Math.min(348/Math.max(1,east-west),174/Math.max(1,north-south),1)
  const round=v=>Math.round(v*10)/10
  const x=v=>round(223+(v-(east+west)/2)*k)
  const y=v=>round(108-(v-(north+south)/2)*k)
  const unit=10**Math.floor(Math.log10(80/k))
  const step=[5,2,1].find(n=>n*unit*k<=80)*unit
  const bar=round(step*k)
  let grid=''
  for(let a=Math.ceil((west-420/k)/step)*step;x(a)<413;a+=step)
    if(x(a)>7)grid+='M'+x(a)+' 7v202'
  for(let a=Math.ceil((south-220/k)/step)*step;y(a)>7;a+=step)
    if(y(a)<209)grid+='M7 '+y(a)+'h406'
  let rings=''
  for(const [alternate,p] of gates){
    const active=alternate===!!pick.alternate
    rings+=`<circle cx="${x(p.gx)}" cy="${y(p.gy)}" r="${round(p.radius*k)}" fill="${ink}" fill-opacity="${active?.07:0}" stroke="${ink}" stroke-width="1.5" stroke-dasharray="${active?'6 3':'2 4'}" opacity="${active?1:.6}"><title>${alternate?'Alternate':'Main'} return${active?' · selected':''}</title></circle>`
  }
  const path=points=>points.map(p=>x(p.x)+','+y(p.y)).join(' ')
  const dot=(u,v)=>`<circle cx="${u}" cy="${v}" r="3.9" fill="${rust}" stroke="${paper}" stroke-width="1.4"/>`
  const first=(u,v)=>`<circle cx="${u}" cy="${v}" r="7.5" fill="none" stroke="${ink}" stroke-width="1.9"/>`
  const last=(u,v)=>`<rect x="${u-5}" y="${v-5}" width="10" height="10" fill="${ink}"/>`
  const line=path(samples)
  return svg('Sable course, north up. Selected position at '+Math.floor(pick.time)+' seconds. '+
    (gates.has(!!pick.alternate)?(pick.alternate?'Alternate':'Main')+' return selected.':''))+`
    <path d="${grid}" fill="none" stroke="${ink}" stroke-opacity=".16"/>
    <rect x="7" y="7" width="406" height="202" fill="none" stroke="${ink}" stroke-opacity=".55"/>
    <g transform="translate(24 27)">
      <text text-anchor="middle" font-weight="600">N</text>
      <path d="M0 5l-6 20 6-5 6 5Z" stroke="${ink}" fill="${paper}"/><path d="M0 5l-6 20 6-5Z"/>
    </g>
    ${rings}
    <g stroke-linejoin="round" stroke-linecap="round" fill="none">
      <polyline points="${line}" stroke="${paper}" stroke-width="4"/>
      <polyline points="${line}" stroke="${ink}" stroke-opacity=".5" stroke-width="1.8" stroke-dasharray="3 4"/>
      <polyline points="${path(samples.slice(0,i+1))}" stroke="${ink}" stroke-width="2.2"/>
    </g>
    ${first(x(start.x),y(start.y))}${last(x(end.x),y(end.y))}
    <circle cx="${x(pick.x)}" cy="${y(pick.y)}" r="10.5" fill="none" stroke="${rust}" stroke-width="1.6"/>
    ${dot(x(pick.x),y(pick.y))}
    ${first(16,228)}<text x="30" y="233">Start</text>
    ${last(77,228)}<text x="88" y="233">End</text>
    ${dot(130,228)}<text x="140" y="233">Selected</text>
    <circle cx="211" cy="228" r="7" stroke="${ink}" stroke-dasharray="4 2" fill="none"/>
    <text x="223" y="233">Return</text>
    <g transform="translate(412 231)">
      <text x="${-bar-7}" y="2" text-anchor="end" font-family="IBM Plex Mono, monospace">${step>=1000?step/1000+' km':step+' m'}</text>
      <path d="M0 -9v10h-${bar}v-10M-${bar/2} -5v6" stroke="${ink}" stroke-width="1.5" fill="none"/>
    </g></svg>`
}
