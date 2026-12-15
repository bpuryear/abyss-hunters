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
  show('Gale dispatch',`<section id="dispatchDesk">
    <header>Norwegian Sea &nbsp; / &nbsp; Sable <span>Sealed orders &nbsp; · &nbsp; 01:00</span></header>
    <div class="cases" role="group" aria-label="Dispatch">
      <button data-seed="45">Watch relief &nbsp; #45</button><button data-seed="60">Early recall &nbsp; #60</button>
    </div>
    <p id="dispatchOrder"></p>
    <p>Surface damage in a gale. Sable has orders to dive to 38 m and make 16 kn. Hull repairs stop the engines for 60 seconds and use one kit.</p>
    <label for="dispatchAt">Issue order at <output id="dispatchTime" for="dispatchAt"></output></label>
    <input type="range" id="dispatchAt" min="60" max="120" step="1" value="90">
    <div class="bounds"><span>01:00</span><span id="dispatchHull"></span><span>02:00</span></div>
    <div class="plot" id="dispatchPlot">
      <div class="legend"><span>Order</span><span>03:00 · From start</span><span>Hull</span><span>Kits</span></div>
      <div id="dispatchRows"></div>
      <div class="scale"><span>0</span><span>900 m</span><span>1,600 m</span></div>
    </div>
    <p class="hint">Click a row to issue that order and open the chart paused. Shading marks the required side at 03:00. Engines stay stopped after repairs.</p>
    <footer><button data-act="planner">Back to planner</button><button data-act="pilotDesk">Other drill · Pilot transfer →</button></footer>
  </section>`,'',true)
  const el=document.getElementById('dispatchDesk')
  const at=el.querySelector('input'),buttons=el.querySelectorAll('[data-seed]')
  let seed=45
  const labels={keep:'Keep 16 kn',stop:'Stop engines',repair:'Repair hull'}
  function update(){
    const time=Number(at.value)
    const current=dispatchDrill(seed,time,'keep')
    if(!current)return show('Dispatch unavailable','<p>The watch could not be reconstructed.</p>')
    const s=current.state,recall=recalled(s)
    for(const button of buttons)button.setAttribute('aria-pressed',Number(button.dataset.seed)===seed)
    el.querySelector('#dispatchOrder').textContent=(recall?'Recall · Be more than 900 m from':'Relief · Stay within 900 m of')+' the starting point at 03:00.'
    el.querySelector('output').textContent=clock(time)
    at.setAttribute('aria-valuetext',clock(time))
    el.querySelector('#dispatchHull').textContent='Hull '+Math.floor(s.hull)+'% · '+Math.ceil(Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y))+' m from start'
    el.querySelector('#dispatchPlot').classList.toggle('recall',recall)
    el.querySelector('#dispatchRows').innerHTML=Object.entries(labels).map(([key,label])=>{
      const estimate=exerciseResult(seed,time,key)
      return `<button data-course="${key}"><span>${label}</span><span class="track"><i style="width:${estimate.gap/16}%"></i></span><span>${estimate.gap.toLocaleString('en-US')} m</span><span>${estimate.hull}%</span><span>${estimate.kits}</span></button>`
    }).join('')
  }
  at.oninput=update
  el.onclick=e=>{
    const button=e.target.closest('button')
    if(button?.dataset.seed){
      seed=Number(button.dataset.seed)
      update()
    }
    if(button?.dataset.course)launch(dispatchDrill(seed,Number(at.value),button.dataset.course))
  }
  update()
}
