import {atlas} from './atlas.js'
import {coasts} from './coasts.js'
import {regions} from './regions.js'
import {centers} from './centers.js'
import {bandColors} from './depth-bands.js'

// Only Norway is connected to the single-battle planner. The other sheets
// are for geographic comparison and must never change the departure.
export function regionalChart(sheet,job){
  sheet.innerHTML=`<nav aria-label="Chart region">${regions.map((r,i)=>
    `<button data-area="${i}">${r.coast.split(' · ')[1]}</button>`).join('')}</nav>
    <div class="areaBody"><div class="areaPaper"></div><section aria-live="polite"></section></div>`
  const labels=['0–200','200–1,000','1,000–2,000','2,000–3,000','3,000–4,000','4,000–5,000','5,000–6,000']
  function select(i){
    const [east,north]=centers[2][job]
    const fix=i===2?`<g transform="translate(${270+3*east} ${195-3*north})" data-origin="true">
      <circle r="9" stroke="#132b2f" stroke-width="2" fill="#ffcd74"/>
      <circle r="3" fill="#132b2f"/></g>`:''
    for(const b of sheet.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.area===i))
    sheet.querySelector('.areaPaper').innerHTML=atlas(coasts[i],regions[i],i).replace('</svg>',fix+'</svg>')
    sheet.querySelector('section').innerHTML=`<h3>${regions[i].coast}</h3>
      <p>${i===2?'<b>●</b> Departure · Norwegian Sea':'Reference only · Departure stays in the Norwegian Sea'}</p>
      <h3>Modern depths · m</h3>
      ${labels.slice(0,[2,7,4,5][i]).map((s,j)=>`<div><i style="background:${bandColors[j+1]}"></i>${s}</div>`).join('')}
      <div><i style="background:#787879"></i>No data</div>
      <p>Natural Earth · 1:10 million<br>Regional overview only. Local depths are simulated.</p>`
  }
  for(const b of sheet.querySelectorAll('button'))b.onclick=()=>select(+b.dataset.area)
  select(2)
}
