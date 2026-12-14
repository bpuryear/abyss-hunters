import {passageTraffic} from './traffic.js'
import {voyageInfo} from './voyage.js'
import {coasts} from './coasts.js'
import {regions} from './regions.js'

const paper='#eee2bc',gold='#ffcb74',mint='#9af0cd',sea='#142f34'
const fmt=n=>Math.round(n*100)/100
const pair=p=>p.map(fmt).join(' ')
const path=points=>'M'+points.map(pair).join('L')
const move=p=>'translate('+pair(p)+')'
const mid=(a,b)=>a.map((n,i)=>(n+b[i])/2)
const dist=([a,b],[x,y])=>Math.hypot(x-a,y-b)
const coord=(d,positive,negative)=>{
  const m=Math.round(Math.abs(d)*60)
  return Math.floor(m/60)+'°'+String(m%60).padStart(2,'0')+'′'+(d<0?negative:positive)
}

// The source rectangles are artificial crops. Keep the fill closed but
// exclude those edges from the coastline ink and its adjacent shallow bands.
function land(rings,project){
  let fill='',edge=''
  for(const r of rings){
    const pts=r.map(project)
    fill+=path(pts)+'Z'
    edge+='M'+pair(pts[0])
    for(let i=1;i<r.length;i++){
      const [x,y]=r[i],[a,b]=r[i-1]
      const border=(Math.abs(x)===90&&x===a)||(Math.abs(y)===65&&y===b)
      edge+=(border?'M':'L')+pair(pts[i])
    }
  }
  return {fill,edge}
}

