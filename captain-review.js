import {utc,recorderWindow,reliefNews,ceasefireAt,nextMorning,lindenSecond,inYardAtDeparture,readyAt,ferryUpdate,missedDeparture,missedPickup,pickupDue} from './captain-calendar.js'
import {pierFollowupAt,uncollectedOffer,offerOutcome,freePickupJob,showTimeline,showHeadlines} from './captain-timeline.js'

// Both patrols depart at 06:00 UTC. A first return can fall on the next day.
function stamp(seconds,day=18){
  const date=new Date(Date.UTC(1984,5,day,6,0,seconds))
  const time=date.toISOString().slice(11,19)
  return seconds>=64800?date.getUTCDate()+' '+date.toLocaleString('en-GB',{month:'long',timeZone:'UTC'})+' '+time:time
}

export function firstDuty({mission}){
  return mission==='ferry'?'Ferry request accepted':'Free patrol · Transfer optional'
}

// An accepted request determines duty. The transfer itself determines credit.
export function ferryCredit({mission,responder}){
  const assigned=mission==='ferry'
  if(responder==='Sable')return (assigned?'Ferry request complete. ':'')+'You brought Morrow’s passengers home.'
  if(responder==='Lark')return (assigned?'Transfer missed. ':'')+'Lark took Morrow’s passengers.'
  return 'Morrow’s request remains open.'
}

function duration(seconds){
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60
  return [hours&&hours+' h',minutes&&minutes+' min',seconds%60&&seconds%60+' s'].filter(Boolean).join(' ')||'0 min'
}

// Rebuild credit from this checkpoint. Nothing carries across an earlier load.
export function serviceLedger(career){
  const {portReport:first,secondReport:second,ending,mission}=career
  const entries=[{assigned:first.mission==='ferry',helped:first.responder==='Sable',seconds:first.time}]
  const away=ending?.location==='sea'
  const commandSeconds=(Date.parse(career.calendar)-Date.parse('1984-06-18T06:00:00Z'))/1000
  const delivered=second?.collectedAt!=null&&(pickupDue(mission)>0||!!freePickupJob(career))
  if(second||away)entries.push({
    assigned:mission==='survey'||pickupDue(mission)>0,
    helped:delivered||(mission==='survey'||mission==='explore')&&(second??ending).reportedAt!=null,
    seconds:second?.time??(Date.parse(career.calendar)-Date.parse(career.departure))/1000
  })
  return {
    entries,commandSeconds,
    seaSeconds:entries.reduce((sum,entry)=>sum+entry.seconds,0),
    returns:entries.length-Number(away),
    assigned:entries.filter(e=>e.assigned).length,
    followupAssists:Number(!!second&&pierFollowupAt(career)!=null),
    completed:entries.filter(e=>e.assigned&&e.helped).length,
    assisted:entries.filter(e=>!e.assigned&&e.helped).length
  }
}

function creditLine(entry,patrol,event){
  const label=entry.assigned?(entry.helped?'Assignment completed':'Assignment incomplete'):
    entry.helped?'Free patrol assistance':'Free patrol'
  return `<p class="creditLine"><span>${label} · ${duration(entry.seconds)} at sea</span>
    ${event?`<button id="patrolEvent${patrol}" data-patrol-event="${patrol}" aria-label="View ${event} for patrol ${patrol}">View ${event}</button>`:''}</p>`
}

export function yardSummary(report,day=18){
  if(!report.yard)return ''
  const {points,kits}=report.yard
  const jobs=[points&&'restore '+points+' hull '+(points===1?'point':'points'),kits&&'replace '+kits+' repair '+(kits===1?'kit':'kits')].filter(Boolean)
  const ready=readyAt(report)
  const when=new Date(Date.UTC(1984,5,day,6,0,ready))
  return 'Yard work · '+duration(ready-report.time)+' to '+jobs.join(' and ')+'. '+
    (day===19?'Estimated ready ':'Ready ')+when.getUTCDate()+' June at '+when.toISOString().slice(11,19)+' UTC.'
}

const via=report=>report.exit?' via '+report.exit+' exit':''

