// North Line is a fictional theatre. The coastline is engraved in sheet
// coordinates so the same islands remain in place across campaign turns.
const navy = '#183847', rust = '#8a3324', paper = '#e2dfc9'
const stations = [
  ['Rime',78,141], ['Sula',198,100], ['Varg',320,124],
  ['Hest',447,91], ['Narvik',570,118]
]
const legend = ['Enemy held','Enemy lead','Neutral','Our lead','Ours']
const headlands = `200 6 13 10 13 -1 7 5 21 -4 -8 7 14 4 12 -3 7 4 18 -5
  -5 8 -14 8 3 6 26 -3 3 4 -9 5 6 7 24 -7 7 1 11 -13 15 -4 -5 -5 -18 5
  2 -7 13 -2 17 -14 14 1 -16 14 7 6 13 -3 5 9 17 -6 14 5 12 -8 12 2
  11 -10 -7 16 12 9 16 -1 16 -7 -13 12 7 6 11 -4 10 5 14 -7 -17 14
  15 9 10 -11 9 1 8 -9 6 5 22 -17 -15 21 8 6 7 -8 18 -3 -26 19 14 9
  7 -4 7 3 13 -6 -7 11 8 1 12 -9 -9 14 -10 9 5 5 9 -5 2 7 13 -2
  `

// Add a fixed pen wobble between surveyed bends, independent of game RNG.
function shoreline() {
  const offsets=headlands.trim().split(/\s+/).map(Number)
  let x=offsets[0], y=offsets[1], d='M'+x+' '+y
  for(let i=2;i<offsets.length;i+=2){
    const dx=offsets[i], dy=offsets[i+1]
    const n=Math.ceil(Math.hypot(dx,dy)/3)
    for(let j=1;j<n;j++){
      const jitter=Math.sin(i*9+j*11)*1.35
      d+='L'+Math.round(x+j*dx/n+jitter)+' '+Math.round(y+j*dy/n-jitter)
    }
    x+=dx
    y+=dy
    d+='L'+x+' '+y
  }
  return d+'V6Z'
}
const shore = shoreline()

// Uneven cuts along the shoreline keep the small skerries legible on paper.
const islands = [
  'M247 52l3 -1 2 2 -6 1Z M252 56l1 -2 3 1 -2 2Z M277 61l4 -3 3 1 -4 3Z M317 61l4 -2 2 1 -4 3Z',
  'M398 60l5 -3 2 2 -6 2Z M477 59l2 -4 3 1 -2 3Z M515 73l4 -4 2 3 -4 2Z M120 91l4 -3 2 2 -5 3Z',
  'M233 38l18 -8 14 4 -11 4 -4 7 -14 3 -7 -3Z',
  'M266 48l5 -4 5 4 -12 6 -6 -1Z M292 65l6 -6 8 2 -2 3 -11 4Z',
  'M348 61l16 -12 13 -5 8 7 -17 5 -8 6 -16 5Z M384 55l8 -4 1 6 -12 3Z',
  'M452 52l9 -8 8 3 -6 6Z M479 66l9 -6 10 1 7 6 -16 2 -7 4Z',
  'M527 86l4 -8 6 1 7 6 -8 3Z M554 78l10 -10 5 5 -7 6Z',
  'M108 84l8 -7 13 -2 3 3 -16 9Z M131 83l7 -6 6 2 -5 5Z',
  'M360 164l14 -9 14 1 3 5 -16 1 -8 5Z M390 166l8 -5 8 1 -7 7Z'
].join(' ')

function compass() {
  const rays = Array.from({length:8},(_,i)=>{
    const h=i%2?14:24
    return `<g transform="rotate(${i*45})"><path d="M-3 0L0 -${h}L3 0Z" fill="${paper}" stroke="${navy}"/><path d="M0 0V-${h}L3 0Z"/></g>`
  })
  return `<g transform="translate(47 53)" stroke-width=".75">
    <circle r="21" stroke="${navy}" stroke-width="4" stroke-dasharray=".7 2.6" fill="none"/>
    <circle r="18" fill="none" stroke="${navy}"/>${rays.join('')}
    <text y="-28" font-size="13" text-anchor="middle">N</text></g>`
}