let cached
export function voyageChart(c,v){
  const region=regions[c.region],rings=coasts[c.region]
  const id='passage'+c.region+v.job
  const {start,fork,tender,end,position,dispatch,arrival}=voyageInfo(c,v)
  // Rotate the main sheet to the overall course. The locator stays north up.
  const length=dist(start,end),u=(end[0]-start[0])/length,w=(end[1]-start[1])/length
  const rotate=([x,y])=>[(x-start[0])*u+(y-start[1])*w,(x-start[0])*w-(y-start[1])*u]
  const points=[start,fork,tender,end].map(rotate)
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const scale=Math.min(417/(Math.max(...xs)-Math.min(...xs)),156/(Math.max(...ys)-Math.min(...ys)))
  const project=p=>{
    const [x,y]=rotate(p)
    return [268+scale*(x-(Math.min(...xs)+Math.max(...xs))/2),147+scale*(y-(Math.min(...ys)+Math.max(...ys))/2)]
  }
  const [a,b,h,z,fix]=[start,fork,tender,end,position].map(project)
  const overview=([x,y])=>[637+x*.94,100-y*.94]
  const key=id+':'+start.join(',')
  if(cached?.key!==key)cached={key,main:land(rings,project),mini:land(rings,overview)}
  const {main,mini}=cached
  const unit=scale
  let grid=''
  for(let x=a[0]%unit;x<535;x+=unit)grid+='M'+fmt(x)+' 0v310'
  for(let y=a[1]%unit;y<310;y+=unit)grid+='M0 '+fmt(y)+'h535'
  const progress=[a]
  if(v.route){
    progress.push(b)
    if(v.route==='tender'&&v.elapsed>=(dispatch+arrival)/2)progress.push(h)
  }
  progress.push(fix)
  const route=(name,ps)=>`<path d="${path(ps)}" stroke="${v.route===name?gold:paper}" opacity="${v.route&&v.route!==name?.39:.96}" stroke-width="${v.route===name?2.7:1.7}" stroke-dasharray="${v.route===name?'none':'7 5'}"/>`
  const busy=[a,b,h,z].map(([x,y])=>[x-15,y-15,x+15,y+15])
  const segments=[[a,b],[b,h],[h,z],[b,z]]
  function caption(text,[cx,cy],color){
    const width=4.45*text.length+5
    let best
    for(const dx of [0, -width-8,width+8])for(const dy of [-29,30,-53,54,0]){
      const x=Math.max(10+width,Math.min(524-width,cx+dx)),y=cy+dy
      if(y<22||y>276)continue
      const box=[x-width,y-12,x+width,y+12]
      const [l,top,r,bottom]=box
      let cost=Math.abs(dx)*.36+Math.abs(dy)
      for(const [i,j,k,m] of busy)if(l<k&&r>i&&top<m&&bottom>j)cost+=1000
      for(const [p,q] of segments)for(let i=0;i<=24;i++){
        const sx=p[0]+(q[0]-p[0])*i/24,sy=p[1]+(q[1]-p[1])*i/24
        if(l<sx&&sx<r&&top<sy&&sy<bottom)cost+=24
      }
      if(!best||cost<best.cost)best={x,y,cost,box}
    }
    busy.push(best.box)
    return `<text x="${fmt(best.x)}" y="${fmt(best.y+5)}" fill="${color}">${text}</text>`
  }
  const labels=caption('Departure',a,paper)+caption('Patrol',z,gold)+caption('Dispatch',b,paper)
    +caption('Tender',h,v.route==='tender'?gold:paper)+caption('Direct',mid(b,z),v.route==='direct'?gold:paper)
  const here=coord(region.lat+position[1]/111.195,'N','S')+'  '+coord(region.lon+position[0]/(111.195*Math.cos(region.lat*Math.PI/180)),'E','W')
  const traffic=passageTraffic(c,v).map(ship=>{
    const pos=project([end[0]+ship.x/1000,end[1]+ship.y/1000])
    const bearing=ship.heading===90?Math.atan2(w,u):Math.atan2(u,-w)
    return `<g transform="${move(pos)} rotate(${fmt(bearing*180/Math.PI)})" opacity="${!v.route||ship.route===v.route?1:.42}">
      <path d="M-50 0H-8" stroke="#9fcbd3" stroke-dasharray="2 3"/>
      <path d="M-8 -3H5L10 0L5 3H-8Z" fill="#afdce0" stroke="#0c1b21"/>
    </g>`
  }).join('')
  const direction=Math.atan2(w,u)*180/Math.PI
  const destination=v.route==='tender'&&v.elapsed>=dispatch?
    v.elapsed>=(dispatch+arrival)/2?z:h:z
  const heading=Math.atan2(destination[1]-fix[1],destination[0]-fix[0])*180/Math.PI
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 310" role="img" aria-label="Passage to patrol, ${region.name}. Current fix ${here}" style="display:block;width:100%;height:auto" font-family="'IBM Plex Mono',monospace" fill="${paper}">
    <defs>
      <clipPath id="${id}clip"><rect x="6" y="6" width="523" height="298"/></clipPath>
      <path id="${id}shore" fill="none" d="${main.edge}" stroke-linejoin="round"/>
      <pattern id="${id}hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0v5" stroke="#8a7956"/></pattern>
    </defs>
    <rect width="740" height="310" fill="${sea}"/>
    <g clip-path="url(#${id}clip)">
      ${[92,57,31,12,4].map((n,i)=>`<use href="#${id}shore" stroke-width="${n}" stroke="${['#193c41','#214b50','#2d5e60','#547c74','#9daca0'][i]}"/>`).join('')}
      <path d="${main.fill}" fill="#d3c6a1"/><path d="${main.fill}" fill="url(#${id}hatch)" opacity=".43"/>
      <path d="${grid}" stroke="#a5c4b8" stroke-width=".8" opacity=".32"/>
      <g fill="none" stroke-linejoin="round">
        ${route('direct',[b,z])}${route('tender',[b,h,z])}
        <path d="${path([a,b])}" stroke="${paper}" stroke-width="1.7"/>
        <path d="${path(progress)}" stroke="${mint}" stroke-width="3.5"/>
      </g>
      ${traffic}
      <g fill="${sea}" stroke="${paper}" stroke-width="2">
        <circle transform="${move(a)}" r="6"/>
        <path transform="${move(b)}" d="M0 -8L8 0L0 8L-8 0Z"/>
        <path transform="${move(h)}" d="M-6 -6h12v12h-12Z"/>
        <g transform="${move(z)}" stroke="${gold}"><circle r="12"/><path d="M-17 0h34M0 -17v34"/><circle r="4" fill="${gold}"/></g>
      </g>
      <g transform="${move(fix)}" fill="${mint}" stroke="${mint}"><circle r="14" fill-opacity=".14"/><path transform="rotate(${fmt(heading)})" d="M11 0L-8 7L-5 0L-8 -7Z" stroke="${sea}" stroke-width="1.6"/></g>
      <g font-size="15" font-weight="600" text-anchor="middle" stroke="${sea}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${labels}</g>
      <g fill="${paper}" font-size="11" opacity=".84" stroke="${sea}" stroke-width="3" paint-order="stroke">
        <text x="18" y="27" letter-spacing="1.5">COURSE UP</text>
        <text x="18" y="288" letter-spacing="1">GRID  1 km</text>
      </g>
    </g>
    <g fill="none" stroke="${paper}">
      <rect x="5" y="5" width="525" height="300" stroke-width=".8"/>
      <rect x="3" y="3" width="529" height="304" stroke-width="3" stroke-dasharray="9 9"/>
    </g>
    <text x="552" y="25" font-size="15" font-family="Georgia,serif">${region.name}</text>
    <rect x="552" y="39" width="170" height="122" fill="#285057" stroke="#baac88"/>
    <path d="${mini.fill}" fill="#d7c9a4"/>
    <path d="${path([start,fork,tender,end].map(overview))}" stroke="${gold}" stroke-width="1.6" fill="none"/>
    <circle transform="${move(overview(position))}" r="4.5" fill="${mint}" stroke="${sea}"/>
    <g transform="translate(565 55)" stroke="${sea}" stroke-width="3" paint-order="stroke">
      <text y="3" font-size="11" text-anchor="middle">N</text>
      <path d="M0 8L3 19L0 17L-3 19Z"/>
    </g>
    <text x="552" y="183" font-size="12" fill="${mint}">${here}</text>
    <path d="M552 197h170" stroke="#708984"/>
    <g transform="translate(586 253) rotate(${fmt(direction)})">
      <circle r="26" fill="none" stroke="#b9bca6" stroke-dasharray="1 3.08"/>
      <path d="M0 -23L8 16L0 9L-8 16Z" fill="${paper}"/><path d="M0 -23V9L8 16Z" fill="${gold}"/>
      <text text-anchor="middle" y="-31" font-size="13">N</text>
    </g>
    <g transform="translate(634 252)" font-size="13">
      <text y="-10">1 km</text>
      <rect width="${fmt(unit)}" height="6" stroke="${paper}" fill="none"/>
      <path d="M0 0h${fmt(unit/2)}v6H0Z"/>
    </g>
  </svg>`
}
