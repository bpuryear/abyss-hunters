// Local chart coordinates are metres, north positive. Only pass disclosed stations.
const escape = name => String(name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const polar = (angle,r) => [Math.cos(angle)*r, Math.sin(angle)*r].map(Math.round)
function rose() {
  const spokes = Array.from({length:8},(_,i) => {
    const h = i%2 ? 13 : 22
    return `<g transform="rotate(${45*i})"><path d="M-3 0L0 -${h}L3 0Z" fill="#efe9ce" stroke="currentColor"/><path d="M0 0V-${h}L3 0Z"/></g>`
  })
  return `<g transform="translate(45 46)" stroke-width=".7">
    <circle r="19" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray=".6 2.38"/>
    <circle r="16" fill="none" stroke="currentColor"/>${spokes.join('')}
    <text y="-26" text-anchor="middle" font-size="12">N</text></g>`
}

// Keep true positions as dots. Offset the numbered flags, even on a return
// visit to a previous station. Prefer short leaders clear of other route legs.
function flags(points) {
  const used = []
  return points.map(([x,y],i) => {
    let best, score = Infinity
    for (let r=17;r<=65;r+=8) for(let k=0;k<16;k++){
      const [dx,dy]=polar(Math.PI*k/8,r)
      const a=x+dx, b=y+dy
      if(a<76 || a>304 || b<15 || b>140 || used.some(([u,v])=>Math.hypot(u-a,v-b)<23)) continue
      let cost = r
      for(const [j,[u,v]] of points.entries()){
        if(Math.hypot(u-a,v-b)<14) cost+=100
        if(!j) continue
        const p=points[j-1][0]-u, q=points[j-1][1]-v
        const t=Math.max(0,Math.min(1,((a-u)*p+(b-v)*q)/(p*p+q*q||1)))
        if(Math.hypot(u+t*p-a,v+t*q-b)<12) cost+=40
      }
      if(cost<score){score=cost; best=[a,b]}
    }
    used.push(best)
    return `<path d="M${x} ${y}L${best}" stroke="currentColor" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="3"/>
      <g transform="translate(${best})"><circle r="9"/><text text-anchor="middle" y="4" fill="#fff9dc" font-size="12">${i+1}</text></g>`
  }).join('')
}

export function routeCard(stations) {
  if(stations.length<3 || stations.length>5 || stations.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y))) return ''
  const bounds = axis => {
    const values=stations.map(s=>s[axis])
    const lo=Math.min(...values), hi=Math.max(...values)
    return [(hi+lo)/2,hi-lo]
  }
  const [cx,w]=bounds('x'), [cy,h]=bounds('y')
  const scale=Math.min(194/(w||1),106/(h||1))
  const points=stations.map(({x,y})=>[Math.round(190+(x-cx)*scale),Math.round(77-(y-cy)*scale)])
  const grid=Array.from({length:15},(_,i)=>`M${18+i*20} 4v147${i<7?`M4 ${17+i*20}h312`:''}`).join('')
  const length=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000].filter(m=>m*scale<=54).pop()
  const key=stations.map(({name},i)=>{
    const label=String(name)
    return `<g transform="translate(338 ${89+(i-(stations.length-1)/2)*23})">
      <circle r="9"/><text text-anchor="middle" y="4" font-size="12" fill="#fff9dc">${i+1}</text>
      <text x="16" y="5" font-size="14">${escape(label.length>18?label.slice(0,17)+'…':label)}</text></g>`
  }).join('')
  return `<svg class="route-card" xmlns="http://www.w3.org/2000/svg" width="500" height="155" viewBox="0 0 500 155" style="display:block;width:100%;height:auto;color:#1e3947" fill="currentColor" role="img" font-family="Georgia,serif">
  <title>Patrol route • ${stations.map(s=>escape(s.name)).join(' → ')}</title>
  <path fill="none" stroke="currentColor" d="M1 1H499V154H1Z M4 4H496V151H4Z M316 4V151" stroke-width=".8"/>
  <path stroke="currentColor" opacity=".18" stroke-width=".65" d="${grid}"/>
  ${rose()}
  ${length?`<g transform="translate(16 123)"><text y="-7" font-size="12">${length>=1000?length/1000+' km':length+' m'}</text>
  <path d="M0 0h${length*scale}v4H0Z" stroke="currentColor" fill="none"/><rect width="${length*scale/2}" height="4"/></g>`:''}
  <polyline points="${points.join(' ')}" stroke="currentColor" fill="none" stroke-width="1.6" stroke-dasharray="5 3"/>
  ${flags(points)}
  <text x="330" y="23" font-weight="bold" font-size="12" letter-spacing="2">ROUTE INDEX</text>
  <path d="M330 29H482" stroke="currentColor" stroke-width=".7"/>${key}</svg>`
}