function marker([name,x,y],value,push,interactive) {
  const ink=value<0?rust:value>0?navy:'#414239'
  const shape=value<0?'M0 -10L10 0 0 10 -10 0Z':'M-8 -8H8V8H-8Z'
  const symbol=value===0?'<circle r="7"/>':`<path d="${shape}" fill="${Math.abs(value)===2?ink:paper}"/>`
  return `<g transform="translate(${x} ${y})" fill="${ink}">
    ${push?`<path d="M-5 -51L0 -46L5 -51V-32L10 -35L0 -18L-10 -35L-5 -32Z" fill="${rust}" stroke="${paper}" stroke-width="1.6"/>`:''}
    <g stroke="${ink}" stroke-width="1.7" fill="${paper}"><circle r="14"/>${symbol}</g>
    <circle r="2" fill="${Math.abs(value)===2?paper:ink}"/>
    ${interactive?'':`<text y="37" font-size="19" font-weight="bold" fill="${navy}">${name}</text>
    <text y="55" font-size="13" font-family="var(--mono,monospace)" font-weight="500">${legend[value+2].toUpperCase()}</text>`}
  </g>`
}

export function warMap(c,push=-1) {
  if(!stations.every((_,i)=>Number.isInteger(c.front[i]) && Math.abs(c.front[i])<=2)) return ""
  const turn=Number.isSafeInteger(c.turn)?c.turn:1
  const grid=Array.from({length:16},(_,i)=>`M${25+i*40} 6v223${i<5?`M6 ${37+i*40}h638`:''}`).join('')
  const coast=shore+islands
  const buttons=push<0?'':stations.map(([name,x,y],i)=>{
    const selected=i===push
    return `<button data-pick="${i}" class="${selected?'threat':''}" tabindex="${selected?0:-1}" aria-pressed="${selected}" aria-controls="lineBrief"
      style="left:${100*x/650}%;top:${100*y/235}%">
      <strong>${name}</strong><span>${legend[c.front[i]+2]}</span>${selected?'<span class="lineAlert">Enemy push</span>':''}</button>`
  }).join('')
  return `<div class="lineMap" role="group" aria-label="North Line sectors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 235" width="650" height="235" style="display:block;width:100%;height:auto" fill="${navy}" font-family="Georgia,serif" role="img">
    <title>North Line, turn ${turn}. ${stations.map(([name],i)=>name+' • '+legend[c.front[i]+2]).join('. ')}</title>
    <rect x="6" y="6" width="638" height="223" fill="#6c9a9b" opacity=".1"/>
    <path d="${grid}" stroke="${navy}" opacity=".17" stroke-width=".75"/>
    <svg x="6" y="6" width="638" height="223" viewBox="6 6 638 223" overflow="hidden">
      <g stroke-linejoin="round" stroke="${navy}">
        <path d="${coast}" fill="none" stroke-width="20" opacity=".05"/>
        <path d="${coast}" fill="none" stroke-width="10" opacity=".1"/>
        <path d="${coast}" fill="#b7b7a0" stroke-width=".9"/>
        <path d="M219 7l17 5 29 -3 16 8 41 -3 -13 15 21 -6 16 -13 55 -1 21 14 61 -8 -6 16 19 4 35 -12 -18 15 22 4 36 -16 -11 19 29 -6 28 -16 -12 28 24 -13 8 21 -16 15 27 -7" opacity=".45" stroke-width=".8" fill="none"/>
      </g>
    </svg>
    <path d="M1 1H649V234H1Z M6 6H644V229H6Z" fill="none" stroke="${navy}"/>
    <path d="M6 3.5H644M6 231.5H644M3.5 6V229M646.5 6V229" stroke="${navy}" stroke-dasharray="10 10" stroke-width="2.6"/>
    ${compass()}
    <text x="84" y="41" letter-spacing="2" font-size="16" font-weight="bold">CONTROL</text>
    <text x="85" y="60" font-size="13" letter-spacing="1" font-family="var(--mono,monospace)">−2  TO  +2</text>
    <polyline points="${stations.map(([,x,y])=>[x,y]).join(' ')}" fill="none" stroke="${navy}" stroke-width="2" stroke-dasharray="7 4"/>
    <g text-anchor="middle">${stations.map((s,i)=>marker(s,c.front[i],i===push,push>=0)).join('')}</g>
  </svg>${buttons}</div>`
}
