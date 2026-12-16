import {regions} from './regions.js'
import {depthPractice} from './shelf-ui.js'
import {regionalChart} from './regional-chart.js'
import {drawDeparture,featuredOcean,isWatch} from './ocean-choice.js'
import './planner-duty.css'
import {pilotTimes} from './return-pilot.js'
import {openCrossing} from './late-crossing.js'
import {parseEncounter,planFor,watches} from './planner.js'
import {planChart} from './plan-chart.js'
import {clock} from './operations.js'
import {ferryNotice} from './ferry.js'
import {recordCost} from './cargo.js'

const picks=[97,197,92]
export function chooseEncounter(show,launch){
  let region=2
  let fleetClash=false
  let sealed=false,kelda=false,long=false
  const manualOnly=()=>size==='ocean'&&!kelda
  const oceanMode=()=>kelda?'kelda155':sealed?'ocean112':(long?'ocean207-':'ocean199-')+region
  const remembered=[1,15,8]
  let chosenOuter=false,watch=0,size='ocean',chosenHelm,duty='crossing'
  const drillMode=standardMode=>fleetClash?'fleetClash':standardMode
  const departure=()=>size==='crossing'&&['slot','exchange'].includes(duty)
    ?{slot:true,outer:false,helm:'auto'}
    :{slot:false,outer:chosenOuter,helm:manualOnly()?'manual':chosenHelm}
  show('Plan single battle',`<div id="planner">
    <div class="planStamp"><button id="areaMap" aria-expanded="false" aria-controls="areaSheet">Norwegian Sea · 1987 · Area chart</button>
      <button id="practiceDepth" hidden>Depth practice</button>
      <span class="planScale" role="group" aria-label="Scenario">
        <span>Scenario</span>
        <button data-size="ocean">Open ocean</button>
        <button data-size="crossing">Convoy crossing</button>
        <button data-size="drill">Coastal drill</button>
      </span>
    </div>
    <div id="areaSheet" hidden></div>
    <div id="drillOptions" hidden>
      <button id="fleetClash" aria-pressed="false" aria-describedby="clashNote">Fleet clash</button>
      <span id="clashNote">In Fleet clash, Iowa is an independent rival who can challenge Sable or Tern. Petrel remains the objective.</span>
    </div>
    <div id="planDuty" hidden>
      <div class="planOptions" role="group" aria-label="Assignment" aria-describedby="dutyNote">
        <button data-duty="crossing">Standard</button>
        <button data-duty="sealed">Sealed orders</button>
        <button data-duty="relief">Watch relief</button>
        <button data-duty="recall">Early recall</button>
        <button data-duty="berth">Bergen</button>
        <button data-duty="queue">Bergen held</button>
        <button data-duty="slot">Pilot slots</button>
        <button data-duty="exchange">Exchange</button>
      </div>
      <div id="dutyNote" aria-live="polite"></div>
    </div>
    <div class="planGrid">
      <section><div id="returnChart"></div>
        <div class="planOptions helmPick" role="group" aria-label="Departure helm">
          <button data-helm="manual">Manual · 9 kn</button>
          <button data-helm="auto">Auto · 16 kn</button>
        </div>
        <div id="patrolLength" class="planOptions" role="group" aria-label="Patrol duration" hidden>
          <button id="timedPatrol">Timed · 22 min</button>
          <button id="longPatrol">Long patrol · 2 h</button>
        </div>
        <div id="sailingNote" aria-live="polite"></div>
      </section>
      <section>
        <div id="assignment" role="group" aria-label="Open ocean assignment">
          <button data-brief="battle">Standard battle</button>
          <button data-brief="kelda">Broken convoy</button>
          <button data-brief="watch">Sealed watch</button>
        </div>
        <h3 id="featuredHeading">Featured encounters</h3>
        <div class="planOptions">${picks.map(seed=>'<button data-preset="'+seed+'">'+planFor(seed).weather+'<small>#'+seed+'</small></button>').join('')}</div>
        <div class="planEntry"><label for="encounterNumber">Scenario ID</label><input id="encounterNumber" inputmode="numeric" autocomplete="off" value="1" aria-describedby="planError"><button id="drawPlan">Random</button></div>
        <div id="planError" role="alert" hidden>Enter a number from 0 to 4294967295.</div>
        <h3>Return route <span>Direct at constant 16 kn</span></h3>
        <div class="planOptions"><button data-route="north">East exit</button><button data-route="outer">West exit</button></div>
        <h3>Repair detail <span>1 kit per patch or repair</span></h3>
        <div class="planOptions">${watches.map((w,i)=>'<button data-watch="'+i+'">'+w.name+'<small>'+w.kits+(w.kits===1?' kit':' kits')+' · '+w.seconds+'s</small></button>').join('')}</div>
        <div class="planJobs">
          <div>Workshop <b>45s</b><span>Build one kit</span></div>
          <div>Quarters <b>15s</b><span>Pump wettest room</span></div>
          <div>Stores <b>30s</b><span>Pump across rooms</span></div>
        </div>
        <p id="crewScope" aria-live="polite"></p>
        <div class="jobLimits">After the first breach, each job runs once at most. Work pauses when its room is half flooded.</div>
      </section>
    </div>
    <div class="planFooter"><button data-act="close">Back</button><button data-act="dispatchDrill" title="Compare repair timing under two different orders">Dispatch</button><button data-act="crewDrill" title="Fixed incident at 03:03 · Workshop flooded. Resume work or reassign the crew.">Crew drill · 03:03</button><button data-act="stormDrill" title="East in a gale. Compare the time lost repairing with the speed you regain.">Gale · 04:00</button><button data-act="holdDrill" title="Storm damage on approach to East. Choose when to stop for repairs.">Repair run · 15:43</button><button id="openCrossing">Route trial</button><button data-act="launchPlan">Begin battle</button></div>
  </div>`,'')
  const root=document.getElementById('planner')
  const get=q=>root.querySelector(q)
  const field=get('#encounterNumber'),go=get('[data-act=launchPlan]')
  const map=get('#areaMap'),sheet=get('#areaSheet')
  const practice=get('#practiceDepth')
  let endPractice
  function leavePractice(){
    endPractice?.()
    endPractice=null
  }
  practice.onclick=()=>{
    const open=!get('#shelf')
    practice.textContent=open?'Area chart':'Depth practice'
    root.previousElementSibling.textContent=open?'Depth practice':'Regional depth atlas'
    if(open)endPractice=depthPractice(sheet)
    else{
      leavePractice()
      showArea()
    }
  }
  const standard=()=>size==='ocean'&&!kelda&&!sealed
  const location=()=>regions[standard()?region:2].name+' · 1987 · Area chart'
  function showArea(){
    regionalChart(sheet,size==='ocean'&&kelda?1:0,standard()?region:2,standard()?i=>{
      region=i
      map.click()
      update()
    }:null)
  }
  let planTitle
  map.onclick=()=>{
    const opening=sheet.hidden
    sheet.hidden=!opening
    practice.hidden=!opening
    practice.textContent='Depth practice'
    map.setAttribute('aria-expanded',String(opening))
    map.textContent=opening?'← Return to plan':location()
    if(opening){
      planTitle=root.previousElementSibling.textContent
      root.previousElementSibling.textContent='Regional depth atlas'
      showArea()
    }else{
      leavePractice()
      root.previousElementSibling.textContent=planTitle
      sheet.replaceChildren()
    }
    map.focus()
  }
  root.onkeydown=e=>{
    if(e.key==='Escape'&&!sheet.hidden){
      e.preventDefault()
      map.click()
    }
  }
  function update(commit=true){
    const seed=parseEncounter(field.value)
    if(size==='ocean'&&seed!==null){
      sealed=!kelda&&isWatch(seed)
      if(commit)remembered[kelda?2:Number(sealed)]=seed
    }
    const {slot,outer,helm}=departure()
    get('.helmPick').hidden=manualOnly()
    get('[data-helm=manual]').disabled=slot
    get('[data-route=outer]').disabled=slot
    go.textContent=size==='crossing'&&duty!=='crossing'?'Start paused':'Begin battle'
    get('#drillOptions').hidden=size!=='drill'
    get('#fleetClash').setAttribute('aria-pressed',String(fleetClash))
    get('#planDuty').hidden=size!=='crossing'
    for(const el of root.querySelectorAll('[data-duty]'))el.setAttribute('aria-pressed',String(el.dataset.duty===duty))
    get('#dutyNote').textContent={
      crossing:'Complete the objective, then return through either exit.',
      sealed:'Handover planned inside 900 m at 03:00. The 01:00 dispatch may cancel it. Then clear either exit.',
      relief:'01:00 confirms handover. At 03:00 be within 900 m of departure. Then clear either exit.',
      berth:'Within 900 m at 03:00. If Bergen is late, hold until she arrives or shore relief at 04:00.',
      exchange:'Book at 01:00. East pilots receive a revised sailing schedule at 02:00 and may switch to West.',
      slot:'Start on Auto toward East exit. At 01:00 take East with shore relief or wait for Bergen and use West exit.',
      queue:'At 01:00 Bergen is held. Be beyond 900 m at 03:00.',
      recall:'01:00 cancels handover. At 03:00 be beyond 900 m from departure. Then clear either exit.'
    }[duty]
    for(const el of root.querySelectorAll('[data-size]'))el.setAttribute('aria-pressed',String(size===el.dataset.size))
    for(const el of root.querySelectorAll('[data-helm]'))el.setAttribute('aria-pressed',String(el.dataset.helm===(helm??(outer?'auto':'manual'))))
    get('#crewScope').textContent=[
      '60s shared. Quarters fits with either Workshop or Stores.',
      '90s shared. Budget covers all three jobs. One kit aboard.',
      '30s shared. Choose Stores or Quarters. Workshop needs 15s more.'
    ][watch]
    get('#assignment').hidden=size!=='ocean'
    get('#featuredHeading').hidden=size==='ocean'
    if(sheet.hidden)map.textContent=location()
    for(const el of root.querySelectorAll('[data-brief]')){
      el.setAttribute('aria-pressed',String(seed!==null&&el.dataset.brief===(kelda?'kelda':sealed?'watch':'battle')))
    }
    const regional=standard()
    get('#patrolLength').hidden=!regional||seed===null
    get('#timedPatrol').setAttribute('aria-pressed',String(!long))
    get('#longPatrol').setAttribute('aria-pressed',String(long))
    if(regional&&long)go.textContent='Begin patrol'
    const objective=kelda?'Prevent Kelda’s delivery by 11:00':'Hunt Petrel'
    root.previousElementSibling.textContent=size==='ocean'&&seed!==null&&!sealed
      ?objective+' · Return via '+(outer?'West exit':'East exit')
      :'Plan single battle'
    const presets=size==='ocean'?(kelda?[8,1,4]:featuredOcean(sealed)):size==='crossing'?[145,197,92]:picks
    root.querySelectorAll('[data-preset]').forEach((el,i)=>{
      el.dataset.preset=String(presets[i])
      el.querySelector('small').textContent='#'+presets[i]
    })
    get('#drawPlan').title=size==='ocean'?'Another '+(sealed?'sealed watch':kelda?'Broken convoy battle':'standard battle'):'Random encounter'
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
    const mode=size==='drill'?drillMode(false):size==='crossing'?'crossing':oceanMode()
    const p=planFor(seed,mode,{outer,helm})
    get('#returnChart').innerHTML=planChart(p,outer,p.watch||size==='crossing'&&duty!=='crossing')
    for(const [route,g] of [['north',p.main],['outer',p.alternate]]){
      const label=document.createElement('small')
      const seconds=Math.ceil((Math.hypot(g.x,g.y)-g.radius)/(16*.514444))
      label.textContent=g.radius+' m radius · '+clock(seconds)+(size==='ocean'&&!sealed&&!kelda?' still water':'')
      get('[data-route='+route+']').append(label)
    }
    const {entry,guided,speed}=p.opening
    const destination=outer?p.alternate:p.main
    const arrival=entry?'Reach circle ~'+clock(entry):regional&&long?'No arrival by '+clock(p.deadline):'No arrival by deadline'
    const warning=p.opening.conflict==='Transit during hold'?'Closure interrupts hold':p.opening.conflict?'Hold blocked until '+clock(p.opens):''
    if(p.watch){
      go.textContent='Start paused'
      get('#sailingNote').innerHTML='<strong>Sealed watch · Manual · '+speed+' kn</strong>'+
        'Orders at 01:00 tell you which side of the 900 m ring to be on at 03:00.<br>'+
        pilotTimes(p)+' · Limit '+clock(p.deadline)+'<br>'+
        'Holds swap if Fjord arrives alone by '+clock(p.pilotAt)+'.'
      return
    }
    if(slot){
      get('#sailingNote').innerHTML='<strong>Auto · 16 kn · East exit</strong>'+
        p.weather+' · East closed '+clock(p.closes)+'–'+clock(p.opens)+'.<br>'+
        'Choose one pilot slot at 01:00. Complete the exit hold before your slot closes.'
      return
    }
    if(regional){
      get('#sailingNote').innerHTML='<strong>'+(guided?'Auto':'Manual')+' · '+speed+' kn · '+arrival+'</strong>'+
        p.weather+' · '+(long?'':clock(p.deadline)+' limit · ')+'East exit closed '+clock(p.closes)+'–'+clock(p.opens)+
        (long?'.<br>Assignment expires at 22 min. Stay out up to 2 game hours. No scheduled damage.<br>Return after completion or expiry · '+destination.name+' · Hold '+destination.hold+' s.':
          '.<br>After the objective, stay inside the '+destination.name+' for '+destination.hold+' s. Traffic restarts the timer.')+
        (warning?'<br><b>'+warning+'</b>':'')
      return
    }
    get('#sailingNote').innerHTML='<strong>'+(guided?'Auto':'Manual')+' · '+speed+' kn · '+arrival+'</strong>'+
      p.weather+' · '+clock(p.deadline)+' limit · East closed '+clock(p.closes)+'–'+clock(p.opens)+'.<br>'+
      (size==='ocean'&&kelda?ferryNotice(seed)+(p.main.hold!==p.alternate.hold?'<br>03:00–04:00 · Watch with pilot · ':'<br>03:00 · Arrival watch · ')+recordCost+' s of crew time.<br>':'')+
      (warning?'<b>'+warning+'.</b><br>':'')+
      (p.main.hold!==p.alternate.hold?'Return holds · '+pilotTimes(p):'After the objective, hold '+destination.name+' for '+destination.hold+' s.')+
      (p.main.hold!==p.alternate.hold?(kelda?'<br>Unreserved pilot moves if Fjord arrives alone · ':'<br>Fjord’s solo arrival swaps holds · Due ')+clock(p.pilotAt):size==='ocean'?'<br>Fjord · Pilot due '+clock(p.pilotAt)+'. Traffic can reset the West exit timer.':size==='crossing'?'<br><b>Convoy traffic can reset the West exit timer.</b>':'')
  }
  get('#fleetClash').onclick=()=>{fleetClash=!fleetClash;update()}
  get('#timedPatrol').onclick=()=>{long=false;update()}
  get('#longPatrol').onclick=()=>{long=true;update()}
  for(const el of root.querySelectorAll('[data-duty]'))el.onclick=()=>{duty=el.dataset.duty;update()}
  for(const el of root.querySelectorAll('[data-size]'))el.onclick=()=>{size=el.dataset.size;update()}
  for(const el of root.querySelectorAll('[data-helm]'))el.onclick=()=>{if(!departure().slot)chosenHelm=el.dataset.helm;update()}
  get('#openCrossing').onclick=openCrossing
  // Intermediate digits can refer to the other assignment.
  field.oninput=()=>update(false)
  field.onchange=()=>update()
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go.click()}}
  for(const el of root.querySelectorAll('[data-brief]'))el.onclick=()=>{
    kelda=el.dataset.brief==='kelda'
    field.value=remembered[kelda?2:Number(el.dataset.brief==='watch')]
    update()
  }
  get('#drawPlan').onclick=()=>{
    field.value=size==='ocean'?drawDeparture(sealed,parseEncounter(field.value)):crypto.getRandomValues(new Uint32Array(1))[0]
    update()
  }
  for(const el of root.querySelectorAll('[data-preset]'))el.onclick=()=>{field.value=el.dataset.preset;update()}
  for(const el of root.querySelectorAll('[data-route]'))el.onclick=()=>{if(!departure().slot)chosenOuter=el.dataset.route==='outer';update()}
  for(const el of root.querySelectorAll('[data-watch]'))el.onclick=()=>{watch=Number(el.dataset.watch);update()}
  go.onclick=e=>{
    e.stopPropagation()
    const seed=parseEncounter(field.value)
    const {outer,helm}=departure()
    if(seed!==null)launch(seed,outer,watch,true,size==='drill'?drillMode(true):size==='crossing'?duty:oceanMode(),helm)
  }
  update()
  field.focus()
  field.select()
}
