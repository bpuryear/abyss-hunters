import {forecast} from './sim.js'
import {currentAt} from './current.js'
import {startCareerPatrol,approachCourses,freeHeading} from './captain-patrol.js'
import {mailSite,trafficUTC,offersFreePier,afterFerryDeadline,utc,campaignSeeds,diversionAt,pierSite,recorderSite,recoveryOffered,reliefScheduled,reopenAt,surveySite,surveyOffered,surveySeconds,westStart,westEnd} from './captain-calendar.js'

const date='18 June 1984 · 06:00 UTC'
const theatre='Norwegian Sea · Fictional conflict'

export function captainForm(show,onName,name='',seed=7){
  show('New campaign',`
    <form id="captainForm">
      <div class="commission">
        <div class="captainStamp">Royal Navy</div>
        <strong>HMS Sable</strong>
        Trafalgar class · Faslane
      </div>
      <div class="captainDate">${date}</div>
      ${theatre}
      <label for="captainName">Captain’s name</label>
      <div class="nameLine">
        <span>Commander</span>
        <input id="captainName" autofocus required maxlength="40" autocomplete="off" spellcheck="false">
      </div>
      <details id="campaignAdvanced">
        <summary>Advanced</summary>
        <label>Scenario seed
          <select id="scenarioSeed">
            ${campaignSeeds.map(n=>`<option value="${n}" ${n===seed?'selected':''}>${n} · Lark ${reliefScheduled(n)?'available':'unavailable'}</option>`).join('')}
          </select>
        </label>
        <p>The seed sets local conditions and the relief schedule for both patrols.</p>
      </details>
      <button id="choosePatrol" class="sail">Choose first patrol</button>
    </form>`,'Back',false,'captain')
  const input=document.getElementById('captainName')
  input.value=name
  input.oninput=()=>input.setCustomValidity('')
  input.form.onsubmit=e=>{
    e.preventDefault()
    const trimmed=input.value.trim()
    if(!trimmed||/[<>\p{Cc}\p{Cf}]/u.test(trimmed)){
      input.setCustomValidity(trimmed?'Leave out angle brackets and control characters.':'Enter a captain’s name.')
      input.reportValidity()
      return
    }
    onName(trimmed,Number(document.getElementById('scenarioSeed').value))
  }
  input.focus()
}

// Schematic coastal inset. Exit distances are measured from Sable at departure.
export function campaignExits(seed){
  // Use the same weather and traffic setup as the actual departure.
  const {main,alternate}=startCareerPatrol('ferry',false,seed).battle.traffic
  function project({x,y,hold}){
    return {x:270+x*.021,y:Math.round((223-y*.021)*10)/10,
      km:(Math.hypot(x,y)/1000).toFixed(1),hold}
  }
  return {east:project(main),west:project(alternate)}
}

// Project only the opening helm orders, through the public pickup deadline.
// Lark moves while Sable turns out of port. The pier stays put.
export function pickupApproach(seed,linden,mail,visit){
  return transferWindow(seed,mail,freeHeading(linden),visit,linden)
}

function transferWindow(seed,mail,heading,visit,linden=mail){
  const s=startCareerPatrol('explore',mail,seed,false,linden,!mail)
  s.targetHeading=heading
  const due=mail?mailSite(0).due:pierSite.due
  let window
  forecast(s,false,(t,x,y)=>{
    const site=mail?mailSite(t):pierSite
    if(Math.hypot(x-site.x,y-site.y)>site.radius)return
    if(!window)window={start:t,end:t}
    else if(t===window.end+1)window.end=t
    if(t===window.end)visit?.(t,x,y)
  },undefined,undefined,undefined,due)
  return window
}

function pickupPreview(seed,linden,mail,speed){
  const site=mail?mailSite(0):pierSite
  const window=pickupApproach(seed,linden,mail)
  const timing=window?'In range '+trafficUTC(window.start,window.end):'This course misses '+site.name
  return 'Optional '+(mail?'mail from Lark':'supplies at West Pier')+' · Use Orders within '+site.radius+' m by '+utc(site.due)+' UTC. '+
    'At '+speed+' kn · '+timing+'. Deliver to Faslane for one assist.'
}

