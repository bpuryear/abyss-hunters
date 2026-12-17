import {navalRegister} from './naval-register.js'
import {regions,transitRegion} from './regions.js'
import {depthPractice} from './shelf-ui.js'
import {regionalChart} from './regional-chart.js'
import {drawDeparture,featuredOcean,isWatch} from './ocean-choice.js'
import {pilotTimes} from './return-pilot.js'
import {openCrossing} from './late-crossing.js'
import {parseEncounter,planFor,watches} from './planner.js'
import {planChart} from './plan-chart.js'
import {clock} from './operations.js'
import {ferryNotice} from './ferry.js'
import {recordCost} from './cargo.js'

const picks=[97,197,92]
// Editorial difficulty reflects decision load. It never changes a departure.
const missions={
  battle:['Open ocean','Standard','Hunt Petrel, then return through your chosen exit.'],
  long:['Long patrol','Demanding','Hunt Petrel by 22:00. You can stay at sea after expiry, but missing the deadline costs the assignment.'],
  kelda:['Broken convoy','Demanding','Prevent Kelda’s delivery by 11:00. An arrival watch can reverse your objective.'],
  watch:['Sealed watch','Demanding','Read the dispatch at 01:00. It determines where to be at 03:00.'],
  crossing:['Convoy crossing','Standard','Hunt Petrel. Clear either exit while the convoy passes.'],
  sealed:['Sealed orders','Demanding','Plan a handover within 900 m at 03:00. The 01:00 dispatch may cancel it. Then clear either exit.'],
  relief:['Watch relief','Standard','Handover is confirmed at 01:00. Stay within 900 m of departure at 03:00. Then clear either exit.'],
  recall:['Early recall','Standard','At 01:00 the handover is cancelled. Be beyond 900 m at 03:00. Then clear either exit.'],
  berth:['Bergen','Standard','Stay within 900 m at 03:00. If Bergen is late, wait for her arrival or shore relief at 04:00.'],
  queue:['Bergen held','Standard','At 01:00 Bergen is held in port. Be beyond 900 m at 03:00.'],
  slot:['Pilot slots','Demanding','At 01:00 take East with shore relief or wait for Bergen and use West.'],
  exchange:['Exchange','Demanding','Book at 01:00. East pilots receive a revised schedule at 02:00 and may switch to West.'],
  drill:['Coastal drill','Introductory','Hunt Petrel and return through either exit on a short coastal route.']
}

function transitLabel({name,role,nation}){
  const includesRole=name.toLowerCase().endsWith(' '+role.toLowerCase())
  return (includesRole?[name,nation]:[name,role,nation]).join(' · ')
}