function firstPatrol(report,entry,hasFollowUp,interactive=true){
  const {responder,at,time,reliefAvailable}=report
  const transfer=hasFollowUp||at===null?'Morrow’s passengers were still waiting when Sable returned.':ferryCredit(report)
  const pickup=responder==='Sable'||responder==='Lark'?' · '+stamp(at)+' passengers boarded '+responder:''
  const consequence=at===null&&reliefAvailable?'Sable returned before the ferry deadline.':
    !reliefAvailable?'Lark was unavailable.':
    responder==='Sable'?'That freed Lark for the 19 June mail run.':
    'Lark cancelled her supply run.'
  return `<section>
    <h3>Patrol 1 · 18 June · ${firstDuty(report)}</h3>
    <p class="reviewTimes">06:00 departure${pickup} · ${stamp(time)} return${via(report)}</p>
    <p>${transfer} ${consequence}</p>
    ${report.yard?`<p>${yardSummary(report)}</p>`:''}
    ${creditLine(entry,1,!interactive?null:at==null?'return':responder==='none'?'notice':'transfer')}
  </section>`
}

function secondPatrol(career,entry){
  const {mission,ending,secondReport}=career
  const returned=!!secondReport
  const collected=returned?secondReport.collectedAt:ending.collectedAt
  const title=mission==='survey'?'Weather survey':mission==='onward'?'Island mail':mission==='replacement'?'Pier supplies':mission==='recovery'?'Recorder recovery':'Free patrol'
  let outcome,event
  const freeJob=freePickupJob(career)
  const voluntary=(secondReport??ending).volunteeredAt
  if(mission==='survey'||voluntary){
    const sent=(secondReport??ending).reportedAt
    event=sent?'report':returned&&secondReport.time<1200?'return':'deadline'
    outcome=voluntary?(sent?stamp(sent)+' · Sable sent the weather report. Assist credited on transmission.':stamp(voluntary)+' · Volunteered for the survey. No report sent.'):
      sent?stamp(sent)+' · Sable sent Morrow the weather report. Survey credited on transmission.':'No weather report sent to Morrow.'
    const suppliesAt=pierFollowupAt(career)
    if(suppliesAt!=null)outcome+=' '+stamp(suppliesAt)+' · West Pier supplies aboard. '+
      (returned?'Delivered to Faslane. One West Pier assist credited.':'Still aboard at ceasefire. No delivery credited.')
  }else if(freeJob){
    const cargo=freeJob==='replacement'?'supplies from West Pier':'island mail from Lark'
    outcome=stamp(collected)+' · Sable took '+cargo+' on free patrol. '+
      (returned?'Delivered to Faslane on return. One assist credited.':'Still aboard at ceasefire. No delivery credited.')
  }else if(mission==='explore'){
    event='departure'
    outcome=(career.events.includes(lindenSecond)?'Linden Roads':'West Sound')+' · No pickup assigned.'
    const job=uncollectedOffer(career)
    if(job){
      const due=pickupDue(job)
      const timing=ending||secondReport.time>=due?'Optional pickup closed at '+utc(due)+' UTC.':'Returned before the optional pickup closed.'
      outcome+=' '+timing+' '+offerOutcome(job)
    }
  }else if(mission==='recovery'){
    if(collected!=null){
      const {suppliesAt}=secondReport??ending
      outcome=stamp(collected)+' · Weather recorder aboard. '
      if(suppliesAt!=null)outcome+=stamp(suppliesAt)+' · West Pier supplies aboard. '+
        (returned?'Both delivered to Faslane. One assignment and one West Pier assist credited.':'Both still aboard at ceasefire. No delivery credited.')
      else outcome+=returned?'Delivered to Faslane on return.':'Still aboard at ceasefire. No delivery credited.'
    }else if(missedPickup(career)){
      event='deadline'
      outcome=stamp(pickupDue(mission))+' · Recorder signal lost. Sable missed the recovery.'
    }else outcome='Sable returned without the recorder before the signal deadline.'
  }else if(collected===null){
    const pickup=mission==='onward'?'mail pickup from Lark':'supply pickup at West Pier'
    if(missedPickup(career)){
      event='deadline'
      outcome=stamp(pickupDue(mission))+' · Sable missed the '+pickup+'.'
    }else outcome='Sable returned before the '+pickup+' window closed. No cargo collected.'
  }else{
    outcome=`${stamp(collected)} · Sable collected ${mission==='onward'?'island mail from Lark':'supplies from West Pier'}.`
    outcome+=returned?' Cargo delivered to port on return.':' Cargo still aboard at the ceasefire. No delivery credited without a return via either exit.'
  }
  if(career.events.includes(recorderWindow)&&mission!=='recovery'){
    outcome+=' Recorder recovery declined.'
    if(ending||secondReport.time>=pickupDue('recovery'))outcome+=' Signal lost at '+utc(pickupDue('recovery'))+'.'
  }
  return `<section>
    <h3>Patrol 2 · 19 June · ${title}</h3>
    <p class="reviewTimes">06:00 departure · ${returned?stamp(secondReport.time,19)+' return'+via(secondReport):'06:45 at sea'}</p>
    <p>${outcome}</p>
    ${secondReport?.yard?`<p>${yardSummary(secondReport,19)}</p>`:''}
    ${creditLine(entry,2,event??(returned?'return':'accord'))}
  </section>`
}