// Straight legs at departure speed, via the initial task position. The exit
// hold begins at the near edge. A closure interrupts and resets that hold.
export function patrolEstimate(choice,seed,linden=false,freePier=false,freeMail=false){
  const s=startCareerPatrol(choice,freeMail,seed,false,linden,freePier),{traffic,career}=s.battle
  const task=career.survey??career.pickup??(choice==='ferry'?career.ferry:linden?surveySite:s)
  const first=choice==='free'||choice==='ferry'
  const flow=currentAt(s.battle.current,s.depth)
  function leg(from,to,radius=0){
    const x=to.x-from.x,y=to.y-from.y,d=Math.hypot(x,y)
    if(!d)return 0
    const along=(x*flow.x+y*flow.y)/d,cross=(x*flow.y-y*flow.x)/d
    return (d-radius)/(Math.sqrt((s.speed*.514444)**2-cross**2)+along)
  }
  function route(exit,close,open,stop,via){
    const travel=(stop.elapsed??leg(s,stop))+(via?leg(stop,via):0)+leg(via??stop,exit,exit.radius)
    const arrival=Math.ceil(travel)+(career.survey?surveySeconds:0)
    // Fjord can move the pilot between exits after departure.
    const short=Math.min(traffic.main.hold,traffic.alternate.hold)
    const long=Math.max(traffic.main.hold,traffic.alternate.hold)
    const waits=hold=>arrival<open&&arrival+hold>close
    const minutes=hold=>((waits(hold)?open:arrival)+hold)/60
    return {low:Math.floor(minutes(short)),high:Math.ceil(minutes(long)),delayed:waits(long),selected:exit.name===s.goal.name}
  }
  const exits=(stop,via)=>({
    east:route(traffic.main,first?Infinity:diversionAt,reopenAt,stop,via),
    west:route(traffic.alternate,career.survey?westStart:Infinity,westEnd,stop,via)
  })
  const estimate={speed:s.speed,...exits(task)}
  if(choice==='recovery'||career.survey)estimate.pier={...exits(task,pierSite),minutes:Math.ceil(leg(task,pierSite)/60)}
  const mail=choice==='onward'||career.larkSailing
  if(mail||choice==='replacement'||career.freePier){
    // The transfer can happen before the site centre. Assigned pickups
    // happen on first contact. Free captains can turn on any eligible tick.
    const assigned=choice!=='explore'
    const heading=assigned?approachCourses[choice].heading:freeHeading(mail)
    let pickup
    transferWindow(seed,mail,heading,(elapsed,x,y)=>{
      if(pickup&&assigned)return
      const candidate=exits({elapsed,x,y})
      if(!pickup)pickup=candidate
      else for(const side of ['east','west']){
        pickup[side].low=Math.min(pickup[side].low,candidate[side].low)
        pickup[side].high=Math.max(pickup[side].high,candidate[side].high)
        pickup[side].delayed||=candidate[side].delayed
      }
    })
    if(assigned)Object.assign(estimate,pickup)
    else if(mail)estimate.mail=pickup
    else estimate.pier=pickup
  }
  return estimate
}

