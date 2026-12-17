import {atlas} from './atlas.js'
import {coasts} from './coasts.js'
import {regions} from './regions.js'
import {centers} from './centers.js'
import {bandColors} from './depth-bands.js'

export function regionalChart(sheet,job,region=2,choose){
  sheet.innerHTML=`<nav aria-label="Chart region">${regions.map((r,i)=>
    `<button data-area="${i}">${r.coast.split(' · ')[1]}</button>`).join('')}</nav>
    <div class="areaBody"><div class="areaPaper"></div><section aria-live="polite"></section></div>`
  const labels=['0–200','200–1,000','1,000–2,000','2,000–3,000','3,000–4,000','4,000–5,000','5,000–6,000']
  function select(i){
    const [east,north]=centers[i][job]
    const fix=choose||i===region?`<g transform="translate(${270+3*east} ${195-3*north})" data-origin="true">
      <circle r="9" stroke="#132b2f" stroke-width="2" fill="#ffcd74"/>
      <circle r="3" fill="#132b2f"/></g>`:''
    for(const b of sheet.querySelectorAll('[data-area]'))b.setAttribute('aria-pressed',String(+b.dataset.area===i))
    sheet.querySelector('.areaPaper').innerHTML=atlas(coasts[i],choose?{...regions[i],year:1987}:regions[i],i).replace('</svg>',fix+'</svg>')
    sheet.querySelector('section').innerHTML=`<h3>${regions[i].coast}</h3>
      ${choose?`<button id="sailArea">${i===region?'Keep':'Use'} ${regions[i].name}</button>`:`<p>Reference only · ${regions[region].name} departure</p>`}
      <h3>Modern depths · m</h3>
      ${labels.slice(0,[2,7,4,5][i]).map((s,j)=>`<div><i style="background:${bandColors[j+1]}"></i>${s}</div>`).join('')}
      <div><i style="background:#787879"></i>No data</div>
      <p>${choose?"● Start · 1987 fleet<br>Natural Earth overview<br>GEBCO relief in play":"Natural Earth overview<br>Local depths are simulated."}</p>`
    if(choose)sheet.querySelector('#sailArea').onclick=()=>choose(i)
  }
  for(const b of sheet.querySelectorAll('[data-area]'))b.onclick=()=>select(+b.dataset.area)
  select(region)
}
