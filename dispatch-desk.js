import {dispatchDrill} from './single-check.js'
import {step} from './sim.js'
import {clock} from './operations.js'
import {recalled} from './patrol-duty.js'

// Locked to the two training journals. Only Sable's public exercise results
// are presented. No clocks or orders in the active game are advanced.
export function exerciseResult(seed,at,action){
  const {state:s}=dispatchDrill(seed,at,action)
  while(!s.result&&s.time<180)step(s)
  const d=s.battle.duty
  return {gap:Math.ceil(Math.hypot(s.x-d.x,s.y-d.y)),kits:s.repairs,hull:Math.floor(s.hull)}
}

// Only two fixed exercises. Rebuild the selected branch with the ordinary
// journal when the player takes over, without retaining speculative orders.
export function dispatchDesk(show,launch){
  const labels={keep:'Keep 16 kn',stop:'Stop engines',repair:'Repair hull'}
  show('Gale dispatch',`<section id="dispatchDesk">
    <header>Norwegian Sea · 1987 · Sable <span>Training · <span id="dispatchDuration"></span> left</span></header>
    <div class="cases" role="group" aria-label="Assignment">
      <button data-seed="45">Watch relief</button><button data-seed="60">Early recall</button>
    </div>
    <div class="exercise">
      <div class="instructions">
        <h3>Briefing at 01:00</h3>
        <p id="dispatchOrder"></p>
        <p>A gale damaged Sable on the surface. Her orders are 38 m and 16 kn.</p>
        <p>Repairs cost one kit and take 60 seconds. Engines stop and stay stopped until you order speed.</p>
      </div>
      <div class="comparison">
        <label for="dispatchAt">Order time <output id="dispatchTime" for="dispatchAt"></output></label>
        <input type="range" id="dispatchAt" min="60" max="120" step="1" value="90">
        <div class="bounds"><span>01:00</span><span id="dispatchHull"></span><span>02:00</span></div>
        <div class="plot" id="dispatchPlot">
          <div class="legend"><span>Order</span><span>03:00 · From start</span><span>Hull</span><span>Kits</span></div>
          <div id="dispatchRows" role="group" aria-label="Preview an order">
            ${Object.entries(labels).map(([key,label])=>`<button data-course="${key}" aria-pressed="false">
              <span>${label}</span><span class="track" aria-hidden="true"><i></i></span>
              <span class="gap"></span><span class="hull"></span><span class="kits"></span>
            </button>`).join('')}
          </div>
          <div class="scale"><span>0</span><span>900 m</span><span>1,600 m</span></div>
        </div>
      </div>
    </div>
    <div id="dispatchPreview" role="status"></div>
    <footer><button data-act="close">Back to training</button><button data-act="pilotDesk">Pilot transfer →</button>
      <button id="dispatchStart" disabled>Start paused</button></footer>
  </section>`,'',true)
  const el=document.getElementById('dispatchDesk')
  const at=el.querySelector('input'),buttons=el.querySelectorAll('[data-seed]')
  const rows=el.querySelectorAll('[data-course]'),start=el.querySelector('#dispatchStart')
  let seed=45,selected=null
  function choose(row){
    selected=row
    for(const button of rows)button.setAttribute('aria-pressed',button===row)
    start.disabled=!row
    el.querySelector('#dispatchPreview').textContent=row?
      clock(Number(at.value))+' · '+labels[row.dataset.course]+' · '+row.dataset.result+' at 03:00':
      'Select a row to check the 03:00 result before starting.'
  }
  function update(){
    const time=Number(at.value)
    const current=dispatchDrill(seed,time,'keep')
    if(!current)return show('Dispatch unavailable','<p>The watch could not be reconstructed.</p>')
    const s=current.state,recall=recalled(s)
    for(const button of buttons)button.setAttribute('aria-pressed',Number(button.dataset.seed)===seed)
    el.querySelector('#dispatchOrder').textContent=(recall?'Be more than 900 m from':'Stay within 900 m of')+' the starting point at 03:00.'
    el.querySelector('#dispatchDuration').textContent=clock(s.deadline-time)
    el.querySelector('output').textContent=clock(time)
    at.setAttribute('aria-valuetext',clock(time))
    el.querySelector('#dispatchHull').textContent='Hull '+Math.floor(s.hull)+'% · '+Math.ceil(Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y))+' m from start'
    el.querySelector('#dispatchPlot').classList.toggle('recall',recall)
    for(const row of rows){
      const key=row.dataset.course
      const {gap,hull,kits}=exerciseResult(seed,time,key)
      const distance=gap.toLocaleString('en-US')+' m'
      row.querySelector('i').style.width=gap/16+'%'
      row.querySelector('.gap').textContent=distance
      row.querySelector('.hull').textContent=hull+'%'
      row.querySelector('.kits').textContent=kits
      row.dataset.result=(gap<=900)!==recall?'Pass':'Miss'
      row.setAttribute('aria-label',labels[key]+', 03:00, '+distance+' from start, hull '+hull+'%, '+kits+(kits===1?' kit':' kits'))
    }
    choose(null)
  }
  at.oninput=update
  el.onclick=e=>{
    const button=e.target.closest('button')
    if(button?.dataset.seed&&seed!==Number(button.dataset.seed)){
      seed=Number(button.dataset.seed)
      update()
    }
    if(button?.dataset.course)choose(button)
    if(button===start&&selected)launch(dispatchDrill(seed,Number(at.value),selected.dataset.course))
  }
  update()
  el.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}