function estimateText(choice,linden,{east,west,speed,pier,mail},volunteer){
  const optional=pier??mail
  if(optional||volunteer){
    const recovery=choice==='recovery',survey=choice==='survey'
    const cell=(r,selected)=>`<td${selected?' class="chosenExit"':''}>${r.low}–${r.high} min${r.delayed?' · May wait':''}</td>`
    const row=(label,r)=>`<tr><th scope="row">${label}</th>${cell(r.east,east.selected)}${cell(r.west,west.selected)}</tr>`
    const base=recovery?'Recorder only':survey?'Survey only':linden?'Via Linden':'Direct return'
    return `<table>
      <caption>Est. time away at ${speed} kn · Includes holds, excludes slowing</caption>
      <thead><tr><th scope="col">Route</th><th scope="col"${east.selected?' class="chosenExit"':''}>East exit</th><th scope="col"${west.selected?' class="chosenExit"':''}>West exit</th></tr></thead>
      <tbody>
        ${row(base,{east,west})}
        ${volunteer?row('Report only',volunteer)+row('Report + pier',volunteer.pier):
          row(mail?'Via Lark (022°)':recovery||survey?'+ West Pier':'Via West Pier (338°)',optional)}
      </tbody>
    </table>`
  }
  const line=(label,r)=>`<span${r.selected?' class="chosenExit"':''}>${label} · ${r.low}–${r.high} min${r.delayed?' · May wait':''}</span>`
  const via=choice==='onward'?'Via Lark (022°)':choice==='replacement'?'Via West Pier (334°)':linden?'Via Linden':choice==='free'||choice==='explore'?'Direct return':'Via pickup'
  return `<b>${via} at ${speed} kn · Est. time away incl. holds</b><div>${line('East',east)}${line('West',west)}</div>`
}

function chart(mission,choice,exits,linden,freePier,volunteer){
  const survey=choice==='survey',recovery=choice==='recovery'
  const first=mission==='ferry',pier=mission==='replacement'&&!survey
  const free=choice==='free'||choice==='explore'
  const west=free?!linden:pier
  // Same north-up offsets as the departure chart, 21 SVG units per km.
  const x=recovery?270+recorderSite.x*.021:pier?249:first||survey?291:280.5
  const y=recovery?223-recorderSite.y*.021:170.5
  const waypoint=recovery?recorderSite.name:survey?'Linden Roads':first?'Morrow':pier?'West Pier':'Lark'
  const pending=!free
  const visible=pending||first||mission==='onward'||freePier
  const pierX=270+pierSite.x*.021,pierY=223-pierSite.y*.021
  const description=volunteer?'Free patrol. Optional report at Linden Roads, then optional supplies at West Pier.':freePier?'Free patrol. West Pier supplies are optional.':recovery?'Recover the recorder first. West Pier is optional, 600 m east of the recorder.':linden?'Linden Roads · Free patrol.':survey?'Survey at Linden Roads first. West Pier is optional, 2 km west of the survey.':pending?'Pickup at '+waypoint+' first.':first?'Morrow is optional.':'Free patrol.'
  const exit=(name,x,y,selected,side)=>{
    const ink=selected?(pending?'#f3ebd3':'#ffce77'):'#a6efca'
    return `<g fill="${ink}">
      <circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${ink}" stroke-width="2" ${selected?'':'stroke-dasharray="3 3"'}/>
      ${selected?`<circle cx="${x}" cy="${y}" r="3"/>`:''}
      <text x="${x+side*15}" y="${y+5}" text-anchor="${side<0?'end':'start'}">${name} exit</text>
    </g>`
  }
  return `
<svg class="departureChart" viewBox="0 0 540 288" role="img" aria-label="Norwegian Sea. ${description} ${west?'West':'East'} exit selected for return. ${first?'':'North Haven closed.'}">
${chartCoast}
  <path d="M270 223L${pending?x:linden?exits.east.x:exits.west.x} ${pending?y:linden?exits.east.y:exits.west.y}" fill="none" stroke="#ffce77" stroke-width="3" stroke-dasharray="6 5" opacity="${pending?'.45':'1'}"/>
  ${pending?`<g id="courseArrow" fill="#fff">
    <path d="M-1.6 0V-26H-7L0 -39L7 -26H1.6V0Z"/>
    <text y="-8" font-weight="700"></text>
  </g>`:''}
  ${exit('West',exits.west.x,exits.west.y,west,1)}
  ${exit('East',exits.east.x,exits.east.y,!west,-1)}
  ${visible?`<g fill="currentColor" color="${pending?'#ffce77':'#a6efca'}">
    <circle cx="${x}" cy="${y}" r="${recovery?7:10}" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="4"/>
    ${mission==='onward'?'<path d="M292 170h18l-6 -5v10l6 -5" stroke="currentColor" stroke-width="2"/>':''}
    <text x="${pier?x-16:x+18}" y="${pier?y+5:y-13}" text-anchor="${pier?'end':'start'}" font-weight="700">${waypoint}${freePier||free&&mission==='onward'?' · Optional':survey?' · Survey':pending?' · Pickup':''}</text>
  </g>`:''}
  ${volunteer?`<g fill="#a6efca">
    <circle cx="291" cy="170.5" r="9" fill="none" stroke="#a6efca" stroke-width="2"/>
    <text x="307" y="160">Linden Roads · Report</text>
  </g>`:''}
  ${survey||volunteer?`<g fill="#a6efca">
    <circle cx="${pierX}" cy="${pierY}" r="3.5"/>
    <path d="M${pierX} ${pierY}l-16 -16h-12" fill="none" stroke="#a6efca" stroke-width="1.5"/>
    <text x="215" y="159" text-anchor="end">West Pier · Optional</text>
  </g>`:recovery?`<g fill="#a6efca">
    <circle cx="${pierX}" cy="${pierY}" r="3.5"/>
    <path d="M${pierX} ${pierY}l20 -20h14" fill="none" stroke="#a6efca" stroke-width="1.5"/>
    <text x="289" y="155">West Pier · Optional</text>
  </g>`:''}
  ${linden&&!visible&&!volunteer?'<circle cx="291" cy="170.5" r="9" fill="none" stroke="#a6efca" stroke-width="2"/>':''}
  ${linden&&!volunteer?'<text x="325" y="190" fill="#ffce77">Linden Roads</text>':''}
  ${free&&!linden?`<text x="104" y="${volunteer?190:158}" fill="#ffce77">West Sound</text>`:''}
  <circle cx="270" cy="223" r="7" fill="#fff"/>
  <text x="270" y="250" text-anchor="middle" font-weight="700">HMS Sable</text>
  <text x="280" y="21" text-anchor="middle">North Haven</text>
  ${first?'':'<text x="280" y="41" text-anchor="middle" fill="#ffb095">CLOSED</text>'}
  <path d="M29 42l-8 19 8 -5 8 5Z" fill="#fff"/>
  <text x="29" y="33" text-anchor="middle">N</text>
  <text x="290" y="276" text-anchor="middle" class="chartNote">SCHEMATIC · NOT TO SCALE</text>
</svg>`
}

