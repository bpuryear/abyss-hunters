import {openCrossing} from './late-crossing.js'
import {parseEncounter,planFor,watches} from './planner.js'
import {planChart} from './plan-chart.js'
import {clock} from './operations.js'

const picks=[97,197,92]
export function chooseEncounter(show,launch){
  let outer=false,watch=0,size='ocean'
  show('Plan single battle',`<div id="planner">
    <div class="planStamp">Norwegian Sea　/　1987
      <span class="planScale" role="group" aria-label="Scenario">
        <button data-size="ocean">Open ocean</button>
        <button data-size="crossing">Convoy crossing</button>
        <button data-size="drill">Coastal drill</button>
      </span>
    </div>
    <div class="planGrid">
      <section><div id="returnChart"></div>
        <div id="sailingNote" aria-live="polite"></div>
      </section>
      <section>
        <h3>Featured encounters</h3>
        <div class="planOptions">${picks.map(seed=>'<button data-preset="'+seed+'">'+planFor(seed).weather+'<small>№ '+seed+'</small></button>').join('')}</div>
        <div class="planEntry"><label for="encounterNumber">Encounter</label><input id="encounterNumber" inputmode="numeric" autocomplete="off" value="1987" aria-describedby="planError"><button id="drawPlan">Random</button></div>
        <div id="planError" role="alert" hidden>Enter a number from 0 to 4294967295.</div>
        <h3>Return passage</h3>
        <div class="planOptions"><button data-route="north">North passage</button><button data-route="outer">Outer reach</button></div>
        <h3>Repair detail</h3>
        <div class="planOptions">${watches.map((w,i)=>'<button data-watch="'+i+'">'+w.name+'<small>'+w.kits+(w.kits===1?' kit':' kits')+' · '+w.seconds+'s</small></button>').join('')}</div>
        <p>Shared crew time · Workshop 45 s (+1 kit), Quarters 15 s, Stores 30 s. A patch or main repair uses one kit.</p>
      </section>
    </div>
    <div class="planFooter"><button data-act="close">Back</button><button id="openCrossing">Passage trial</button><button data-act="launchPlan">Begin battle</button></div>
  </div>`,'')
  const root=document.getElementById('planner')
  const get=q=>root.querySelector(q)
  const field=get('#encounterNumber'),go=get('[data-act=launchPlan]')
  function update(){
    for(const el of root.querySelectorAll('[data-size]'))el.setAttribute('aria-pressed',String(size===el.dataset.size))
    const calm=get('[data-preset]')
    const pick=size==='crossing'?145:picks[0]
    calm.dataset.preset=String(pick)
    calm.querySelector('small').textContent='№ '+pick
    const seed=parseEncounter(field.value)
    go.disabled=seed===null
    field.setAttribute('aria-invalid',String(go.disabled))
    get('#planError').hidden=!go.disabled
    for(const el of root.querySelectorAll('[data-preset],[data-route],[data-watch]')){
      const {preset,route,watch:w}=el.dataset
      const active=preset?seed===Number(preset):route?outer===(route==='outer'):watch===Number(w)
      el.setAttribute('aria-pressed',String(active))
    }
    for(const label of root.querySelectorAll('[data-route] small'))label.remove()
    if(go.disabled){
      get('#returnChart').replaceChildren()
      get('#sailingNote').textContent='No encounter selected'
      return
    }
    const ocean=size!=='drill'
    const p=planFor(seed,ocean)
    get('#returnChart').innerHTML=planChart(p,outer)
    for(const [route,g] of [['north',p.main],['outer',p.alternate]]){
      const label=document.createElement('small')
      const seconds=Math.ceil((Math.hypot(g.x,g.y)-g.radius)/(16*.514444))
      label.textContent=g.radius+' m radius · '+clock(seconds)
      get('[data-route='+route+']').append(label)
    }
    const edge=g=>Math.hypot(g.x,g.y)-g.radius
    const shorter=edge(p.main)<edge(p.alternate)?'North passage':'Outer reach'
    const helm=outer?'Auto helm · Outer reach at 16 kn':'Manual helm · North passage'
    get('#sailingNote').innerHTML='<strong>'+p.weather+' · '+clock(p.deadline)+' limit</strong>'+
      'Finish the objective, then hold the circle for 12 s.<br>'+
      'North passage closed '+clock(p.closes)+'–'+clock(p.opens)+'.<br>'+
      (size==='crossing'?'<b>A convoy may reset your hold at Outer reach.</b><br>':'')+
      (ocean?shorter+' is nearer. ':'')+'Times assume 16 kn.<br>'+helm
  }
  for(const el of root.querySelectorAll('[data-size]'))el.onclick=()=>{size=el.dataset.size;update()}
  get('#openCrossing').onclick=openCrossing
  field.oninput=update
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go.click()}}
  get('#drawPlan').onclick=()=>{field.value=crypto.getRandomValues(new Uint32Array(1))[0];update()}
  for(const el of root.querySelectorAll('[data-preset]'))el.onclick=()=>{field.value=el.dataset.preset;update()}
  for(const el of root.querySelectorAll('[data-route]'))el.onclick=()=>{outer=el.dataset.route==='outer';update()}
  for(const el of root.querySelectorAll('[data-watch]'))el.onclick=()=>{watch=Number(el.dataset.watch);update()}
  go.onclick=e=>{
    e.stopPropagation()
    const seed=parseEncounter(field.value)
    if(seed!==null)launch(seed,outer,watch,true,size==='drill'?true:size)
  }
  update()
  field.focus()
  field.select()
}