// The paired journals share the transfer, but start on different headings.
// Keep the outcome of the route comparison inside the exercise.
export const pilotWatches=[
  {name:'Watch A',action:'pilotFirst',heading:'017',seed:512345145},
  {name:'Watch B',action:'pilotSecond',heading:'033',seed:512345241}
]

export function pilotDesk(show){
  show('Pilot transfer',`<section id="pilotDesk">
    <button data-act="dispatchDrill">Back to Dispatch</button>
    <header>Norwegian Sea · 1987 · Sable <span>Training · 11:17 left</span></header>
    <div class="transfer">
      <div>
        <h3>10:43 · Fjord report</h3>
        <p>Fjord arrived alone. The pilot has moved to West exit. Sable is still steering for East exit.</p>
        <p>Reach either exit and finish its hold by <strong>22:00</strong>.</p>
      </div>
      <dl>
        <dt>East exit</dt><dd>210 s hold</dd>
        <dt>West exit</dt><dd>12 s hold</dd>
      </dl>
    </div>
    <div class="watches" role="group" aria-label="Select a watch">
      ${pilotWatches.map(w=>`<button data-act="${w.action}" aria-pressed="false">
        <svg viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="30" cy="30" r="27"/><path d="M30 3v6m0 42v6M3 30h6m42 0h6"/>
          <path d="M30 9l6 32-6-5-6 5z" fill="currentColor" transform="rotate(${Number(w.heading)} 30 30)"/>
        </svg>
        <span>${w.name}<small>Heading ${w.heading}°</small></span>
      </button>`).join('')}
    </div>
    <footer><p id="pilotPreview" role="status">Choose a watch. Both start paused at 10:43 with different sailing conditions.</p>
      <button id="pilotStart" disabled>Start paused</button></footer>
  </section>`,'',true)
  document.querySelector('#pilotDesk [data-act=dispatchDrill]').focus()
}

export function selectPilotWatch(watch,launch){
  const desk=document.getElementById('pilotDesk')
  for(const button of desk.querySelectorAll('.watches button')){
    button.setAttribute('aria-pressed',button.dataset.act===watch.action)
  }
  desk.querySelector('#pilotPreview').textContent=watch.name+' · Auto helm · 16 kn · 38 m. Press Q after starting to compare exits.'
  const start=desk.querySelector('#pilotStart')
  start.disabled=false
  start.onclick=()=>launch(watch.seed)
}