export function patrolBoard(show,name,onSail,onBack,seed=7){
  departureBoard(show,name,onSail,onBack,'ferry',
    '<p><b>06:00</b> · Ferry Morrow requests a passenger transfer at Linden Roads.</p><p><b>06:20</b> · Storm forecast for North Haven.</p>',undefined,'ferry',seed)
}

export function secondBoard(show,career,sail,back,stay,selection,linden=false,orders=new Set()){
  const {responder,reliefAvailable}=afterFerryDeadline(career.portReport)
  const onward=responder==='Sable'&&reliefAvailable
  const yesterday=career.portReport.at===null&&reliefAvailable?'06:15 UTC · Lark will cover the ferry and cancel its supply run.':
    responder==='Lark'?'Lark covered the ferry, cancelling its supply run.':
    responder==='Sable'?'Sable brought Morrow’s passengers home.':'Morrow’s request remains open.'
  const survey=surveyOffered(career),recovery=recoveryOffered(career)
  const forecast=career.portReport.time<1200
  const storm=forecast?'Storm forecast for North Haven.':'Storm closed North Haven through Thursday.'
  const today=onward?'Lark sails with the island mail.':
    reliefAvailable?'Supplies await pickup at West Pier.':'Lark unavailable from departure · Supplies at West Pier.'
  const request=recovery?
    `<p>${forecast?'Storm risk · Plan to recover the weather recorder if it breaks loose.':'The storm tore a weather recorder loose.'} Ferry duty leaves Lark unavailable. Signal ends after ${utc(recorderSite.due)} UTC.</p>`:
    survey?'<p>Passengers still waiting · Weather report requested.</p>':''
  function confirm(choice,area){
    const cost=recovery?'The recorder will go silent and the West Pier pickup window will close.':
      survey?'Both windows will close. Morrow will stay at Linden Roads without a report.':onward?
      'Lark will sail without meeting Sable. The island mail pickup will expire.':
      'The West Pier pickup window will close while Sable is in port.'
    show('Stay in Faslane?',`
      <p>${cost}</p>
      <p>Skip this departure and save at the 19 June radio watch just before 06:45 UTC. You cannot sail again this morning.</p>
      <button id="keepOrdersAtPort" data-keep-board>Back to orders</button>
      <button id="confirmStay">Stay and advance time</button>`,'')
    const cancel=document.getElementById('keepOrdersAtPort')
    cancel.onclick=()=>secondBoard(show,career,sail,back,stay,choice,area,orders)
    cancel.focus()
    document.getElementById('confirmStay').onclick=stay
  }
  departureBoard(show,career.name,sail,back,onward?'onward':'replacement',
    `<p><b>18 June</b> · ${yesterday}</p><p><b>18 June 06:20</b> · ${storm}</p><p><b>19 June 06:00</b> · ${today}</p>${request}`,confirm,selection,career.seed,survey?'survey':recovery?'recovery':null,linden,orders)
}