export function portUpdate(career){
  if(career.events.includes('lark-sailing'))return 'Lark sailed at 06:00 with the island mail.'
  if(career.events.includes(recorderWindow))return 'Recorder signal lost at '+utc(pickupDue('recovery'))+'. West Pier pickup closed at 06:20.'
  if(career.events.includes('west-pier-replacement'))return 'The West Pier pickup window closed at 06:20.'
  return 'No pickup was scheduled.'
}

function patrolRows(career,entries){
  return `<div class="reviewLedger">
      ${firstPatrol(career.portReport,entries[0],!!ferryUpdate(career))}
      ${entries[1]?secondPatrol(career,entries[1]):''}
    </div>`
}

// The 1984 campaign has one commissioned player boat and no other openings.
// Consideration is a service judgement only. It never changes an appointment.
export function commandReview(career){
  const {entries}=serviceLedger(career)
  const credits=entries.flatMap((entry,i)=>entry.helped?
    ['Patrol '+(i+1)+(entry.assigned?' assignment':' free patrol assist')]:[])
  const when=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',
    hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'UTC'}).format(Date.parse(career.calendar))
  return `<div id="captainReview">
    <section class="reviewAccord">
      <h3>${credits.length?'Eligible for consideration':career.ending?'Ineligible at ceasefire':'Not yet eligible'}</h3>
      <p>Requirement · One completed assignment or free patrol assist.</p>
      ${career.ending?'<p>The ceasefire ended this campaign. Choose New campaign on the title screen to sail again.</p>':''}
      <p>${credits.length?'Qualifying service · '+credits.join(' · '):'No qualifying service recorded.'}</p>
    </section>
    <section class="reviewCommand">
      <div>
        <h3>Commander <bdi id="reviewName"></bdi></h3>
        <p>Royal Navy · HMS Sable</p>
      </div>
      <div>
        <strong>No openings for another command</strong>
        <p>${when} UTC</p>
      </div>
    </section>
    ${patrolRows(career,entries)}
    <button id="commandBack">Back to ${career.ending?'ceasefire':'service record'}</button>
  </div>`
}

function recordBody(career){
  const ferry=ferryUpdate(career)
  const {entries,commandSeconds,seaSeconds,returns,assigned,completed,assisted,followupAssists}=serviceLedger(career)
  const location=career.ending?
    career.ending.location==='sea'||career.portReport.time>nextMorning+ceasefireAt?
      'At sea at ceasefire':'In Faslane at ceasefire':'In port at Faslane'
  const assignments=assigned?completed+' of '+assigned:'None assigned'
  return `
    <section class="reviewCommand">
      <div>
        <h3>Commander <bdi id="reviewName"></bdi></h3>
        <p>Royal Navy · HMS Sable · ${location}</p>
      </div>
      <div>
        <strong>${duration(commandSeconds)} in command</strong>
        <p>${entries.length===1?'1 patrol':'2 patrols'} · ${returns===1?'1 return':'2 returns'}</p>
      </div>
    </section>
    <div class="reviewSummary">
    <dl id="reviewTotals" data-assigned="${assigned}" data-completed="${completed}" data-assisted="${assisted}" data-followups="${followupAssists}">
      <div><dt>Assignments completed</dt><dd>${assignments}</dd></div>
      <div><dt>Free patrol assists</dt><dd>${assisted}</dd></div>
      ${followupAssists?'<div><dt>West Pier assists</dt><dd>'+followupAssists+'</dd></div>':''}
      <div><dt>Time at sea</dt><dd>${duration(seaSeconds)}</dd></div>
    </dl>
    <button id="commandReview">Command review</button>
    </div>
    ${patrolRows(career,entries)}
    ${reliefNews(career)?`<p class="portStay">${reliefNews(career)}</p>`:''}
    ${ferry?`<p class="portStay">${ferry}</p>`:''}`
}

