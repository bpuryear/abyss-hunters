// The two recorded return circles and Sable's starting fix share a metric grid.
export function planChart(plan,outer,duty=false){
  const {main,alternate}=plan
  const ink='#122c31',ivory='#efe9d5',gold='#ffca76',mint='#a1d4c3'
  const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const round=v=>Math.round(v*10)/10
  const scale=187/Math.max(main.y+main.radius,alternate.y+alternate.radius)
  // Centre the passage pair so the eastern approach leaves room for
  // distance labels on both sides. Keep the grid tied to Sable's fix.
  const ox=plan.deadline>600?round(182-(main.x+alternate.x)*scale/2):173
  const oy=249,unit=(plan.deadline>600?2000:500)*scale
  let grid='',ticks=''
  for(const axis of [0,1]){
    const from=axis?oy:ox,limit=axis?295:364
    for(let i=Math.ceil(-from/unit*5);from+i*unit/5<limit;i++){
      const p=round(from+i*unit/5),len=i%5?3:7
      if(i%5===0)grid+=axis?'M0 '+p+'H364':'M'+p+' 0V295'
      ticks+=axis?'M0 '+p+'h'+len+'M364 '+p+'h-'+len:'M'+p+' 0v'+len+'M'+p+' 295v-'+len
    }
  }
  function gate(g,left){
    const active=left===!!outer,color=active?gold:ivory
    const x=round(ox+g.x*scale),y=round(oy-g.y*scale),r=round(g.radius*scale)
    const d=Math.hypot(g.x,g.y),u=g.x/d,v=-g.y/d
    const tx=left?16:348,ty=round(y-r-17)
    const distance=(d/1000).toFixed(2)+' km'
    return `<g fill="${color}" stroke="${color}">
      <path d="M${round(ox+u*13)} ${round(oy+v*13)}L${round(x-u*r)} ${round(y-v*r)}" fill="none"
        stroke-width="${active?2:1.3}" ${active?'stroke-dasharray="6 4"':'stroke-dasharray="5 5" opacity=".65"'}/>
      <circle cx="${x}" cy="${y}" r="${r}" fill-opacity="${active?.105:.025}" stroke-width="${active?1.8:1.2}"
        ${active?'':'stroke-dasharray="5 4" stroke-opacity=".8"'}/>
      <g transform="translate(${x} ${y})">
        <path d="M-8 0h16M0 -8v16" fill="none" stroke-width="1.2"/>
        <circle r="3.2" fill="${ink}" stroke-width="1.4"/>
      </g>
      <path d="M${tx} ${ty+6}H${x}V${round(y-r)}" fill="none" stroke-opacity=".65"/>
      <text x="${tx}" y="${ty}" text-anchor="${left?'start':'end'}" stroke="none" font-weight="600" font-size="15">${escape(g.name)}</text>
      <text x="${tx}" y="${ty+25}" text-anchor="${left?'start':'end'}" stroke="none" font-family="IBM Plex Mono,monospace" font-size="13">${distance}</text>
    </g>`
  }
  const trail=plan.opening?.points.filter(p=>p.t<=Math.min(360,plan.opening.entry||Infinity))
  const fix=duty&&trail?.find(p=>p.t===180)
  const station=fix?`<g stroke="#b5e1ff" fill="none">
    <circle cx="${ox}" cy="${oy}" r="${round(900*scale)}" stroke-width="1.6" stroke-dasharray="4 2"/>
    <circle cx="${round(ox+fix.x*scale)}" cy="${round(oy-fix.y*scale)}" r="4" fill="${ink}" stroke-width="2"/>
    <text x="15" y="198" font-size="13" stroke="none" fill="#b5e1ff">03:00 estimate</text>
    <text x="15" y="216" font-size="13" stroke="none" fill="#b5e1ff">${Math.ceil(Math.hypot(fix.x,fix.y))} m from start</text>
  </g>`:''
  const course=trail?.length?`<g fill="${mint}">
    <path d="M${ox} ${oy}${trail.map(p=>'L'+round(ox+p.x*scale)+' '+round(oy-p.y*scale)).join('')}" stroke="${mint}" fill="none" stroke-width="2.5"/>
    <circle cx="${round(ox+trail.at(-1).x*scale)}" cy="${round(oy-trail.at(-1).y*scale)}" r="3"/>
    <path d="M15 18h20" stroke="${mint}" stroke-width="2.5"/><text x="42" y="23" font-size="13">Course · ${trail.at(-1).t} s</text>
    <path d="M202 18h23" stroke="${gold}" stroke-width="2" stroke-dasharray="6 4"/><text x="230" y="23" font-size="13" fill="${gold}">Direct route</text>
  </g>`:''
  return `<svg viewBox="0 0 364 295" role="img" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto"
    font-family="Libre Franklin,sans-serif" aria-label="Return options from Sable, north up. ${escape((outer?alternate:main).name)} selected.">
    <rect width="364" height="295" fill="${ink}"/>
    <path d="${grid}" stroke="#416267" stroke-opacity=".52"/>
    <path d="${ticks}" stroke="#63868a" stroke-opacity=".7"/>
    ${gate(alternate,true)}${gate(main,false)}${course}${station}
    <g transform="translate(${ox} ${oy})" stroke="${mint}" fill="${mint}">
      <circle r="8" fill="${ink}" stroke-width="1.6"/><circle r="2.5"/>
      <path d="M-13 0h7M6 0h7M0 6v7"/>
      <text y="30" stroke="none" text-anchor="middle" font-size="13" letter-spacing="1.7" font-weight="600">SABLE</text>
    </g>
    <g transform="translate(316 235)" stroke="${ivory}" fill="none">
      <circle r="19" stroke-opacity=".52"/>
      <path d="M-25 0h50M0 0v25M-15 -15l30 30M-15 15l30 -30" stroke-opacity=".62"/>
      <path d="M0 -23L-6 8L0 3L6 8Z" fill="${ink}"/><path d="M0 -23L0 3L-6 8Z" fill="${ivory}"/>
      <text y="-30" text-anchor="middle" fill="${ivory}" stroke="none" font-size="13" font-weight="600">N</text>
    </g>
    <g transform="translate(18 266)" fill="${ivory}">
      <path d="M0 -9V0H${round(unit)}V-9M${round(unit/2)} 0V-6" stroke="${ivory}" stroke-width="1.5" fill="none"/>
      <text y="-15" font-family="IBM Plex Mono,monospace" font-size="13">${plan.deadline>600?'2 km':'500 m'}</text>
    </g>
  </svg>`
}