const previews={
  ferry:['Ferry request','Arrive by 06:15 UTC','Come within 400 m of Morrow for the transfer, 1 km east and 2.5 km north of departure. East exit selected.'],
  free:['Free patrol','West Sound · No deadline for patrol','Manual helm · 338° ordered. West exit selected. You can still help Morrow by 06:15 UTC.'],
  onward:['Island mail','Meet Lark · 06:00–06:15 UTC','Come within 400 m of Lark to collect island mail. Return via either exit to deliver it. East selected.'],
  replacement:['Pier supplies','Collect by 06:20 UTC','Come within 400 m of West Pier to collect stranded supplies. Return via either exit to deliver them. West selected.'],
  recovery:['Recorder recovery',`Collect by ${utc(recorderSite.due)} UTC`,
    `Come within ${recorderSite.radius} m of the weather recorder at ${recorderSite.maxSpeed} kn or less. Return via either exit to deliver it. West selected.`],
  survey:['Weather survey','Send by 06:20 UTC','Stay within 500 m of Linden Roads at 4 kn or less for 60 continuous seconds. The report goes out automatically. East selected.'],
  explore:['Free patrol','West Sound · No deadline for patrol','Manual helm · 338° ordered. No pickup assigned. West exit selected.']
}

function departureBoard(show,name,onSail,onBack,mission,reports,confirm,selection=mission,seed=7,extra,linden=false,orders=new Set()){
  const first=mission==='ferry',free=first?'free':'explore'
  const survey=extra==='survey',recovery=extra==='recovery'
  const exits=campaignExits(seed)
  show(first?'First patrol':'Second patrol',`
    <div id="patrolBoard">
      <div class="captainIdentity">
        <strong>Commander <bdi id="captainDisplay"></bdi></strong>
        <span>Royal Navy · HMS Sable</span>
        ${first?'<button id="editCaptain">Edit name</button>':'<button id="backToPort">Return to report</button>'}
      </div>
      <div class="departureLayout">
        <section>
          <div class="captainStamp">${theatre}</div>
          <div id="patrolMap"></div>
          <div class="captainDate">${first?date:'19 June 1984 · 06:00 UTC'}</div>
          ${reports}
          <section id="returnEstimate" aria-live="polite" aria-atomic="true"></section>
        </section>
        <section class="patrolOptions">
          <div class="captainStamp">Preview orders</div>
          <div class="patrolPair">
            ${mission===free?'':`<button data-patrol="${mission}">${previews[mission][0]}</button>`}
            ${extra?`<button data-patrol="${extra}">${previews[extra][0]}</button>`:''}
            <button data-patrol="${free}">Free patrol</button>
          </div>
          <div id="freeArea" role="group" aria-label="Free patrol area" hidden>
            <button id="areaWest">West Sound</button>
            <button id="areaLinden">Linden Roads</button>
          </div>
          <div id="patrolBrief" aria-live="polite" aria-atomic="true"></div>
          <div id="openingCourse" role="group" aria-label="Manual starting heading">
            <span>Initial heading</span>
            <button id="keepCourse">036° · Current</button>
            <button id="approachCourse"></button>
          </div>
          <p id="patrolContext"></p>
          <p>East exit ${exits.east.km} km, West ${exits.west.km} km. Start paused. Esc to save.</p>
          ${first?'':`<p id="eastWindow"><b>East exit closed · ${utc(diversionAt)}–${utc(reopenAt)} UTC</b><br>North Haven traffic diverts through East. Wait or use West.</p>`}
          <div class="sailingChoices">
            <button id="sailPatrol" class="sail"></button>
            ${first?'':'<button id="stayPort">Stay in port</button>'}
          </div>
        </section>
      </div>
    </div>`,first?'Back':'',false,'captain')
  const board=document.getElementById('patrolBoard')
  document.getElementById('captainDisplay').textContent=name
  document.getElementById(first?'editCaptain':'backToPort').onclick=()=>onBack()
  const options=board.querySelectorAll('[data-patrol]')
  const sail=document.getElementById('sailPatrol')
  const areas=document.getElementById('freeArea')
  const west=document.getElementById('areaWest'),east=document.getElementById('areaLinden')
  west.onclick=()=>{linden=false;preview(free)}
  east.onclick=()=>{linden=true;preview(free)}
  const course=document.getElementById('openingCourse')
  const keep=document.getElementById('keepCourse'),toward=document.getElementById('approachCourse')
  function selectHeading(choice,approach){
    const angle=approach?approachCourses[choice].heading:36
    const arrow=board.querySelector('#courseArrow')
    arrow.setAttribute('transform','translate(270 223)')
    arrow.firstElementChild.setAttribute('transform','rotate('+angle+')')
    const label=arrow.lastElementChild
    label.setAttribute('x',angle>180?-30:30)
    label.setAttribute('text-anchor',angle>180?'end':'start')
    label.textContent=String(angle).padStart(3,'0')+'°'
    if(approach)orders.add(choice)
    else orders.delete(choice)
    keep.setAttribute('aria-pressed',!approach)
    toward.setAttribute('aria-pressed',approach)
  }
  function preview(choice){
    const visiting=choice===free&&linden
    const freePier=choice==='explore'&&offersFreePier(seed,mission==='replacement')
    const volunteer=survey&&choice==='explore'
    document.getElementById('patrolMap').innerHTML=chart(mission,choice,exits,visiting,freePier,volunteer)
    areas.hidden=choice!==free
    course.hidden=choice===free
    if(!course.hidden){
      const {heading,place}=approachCourses[choice]
      toward.textContent=String(heading).padStart(3,'0')+'° · '+place
      keep.onclick=()=>selectHeading(choice,false)
      toward.onclick=()=>selectHeading(choice,true)
      selectHeading(choice,orders.has(choice))
    }
    west.setAttribute('aria-pressed',!linden)
    east.setAttribute('aria-pressed',linden)
    board.dataset.preview=choice
    const freeMail=choice==='explore'&&mission==='onward'
    const estimate=patrolEstimate(choice,seed,visiting,freePier,freeMail)
    // The report and pier detour use the survey route. Keep the free patrol's
    // selected exit and its separate forecast without Morrow's crossing.
    const reportRoute=volunteer?patrolEstimate('survey',seed):null
    document.getElementById('returnEstimate').innerHTML=estimateText(choice,visiting,estimate,reportRoute)
    for(const option of options)option.setAttribute('aria-pressed',option.dataset.patrol===choice)
    document.getElementById('patrolContext').textContent=first?
      (reliefScheduled(seed)?'If Sable stays away, Lark may cover the ferry and cancel its supply run.':
        'Lark is unavailable. If Sable stays away, Morrow’s passengers will have no relief vessel.'):
      choice==='survey'?`Your report lets Morrow sail at 06:25. West closes for the ferry from 06:37 to 06:39 UTC. Optional pickup by ${utc(pierSite.due)} UTC · Allow ${estimate.pier.minutes} min from Linden at ${estimate.speed} kn plus turning and acceleration.`:
      volunteer?'Morrow calls at 06:03 UTC. Volunteer in Orders or sail on. Reporting at Linden (022°) lets the ferry sail. West closes 06:37–06:39 and resets your hold. Optional stop after reporting · Collect at West Pier by 06:20 UTC. Deliver for one assist.':
      survey?'Without a weather report, Morrow will stay at Linden Roads.':
      choice==='recovery'?`After recovery, West Pier is ${pierSite.x-recorderSite.x} m east. Allow ${estimate.pier.minutes} min at ${estimate.speed} kn plus turning and acceleration. Take supplies by ${utc(pierSite.due)} UTC. Deliver for one West Pier assist.`:
      recovery&&choice==='replacement'?'Taking supplies leaves the recorder at sea when its signal cuts out.':
      recovery?'On free patrol you skip both pickups. The gold line marks the selected return exit.':
      freePier||freeMail?pickupPreview(seed,visiting,freeMail,estimate.speed):
      choice==='explore'?'You choose where to go. The gold line marks the selected return exit.':
      choice==='onward'?'Lark sails east, 2.5 km north of your starting point.':
      'West Pier lies 1 km west and 2.5 km north of your starting point.'
    const [label,heading,detail]=visiting?['Free patrol','Linden Roads · No deadline for patrol',
      'Manual helm · 022° ordered. East exit selected. '+(first?
      'Passing within 400 m of Morrow by 06:15 UTC takes passengers aboard. Turn away to skip.':
      'No pickup assigned.')]:previews[choice]
    const exit=(choice===free&&!visiting)||choice==='replacement'||choice==='recovery'?exits.west:exits.east
    const alternate=choice==='recovery'?`East hold now ${exits.east.hold} s. `:''
    document.getElementById('patrolBrief').innerHTML=`<strong>${heading}</strong>${detail} Hold ${exit.hold} s at the selected exit. ${alternate}${choice===free?'No auto-stop. Q to compare or switch exits.':'Manual helm. No auto-stop. Q compares exits at sea.'}`
    sail.textContent=choice===free?'Sail on free patrol':'Accept '+label.toLowerCase()+' and sail'
    sail.onclick=()=>onSail(choice,visiting,orders.has(choice))
  }
  for(const option of options)option.onclick=()=>preview(option.dataset.patrol)
  if(!first)document.getElementById('stayPort').onclick=()=>confirm(board.dataset.preview,linden)
  preview(selection)
  board.querySelector('[data-patrol][aria-pressed=true]').focus()
}