function bindLogLinks(show,career,restore,returnTo){
  for(const button of document.querySelectorAll('#captainReview [data-patrol-event], #openTimeline')){
    const {id}=button
    button.onclick=()=>showTimeline(show,career,()=>restore(id),{
      patrol:Number(button.dataset.patrolEvent),returnTo
    })
  }
}

function bindRecord(show,career,restore,focus){
  document.getElementById('reviewName').textContent=career.name
  function openCommand(source='commandBack'){
    show('Command review',commandReview(career),'',false,'captain')
    document.getElementById('reviewName').textContent=career.name
    document.getElementById('commandBack').onclick=()=>restore('commandReview')
    bindLogLinks(show,career,openCommand,'command review')
    document.getElementById(source).focus()
  }
  document.getElementById('commandReview').onclick=()=>openCommand()
  bindLogLinks(show,career,restore)
  document.getElementById(focus).focus()
}

// A loss stores no final voyage journal. Only settled patrols have a credit row.
export function lossRecord(show,career,when,duty,back){
  const first=career.portReport
  const prior=first?firstPatrol(first,serviceLedger(career).entries[0],!!ferryUpdate(career),false):''
  show('Service record',`<div id="captainReview">
    <section class="reviewCommand">
      <h3>Commander <bdi id="reviewName"></bdi></h3>
      <strong>Royal Navy · HMS Sable</strong>
    </section>
    <div class="reviewLedger">
      ${prior}
      <section>
        <h3>Patrol ${first?2:1} · ${duty}</h3>
        <p class="reviewTimes">${when}</p>
        <p>Command lost at sea.</p>
      </section>
    </div>
    <button id="lossBack">Back to Command lost</button>
  </div>`,'',false,'captain')
  document.getElementById('reviewName').textContent=career.name
  const button=document.getElementById('lossBack')
  button.onclick=back
  button.focus()
}

export function serviceRecord(show,career,back,focus='portBack'){
  show('Service record',`<div id="captainReview">${recordBody(career)}
    <button id="portBack">Back to port</button></div>`,'',false,'captain')
  document.getElementById('portBack').onclick=back
  bindRecord(show,career,id=>serviceRecord(show,career,back,id),focus)
}

export function retrospective(show,career,home,focus='reviewHome'){
  show('Ceasefire',`
    <div id="captainReview">
      <section class="reviewAccord">
        <h3>Norwegian Sea · 18–19 June 1984 · ${duration(nextMorning+ceasefireAt)}</h3>
        <p>At 06:45 UTC on 19 June, both delegations ratified the Reykjavík accord independently of Sable’s patrols.</p>
      </section>
      ${recordBody(career)}
      ${missedDeparture(career)?'<p class="portStay">19 June · Sable was still at sea for the 06:00 departure. No second patrol.</p>':''}
      ${career.stayed?`<p class="portStay"><b>19 June · Faslane</b> · ${inYardAtDeparture(career.portReport)?'Yard work kept Sable in port at 06:00.':'Sable remained in port.'} ${portUpdate(career)}</p>`:''}
      <section class="reviewStorm">
        <h3>Elsewhere · North Haven</h3>
        <p>The storm closed North Haven on 18 June at 06:20 UTC. Diverted traffic closed the East exit on 19 June from 06:30 to 06:35 UTC.</p>
      </section>
      <div class="reviewActions">
        <button id="openTimeline">Campaign timeline</button>
        <button id="headlines">Final headlines</button>
        <button class="sail" id="reviewHome">Title screen</button>
      </div>
    </div>`,'',false,'captain')
  document.getElementById('headlines').onclick=()=>showHeadlines(show,career,()=>retrospective(show,career,home,'headlines'))
  document.getElementById('reviewHome').onclick=()=>home()
  bindRecord(show,career,id=>retrospective(show,career,home,id),focus)
}
