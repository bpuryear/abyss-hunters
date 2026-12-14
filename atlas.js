// 180 × 130 km local charts. The outer screen bounds are crop lines, not coasts.
const fmt=n=>Math.round(n*100)/100
const xy=([x,y])=>fmt(270+x*3)+' '+fmt(195-y*3)
const edge=([x,y],[u,v])=>(Math.abs(x)>=89.999&&Math.abs(x-u)<.001)||(Math.abs(y)>=64.999&&Math.abs(y-v)<.001)
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function shore(rings){
  let solid='',line=''
  for(const ring of rings){
    if(ring.length<3)continue
    const points=ring.map(xy)
    solid+='M'+points.join('L')+'Z'
    line+='M'+points[0]
    for(let j=0;j<ring.length;j++){
      const next=(j+1)%ring.length
      line+=(edge(ring[j],ring[next])?'M':'L')+points[next]
    }
  }
  return {solid,line}
}

function grid(lat,lon){
  const degree=111.195*3
  const east=degree*Math.cos(lat*Math.PI/180)
  const spacing=east<195?.5:.25
  let lines='',labels=''
  for(let i=-6;i<=6;i++){
    const x=fmt(270+i*east*spacing)
    if(x<30||x>510)continue
    lines+='M'+x+' 0v390'
    if(x>158&&x<500)labels+=`<text x="${x}" y="373" text-anchor="middle">${coord(lon+i*spacing,'W','E')}</text>`
  }
  for(let i=-2;i<=2;i++){
    const y=fmt(195-i*degree*.25)
    lines+='M0 '+y+'h540'
    if(Math.abs(i)<2)labels+=`<text transform="translate(523 ${y}) rotate(-90)" text-anchor="middle">${coord(lat+i*.25,'S','N')}</text>`
  }
  return `<path d="${lines}" stroke="#e0e5ce" opacity=".30" stroke-width=".65"/>
    <g font-size="10.5" fill="#fffae3" paint-order="stroke" stroke="#192e2e" stroke-width="2.4" stroke-linejoin="round">${labels}</g>`
}

function coord(n,neg,pos){
  const mins=Math.round(Math.abs(n)*60)
  return Math.floor(mins/60)+'°'+String(mins%60).padStart(2,'0')+'′'+(n<0?neg:pos)
}

function rose(lat){
  let marks='',points=''
  for(let i=0;i<360;i+=5)marks+=`<path transform="rotate(${i})" d="M0 -35v${i%15?2:5}"/>`
  for(let i=0;i<360;i+=45){
    const h=i%90?19:30
    points+=`<g transform="rotate(${i})"><path d="M0 -${h}L-4 0H4Z" fill="${i?'#ece3bb':'#edab68'}"/><path d="M0 -${h}V0H4Z" fill="#233d40"/></g>`
  }
  return `<g transform="translate(${lat>67?140:lat<10?156:466} ${lat>67?128:lat<10?319:lat>60?289:67})" fill="#173537" stroke="#e0d6b5" stroke-width=".7">
    <circle r="37"/><circle r="29"/>${marks}${points}<circle r="3.3" fill="#e0d6b5"/>
    <text y="-42" fill="#fff6d8" text-anchor="middle" font-family="Georgia,serif" font-size="14" stroke="#162e2f" stroke-width="2.8" paint-order="stroke">N</text>
  </g>`
}

export function atlas(rings,region){
  const {lat,lon}=region
  const id='atlas'+Math.round(lat*1000)+'x'+Math.round(lon*1000)
  const {solid,line}=shore(rings)
  const name=safe(region.name)
  const year=safe(region.year)
  const contours=[[50,'#294e50'],[37,'#30585a'],[26,'#375e5c'],[17,'#426967'],[10,'#547874'],[5,'#8b9f90']]
    .map(([width,color])=>`<use href="#${id}shore" stroke-width="${width}" stroke="${color}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name} · ${year}" viewBox="0 0 540 390" style="display:block;width:100%;height:auto;max-width:none" font-family="'IBM Plex Mono',monospace">
  <defs>
    <path id="${id}land" d="${solid}"/>
    <path id="${id}shore" fill="none" stroke-linejoin="round" d="${line}"/>
    <clipPath id="${id}clip"><use href="#${id}land"/></clipPath>
    <pattern id="${id}hatch" width="3.5" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M0 0v8" stroke="#634d31" stroke-width="1.25"/>
    </pattern>
    <filter id="${id}grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".56" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="540" height="390" fill="#203f44"/>
  ${contours}
  <use href="#${id}land" fill="#dfd4ae"/>
  <g clip-path="url(#${id}clip)">
    <use href="#${id}shore" stroke="#b39b70" stroke-width="32" opacity=".27"/>
    <use href="#${id}shore" stroke="url(#${id}hatch)" stroke-width="18" opacity=".72"/>
    <use href="#${id}shore" stroke="#e9dcb1" stroke-width="4"/>
  </g>
  <use href="#${id}shore" stroke="#112e2f" stroke-width="1.2"/>
  <rect width="540" height="390" filter="url(#${id}grain)" opacity=".21" style="mix-blend-mode:overlay"/>
  ${grid(lat,lon)}
  <g fill="none" stroke="#162d2f">
    <rect x="1" y="1" width="538" height="388" stroke-width="12"/>
    <rect x="4" y="4" width="532" height="382" stroke="#ddd3ae" stroke-width="3" stroke-dasharray="9 9"/>
    <rect x="7" y="7" width="526" height="376" stroke="#e1d7b4"/>
  </g>
  ${rose(lat)}
  <g transform="translate(17 17)">
    <rect width="211" height="56" fill="#e9debb" stroke="#142d31"/>
    <rect x="3" y="3" width="205" height="50" fill="none" stroke="#655a42" stroke-width=".6"/>
    <text x="12" y="26" fill="#122f30" font-family="Georgia,serif" font-weight="bold" font-size="${Math.min(21,314/Math.max(name.length,1))}">${name}</text>
    <text x="12" y="44" font-size="11.5" fill="#43392e">${coord(lat,'S','N')} · ${coord(lon,'W','E')} · ${year}</text>
  </g>
  <g transform="translate(16 337)" fill="#efe4c6">
    <rect width="112" height="37" fill="#162e2e" stroke="#e7d8ac" stroke-width=".65"/>
    <text x="10" y="16" font-size="11">0</text><text x="41" y="16" font-size="11">10</text><text x="70" y="16" font-size="11">20 km</text>
    <rect x="13" y="22" width="60" height="6" stroke="#efe4c6" fill="none"/>
    <path d="M13 22h7.5v6H13zM28 22h7.5v6H28zM43 22h30v6H43z"/>
  </g></svg>`
}