export const chartCoast=`  <defs>
    <pattern id="seaSquares" width="52" height="52" patternUnits="userSpaceOnUse">
      <path d="M52 0H0V52" fill="none" stroke="#668b89" opacity=".42"/>
    </pattern>
  </defs>
  <rect width="540" height="288" fill="url(#seaSquares)"/>
  <g fill="#62796a" stroke="#a4b8a0" stroke-width="1.4">
    <path d="M0 0H194L178 20 148 15 130 26 154 29 166 47 133 55 141 72 94 53 102 42 85 32 60 51 91 66 101 89 85 95 44 78 63 105 50 112 19 88 0 100Z"/>
    <path d="M540 0H400L410 21 381 40 393 57 430 45 412 70 429 85 479 58 481 71 457 83 445 106 462 107 475 97 517 83 496 105 507 122 540 118Z"/>
    <path d="M0 288V236L31 220 47 231 28 251 70 234 81 250 142 215 163 220 123 252 136 262 91 288ZM540 288V232L495 229 482 251 453 248 421 277 426 288Z"/>
    <path d="M188 45l23 -11 2 10 -12 11ZM163 247l22 -20 9 6 -10 15ZM371 69l18 -4 -14 18 -18 -2ZM404 83l17 9 -15 11 -12 -9Z"/>
  </g>`