export function chooseEncounter(show,launch){
  let region=2,mission='battle',long=false
  let chosenOuter=false,watch=0,chosenHelm
  const remembered={battle:1,watch:15,kelda:8}
  const regional=()=>mission==='battle'||mission==='long'
  const ocean=()=>regional()||mission==='watch'||mission==='kelda'
  const manualOnly=()=>regional()||mission==='watch'
  const seedKey=()=>regional()?'battle':mission
  const departure=()=>['slot','exchange'].includes(mission)
    ?{slot:true,outer:false,helm:'auto'}
    :{slot:false,outer:chosenOuter,helm:manualOnly()?'manual':chosenHelm}
  function mode(){
    if(mission==='drill'&&transit.value)return transit.value
    if(regional())return (mission==='long'?'ocean207-':'ocean199-')+region
    if(mission==='watch')return 'ocean112'
    if(mission==='kelda')return 'kelda155'
    return mission
  }
  show('Custom patrol',`<div id="planner">
    <div class="planStamp">
      <button id="areaMap" aria-expanded="false" aria-controls="areaSheet">Area chart</button>
      <button id="practiceDepth" hidden>Depth practice</button>
    </div>
    <div id="areaSheet" hidden></div>
    <div class="planGrid">
      <section id="assignments" role="group" aria-label="Assignments">
        <h3>Assignments</h3>
        ${Object.entries(missions).map(([id,[name]])=>{
          const attr=['battle','long','kelda','watch'].includes(id)?'data-brief="'+id+'"':id==='drill'?'data-size="drill"':'data-duty="'+id+'"'
          const key=id==='long'?'id="longPatrol"':id==='battle'?'id="timedPatrol"':''
          return '<button data-mission="'+id+'" '+attr+' '+key+'>'+name+'</button>'
        }).join('')}
      </section>
      <section id="missionBrief" aria-label="Selected briefing">
        <div class="planSummary" aria-live="polite">
          <div id="planFacts">Sable · 1987</div>
          <h4 id="missionName"></h4>
          <p id="missionOrder"></p>
          <label id="crossingChoice" hidden>Transit vessel
            <select id="transitHull">
              <option value="">Scheduled traffic</option>
              ${[1987,1917,1943,1944].map(year=>'<optgroup label="'+year+' · '+regions.find(r=>r.year===year).name+'">'+
                navalRegister.filter(v=>v.year===year).map(v=>'<option value="transit-'+v.model+'">'+transitLabel(v)+'</option>').join('')+'</optgroup>').join('')}
            </select>
          </label>
          <dl>
            <dt>Difficulty</dt><dd id="planDifficulty"></dd>
            <dt>Duration</dt><dd id="planDuration"></dd>
            <dt>Start</dt><dd id="planStart"></dd>
            <dt>Exit</dt><dd id="planExit"></dd>
          </dl>
        </div>
        <div id="returnChart"></div>
        <div id="sailingNote"></div>
      </section>
    </div>
    <div id="advancedSettings" hidden>
      <section>
        <h3>Conditions</h3>
        <div class="planOptions">${picks.map(seed=>'<button data-preset="'+seed+'">'+planFor(seed).weather+'<small>#'+seed+'</small></button>').join('')}</div>
        <div class="planEntry"><label for="encounterNumber">Scenario ID</label><input id="encounterNumber" inputmode="numeric" autocomplete="off" value="1" aria-describedby="planError"><button id="drawPlan">Random</button></div>
        <div id="planError" role="alert" hidden>Enter a number from 0 to 4294967295.</div>
        <h3>Return route <span>Direct at constant 16 kn</span></h3>
        <div class="planOptions"><button data-route="north">East exit</button><button data-route="outer">West exit</button></div>
        <div class="helmPick">
          <h3>Departure helm</h3>
          <div class="planOptions">
            <button data-helm="manual">Manual · 9 kn</button>
            <button data-helm="auto">Auto · 16 kn</button>
          </div>
        </div>
      </section>
      <section>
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
    <div class="planFooter">
      <button data-act="close">Back</button>
      <button id="openCrossing" hidden>Route trial</button>
      <button id="advancedPlan" aria-controls="advancedSettings" aria-expanded="false">Advanced</button>
      <button data-act="launchPlan">Start</button>
    </div>
  </div>`,'',true)
  const root=document.getElementById('planner')
  const get=q=>root.querySelector(q)
  const transit=get('#transitHull')
  transit.onchange=()=>update()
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
  const advanced=get('#advancedSettings'),toggle=get('#advancedPlan')
  const list=[...root.querySelectorAll('[data-mission]')]
  const selected=()=>get('[data-mission][aria-pressed=true]')
  const title=root.previousElementSibling
  function details(open){
    if(!open&&go.disabled){
      field.focus()
      return
    }
    advanced.hidden=!open
    get('.planGrid').hidden=open
    get('#openCrossing').hidden=!open
    get('[data-act=close]').hidden=open
    go.hidden=open
    map.hidden=open
    toggle.setAttribute('aria-expanded',String(open))
    toggle.textContent=open?'Review briefing':'Advanced'
    title.textContent=open?'Advanced · '+selected().textContent:'Custom patrol'
    if(open){
      field.focus()
      field.select()
    }else{
      selected().scrollIntoView({block:'nearest'})
      toggle.focus()
    }
  }
  toggle.onclick=()=>details(advanced.hidden)
  const areaIndex=()=>regional()?region:transitRegion(mode())
  const location=()=>regions[areaIndex()].name+' · Area chart'
  function showArea(){
    regionalChart(sheet,mission==='kelda'?1:0,areaIndex(),regional()?i=>{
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
    if(e.key!=='Escape')return
    if(!sheet.hidden){
      e.preventDefault()
      map.click()
    }else if(!advanced.hidden){
      e.preventDefault()
      if(go.disabled)field.value=lastValid
      update()
      details(false)
    }
  }
  let lastValid=field.value
  function update(commit=true){
    const seed=parseEncounter(field.value)
    if(commit&&seed!==null)lastValid=field.value
    if(ocean()&&seed!==null){
      if(manualOnly())mission=isWatch(seed)?'watch':long?'long':'battle'
      if(commit)remembered[seedKey()]=seed
    }
    const sealed=mission==='watch',kelda=mission==='kelda'
    const crossing=!ocean()&&mission!=='drill'
    const paused=sealed||crossing&&mission!=='crossing'
    const {slot,outer,helm}=departure()
    get('.helmPick').hidden=manualOnly()
    get('[data-helm=manual]').disabled=slot
    get('[data-route=outer]').disabled=slot
    for(const el of list){
      const active=el.dataset.mission===mission
      el.setAttribute('aria-pressed',String(active))
      el.tabIndex=active?0:-1
    }
    const [name,difficulty,order]=missions[mission]
    if(!advanced.hidden)title.textContent='Advanced · '+name
    get('#missionName').textContent=name
    get('#missionOrder').textContent=order
    get('#crossingChoice').hidden=mission!=='drill'
    get('#planDifficulty').textContent=difficulty
    get('#planStart').textContent=paused?'Paused chart':'Live exterior'
    get('#planFacts').textContent='Sable · '+regions[transitRegion(mode())].year
    if(sheet.hidden)map.textContent=location()
    for(const el of root.querySelectorAll('[data-helm]'))el.setAttribute('aria-pressed',String(el.dataset.helm===(helm??(outer?'auto':'manual'))))
    get('#crewScope').textContent=[
      '60s shared. Quarters fits with either Workshop or Stores.',
      '90s shared. Budget covers all three jobs. One kit aboard.',
      '30s shared. Choose Stores or Quarters. Workshop needs 15s more.'
    ][watch]
    const presets=ocean()?(kelda?[8,1,4]:featuredOcean(sealed)):crossing?[145,197,92]:picks
    root.querySelectorAll('[data-preset]').forEach((el,i)=>{
      el.dataset.preset=String(presets[i])
      el.querySelector('small').textContent='#'+presets[i]
    })
    get('#drawPlan').title=ocean()?'Another '+(sealed?'sealed watch':kelda?'Broken convoy battle':'standard battle'):'Random encounter'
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
    const p=planFor(seed,mode(),{outer,helm})
    get('#planDuration').textContent=p.deadline===7200?'2 h':p.deadline%60?clock(p.deadline)+' limit':p.deadline/60+' min'
    get('#planExit').textContent=(outer?p.alternate:p.main).name
    get('#returnChart').innerHTML=planChart(p,outer,paused)
    for(const [route,g] of [['north',p.main],['outer',p.alternate]]){
      const label=document.createElement('small')
      const seconds=Math.ceil((Math.hypot(g.x,g.y)-g.radius)/(16*.514444))
      label.textContent=g.radius+' m radius · '+clock(seconds)+(regional()?' still water':'')
      get('[data-route='+route+']').append(label)
    }
    const {entry,guided,speed}=p.opening
    const destination=outer?p.alternate:p.main
    const arrival=entry?'Exit entry at ~'+clock(entry):'Change course or speed to reach the exit'
    const warning=p.opening.conflict==='Transit during hold'?'Closure interrupts hold':p.opening.conflict?'Hold blocked until '+clock(p.opens):''
    if(p.watch){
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
    if(regional()){
      get('#sailingNote').innerHTML='<strong>'+(guided?'Auto':'Manual')+' · '+speed+' kn · '+arrival+'</strong>'+
        p.weather+' · East exit closed '+clock(p.closes)+'–'+clock(p.opens)+
        (long?'.<br>No scheduled damage. Return after completion or expiry · '+destination.name+' · Hold '+destination.hold+' s.':
          '.<br>After the objective, stay inside the '+destination.name+' for '+destination.hold+' s. Traffic restarts the timer.')+
        (warning?'<br><b>'+warning+'</b>':'')
      return
    }
    get('#sailingNote').innerHTML='<strong>'+(guided?'Auto':'Manual')+' · '+speed+' kn · '+arrival+'</strong>'+
      p.weather+' · East closed '+clock(p.closes)+'–'+clock(p.opens)+'.<br>'+
      (kelda?ferryNotice(seed)+'.<br>File a diversion or take arrival watch (03:00–06:00) for '+recordCost+' s of crew time.'+
        (p.main.hold!==p.alternate.hold?' Pilot reservations close at 04:00.':'')+'<br>':'')+
      (warning?'<b>'+warning+'.</b><br>':'')+
      (p.main.hold!==p.alternate.hold?'Return holds · '+pilotTimes(p):'After the objective, hold '+destination.name+' for '+destination.hold+' s.')+
      (p.main.hold!==p.alternate.hold?(kelda?'<br>Unreserved pilot moves if Fjord arrives alone · ':'<br>Fjord’s solo arrival swaps holds · Due ')+clock(p.pilotAt):ocean()?'<br>Fjord · Pilot due '+clock(p.pilotAt)+'. Traffic can reset the West exit timer.':crossing?'<br><b>Convoy traffic can reset the West exit timer.</b>':'')
  }
  for(const el of list)el.onclick=()=>{
    mission=el.dataset.mission
    long=mission==='long'
    if(ocean())field.value=remembered[seedKey()]
    update()
  }
  get('#assignments').onkeydown=e=>{
    const i=list.indexOf(e.target)
    const next={ArrowDown:(i+1)%list.length,ArrowUp:(i+list.length-1)%list.length,Home:0,End:list.length-1}[e.key]
    if(i<0||next===undefined)return
    e.preventDefault()
    list[next].click()
    list[next].focus()
  }
  for(const el of root.querySelectorAll('[data-helm]'))el.onclick=()=>{if(!departure().slot)chosenHelm=el.dataset.helm;update()}
  get('#openCrossing').onclick=openCrossing
  // Intermediate digits can refer to the other assignment.
  field.oninput=()=>update(false)
  field.onchange=()=>update()
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();details(false)}}
  get('#drawPlan').onclick=()=>{
    field.value=ocean()?drawDeparture(mission==='watch',parseEncounter(field.value)):crypto.getRandomValues(new Uint32Array(1))[0]
    update()
  }
  for(const el of root.querySelectorAll('[data-preset]'))el.onclick=()=>{field.value=el.dataset.preset;update()}
  for(const el of root.querySelectorAll('[data-route]'))el.onclick=()=>{if(!departure().slot)chosenOuter=el.dataset.route==='outer';update()}
  for(const el of root.querySelectorAll('[data-watch]'))el.onclick=()=>{watch=Number(el.dataset.watch);update()}
  go.onclick=e=>{
    e.stopPropagation()
    const seed=parseEncounter(field.value)
    const {outer,helm}=departure()
    // The original coastal journal uses the boolean offshore flag.
    if(seed!==null)launch(seed,outer,watch,true,mission==='drill'&&!transit.value?true:mode(),helm)
  }
  update()
  selected().focus()
}
