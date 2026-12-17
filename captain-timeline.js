import {freePierWindow,collectedFreePier,recorderSite,utc,recorderWindow,ferryInPort,afterFerryDeadline,lindenFirst,lindenSecond,readyAt,inYardAtDeparture,missedPickup,pickupDue,ceasefireAt,nextMorning as tomorrow,diversionAt,reopenAt,morrowWindow,morrowDeparture,morrowSchedule,westStart,westEnd} from './captain-calendar.js'
import {campaignExits,chartCoast} from './captain-ui.js'

const storm=1200
const cargoNames={onward:'island mail',replacement:'pier supplies',recovery:'weather recorder'}
const sites={onward:'Lark',replacement:'West Pier',recovery:'Recorder'}

// Free patrol stays unassigned. The transfer itself records the choice.
export function collectedFreeMail(career){
  return career.mission==='explore'&&career.events.includes('lark-sailing')&&
    Number.isInteger((career.secondReport??career.ending)?.collectedAt)
}

export function freePickupJob(career){
  if(collectedFreePier(career))return 'replacement'
  return collectedFreeMail(career)?'onward':null
}

export function pierFollowupAt(career){
  const result=career.secondReport??career.ending
  if((career.mission==='survey'||career.mission==='explore'&&result?.volunteeredAt)&&result?.reportedAt!=null||
    career.mission==='recovery'&&result?.collectedAt!=null)return result.suppliesAt
}

// The scheduled pier assignment alone does not imply a voluntary pickup
// was available on this departure. Older journals lack the volunteer event.
export function uncollectedOffer(career){
  const result=career.secondReport??career.ending
  if(career.mission!=='explore'||result?.collectedAt!==null)return
  if(career.events.includes(freePierWindow))return 'replacement'
  if(career.events.includes('lark-sailing'))return 'onward'
}

export function offerOutcome(job){
  return job==='replacement'?'Sable did not collect the supplies at West Pier.':'Sable did not collect the island mail from Lark.'
}

function pickupOffers(events){
  const offers=[]
  if(events.includes('lark-sailing'))offers.push('onward')
  if(events.includes('west-pier-replacement'))offers.push('replacement')
  if(events.includes(recorderWindow))offers.push('recovery')
  return offers
}

// Seconds since 18 June at 06:00. Reports preserve outcomes but no continuous track.
export function campaignHistory(career){
  return career.ending?serviceHistory(career):[]
}

// A patrol link follows the event that determined credit. Time alone is
// ambiguous when a return and a scheduled change share the same second.
export function serviceHistory(career){
  const {ending,portReport:first,secondReport:second,mission,events,stayed}=career
  if(!first)return []
  const outcome=ending??second
  const reportedAt=outcome?.reportedAt
  const through=ending?Infinity:second?tomorrow+second.time:first.time
  const history=[]
  const service=events.includes(morrowWindow)
  const firstArea=events.includes(lindenFirst)?'Linden Roads':'West Sound'
  const secondArea=events.includes(lindenSecond)?'Linden Roads':'West Sound'
  function add(second,source,title,detail,place,patrol){
    if(second>through)return
    history.push({second,source,title,detail,place,patrol,
      haven:second>=storm?'closed':'normal',
      west:service&&reportedAt&&second>=tomorrow+westStart&&second<tomorrow+westEnd?'closed':'normal',
      east:second>=tomorrow+diversionAt&&second<tomorrow+reopenAt?'closed':'normal'})
  }
  const booking=second?.booking
  const reserved=booking?.lane==='main'?'East':'West'
  function returned(report,elapsed,detail,patrol){
    const route=report.exit?'Returned via '+report.exit+' exit. ':''
    if(report===second&&booking){
      detail+=' You booked '+reserved+' at '+utc(booking.time,true)+' UTC. This fixed the hold times.'
      if(report.exit!==reserved)detail+=' Switch time and reason unrecorded.'
    }
    add(elapsed,ship,'Return to Faslane',route+detail,report.exit??'Faslane',patrol)
  }
  const ship='HMS Sable',world='Elsewhere'
  add(0,ship,'First departure',first.mission==='ferry'?
    'You accepted Morrow’s request to take passengers home.':
    'You chose free patrol in '+firstArea+'. Taking Morrow’s passengers was optional.',first.mission==='ferry'?'Morrow':firstArea)
  const inPort=events.includes(ferryInPort)
  const resolved=inPort?afterFerryDeadline(first):first
  if(first.responder==='Sable'){
    add(first.at,ship,'Passengers aboard',first.reliefAvailable?
      'You took Morrow’s passengers, freeing Lark for the mail run.':
      'You took Morrow’s passengers. Lark was unavailable.','Morrow',1)
  }else if(resolved.responder==='Lark'){
    add(resolved.at,'Lark','Lark covered the ferry','Lark took Morrow’s passengers and cancelled her supply run.','Morrow',inPort?undefined:1)
  }else if(resolved.responder==='none'&&resolved.at!=null){
    add(resolved.at,'Morrow','No relief vessel available',
      'Passengers still waiting aboard the ferry Morrow at Linden Roads. Lark was unavailable from departure.','Morrow',inPort?undefined:1)
  }
  add(storm,world,'Storm at North Haven','The storm closed the harbor. Traffic would have to divert.','North Haven')
  returned(first,first.time,first.responder==='Sable'?
    'Morrow’s passengers reached port.':first.responder==='Lark'?
    'Sable returned without passengers. Lark handled the transfer.':'Morrow’s request remained open.',first.at==null?1:undefined)
  const yard=inYardAtDeparture(first)
  if(first.yard&&readyAt(first)<=tomorrow+ceasefireAt)
    add(readyAt(first),'Faslane','Sable ready for sea',
      yard?'Yard work finished after the morning departure.':'Yard work finished in time for the morning departure.','Faslane')
  if(!outcome&&first.time<=tomorrow)return history.sort((a,b)=>a.second-b.second)

  const late=first.time>tomorrow
  const missed=missedPickup(career)
  const freeJob=freePickupJob(career)
  const recovering=mission==='recovery'
  const suppliesAt=pierFollowupAt(career)
  for(const job of pickupOffers(events)){
    const site=sites[job]
    if(job==='onward')add(tomorrow,site,'Island mail sailed','Lark left with the island mail.',site)
    if(job==='replacement')add(tomorrow,site,'Supplies ready','The pier offered a replacement pickup until 06:20 UTC.',site)
    if(job==='recovery')add(tomorrow,site,'Weather recorder adrift',
      'The storm dislodged a weather recorder. Its signal would last until '+utc(recorderSite.due)+' UTC.',site)

    if(job===freeJob)continue
    if(job==='replacement'&&suppliesAt!=null)continue
    const accepted=mission===job
    if(accepted&&outcome?.collectedAt!=null)continue
    const title=job==='onward'?'Mail pickup closed':job==='replacement'?'Pier pickup closed':'Recorder signal lost'
    let detail
    if(job===uncollectedOffer(career)){
      detail='Pickup was optional on free patrol. '+offerOutcome(job)
    }else if(job==='recovery'){
      detail=accepted?(missed?'Sable accepted recovery but missed the signal deadline.':
        'Sable returned without the recorder before the signal faded.'):
        stayed?'Sable remained in port. No recovery assigned.':'Sable did not take the recovery assignment.'
    }else{
      detail=accepted&&missed?'Sable accepted the assignment but did not collect the cargo in time.':
        accepted?'Sable returned without cargo before the pickup window closed.':
        late?'Sable missed the departure while still on first patrol. No pickup assigned.':
        stayed?'Sable remained in port. No pickup assigned.':'Sable did not take this assignment.'
    }
    add(tomorrow+pickupDue(job),site,title,detail,site,accepted&&missed?2:undefined)
  }
  if(late){
    add(tomorrow,ship,'Still on first patrol','Sable was still at sea. The 06:00 departure passed.')
  }else if(stayed){
    if(yard)add(tomorrow,'Faslane','Sable still in the yard','The departure passed before Sable was ready. No second patrol.','Faslane')
    else add(tomorrow,ship,'Stayed at Faslane','You remained in port for the morning report.','Faslane')
  }else if(mission==='survey'||outcome.volunteeredAt){
    if(outcome.volunteeredAt){
      add(tomorrow,ship,'Second departure','You chose free patrol in '+secondArea+'.',secondArea)
      add(tomorrow+outcome.volunteeredAt,ship,'Volunteered for the survey',
        'You answered Morrow’s request while on free patrol. Sending a report would count as assistance.','Linden Roads')
    }else add(tomorrow,ship,'Second departure','Morrow needed local weather after the storm. You accepted the Linden survey.','Linden Roads')
    if(reportedAt)add(tomorrow+reportedAt,ship,'Weather report sent',
      outcome.volunteeredAt?'You sent Morrow the weather report on free patrol. One assist credited.':
      'You completed the survey and sent the report to Morrow. The passengers still needed transport.','Linden Roads',2)
    else if(!second||second.time>=1200)add(tomorrow+1200,world,'Survey window closed','Morrow received no report.','Linden Roads',2)
    if(suppliesAt!=null)add(tomorrow+suppliesAt,ship,'Pier supplies aboard',
      'After sending the report, you stopped at West Pier for supplies. Delivery required a return to port.',sites.replacement)
    if(second)returned(second,tomorrow+second.time,
      suppliesAt!=null?'You delivered West Pier supplies. One West Pier assist credited.':reportedAt?
      'The report had already reached Morrow.':'Sable returned without sending a report.',!second.reportedAt&&second.time<1200?2:undefined)
  }else{
    const free=mission==='explore'
    const job=freeJob??mission
    const cargo=cargoNames[job],place=sites[job]
    const departureLink=free&&!freeJob
    add(tomorrow,ship,'Second departure',free?'You chose free patrol in '+secondArea+'.':
      'You accepted the '+cargo+' assignment.',free?secondArea:place,departureLink?2:undefined)
    if(outcome.collectedAt!=null&&cargo)
      add(tomorrow+outcome.collectedAt,ship,recovering?'Recorder aboard':'Cargo aboard',
        freeJob?'You took '+(job==='replacement'?'supplies from West Pier':'island mail from Lark')+' on free patrol. Delivery required a return to port.':
        'You collected the '+cargo+'. Delivery required a return to port.',place)
    if(suppliesAt!=null)add(tomorrow+suppliesAt,ship,'Pier supplies aboard',
      'After recovering the recorder, you stopped at West Pier for supplies. Both needed a return to port.',sites.replacement)
    if(second)returned(second,tomorrow+second.time,
      suppliesAt!=null?'You delivered the weather recorder and West Pier supplies. One assignment and one West Pier assist credited.':
      freeJob?'You delivered the '+cargo+'. One free patrol assist credited.':
      free?'Free patrol ended in port.':second.collectedAt===null?'You returned without the '+cargo+'.':'You delivered the '+cargo+'.',
      departureLink||missed?undefined:2)
  }
  if(booking){
    const other=reserved==='East'?'West':'East'
    add(tomorrow+booking.time,ship,reserved+' booked',
      'Exit holds fixed at 90 s for '+reserved+' and 210 s for '+other+'. Either exit remained available for selection.',reserved)
  }
  if(service)for(const e of morrowSchedule(reportedAt))add(tomorrow+e.second,'Morrow',e.title,e.detail,e.place)
  const atClosure=stayed||second?.time<=diversionAt||late&&first.time<=tomorrow+diversionAt?'Sable was in Faslane.':'Sable was at sea.'
  add(tomorrow+diversionAt,world,'East exit closed',
    'Diverted traffic from North Haven closed East for five minutes. West kept its usual traffic rules. '+atClosure,'East')
  add(tomorrow+reopenAt,world,'East exit reopened','The diversion ended. Normal traffic rules resumed at East.','East')
  if(ending){
    const cargoAtSea=!second&&(!!freeJob||!!cargoNames[mission])
    const status=ending.location==='port'&&first.time<=tomorrow+ceasefireAt?'Sable was in Faslane.':
      freeJob?'Sable was at sea with the '+cargoNames[freeJob]+' aboard. No delivery credited.':
      suppliesAt!=null&&!recovering?'West Pier supplies were still aboard at sea. No delivery credited.':
      suppliesAt!=null?'The recorder and West Pier supplies were still aboard at sea. No delivery credited.':
      recovering&&ending.collectedAt!=null?'Sable was still at sea with the recorder aboard. No delivery credited.':
      ending.collectedAt!=null?'Sable was at sea with undelivered cargo.':
      cargoAtSea?'Sable was at sea without collecting the '+cargoNames[mission]+'.':
      'Sable was still at sea.'
    add(tomorrow+ceasefireAt,world,'Reykjavík accord','Both delegations ratified the ceasefire. '+status,
      undefined,cargoAtSea&&!missed?2:undefined)
  }
  return history.sort((a,b)=>a.second-b.second)
}

function chart({haven,east,west,place},exits){
  const closed=east==='closed',stormy=haven==='closed'
  const pickup={'Linden Roads':291,Morrow:291,Lark:280.5,Recorder:270+recorderSite.x*.021,'West Pier':249,'West Sound':144}[place]
  const highlight=place==='East'||place==='West'?place+' exit':place
  const ink=site=>site===place?'#ffce77':'#c3e4d6'
  return `<svg viewBox="0 0 540 288" role="img" aria-label="Norwegian Sea schematic. North Haven ${haven}. East exit ${east}. West exit ${west}. ${highlight??'Regional event'}.">
    ${chartCoast}
    <g text-anchor="middle">
      <text x="285" y="28" fill="${stormy?'#ffb095':ink('North Haven')}">North Haven${stormy?' closed':''}</text>
      <circle cx="${exits.west.x}" cy="${exits.west.y}" r="7" fill="none" stroke="${west==='closed'?'#ffb095':ink('West')}" stroke-width="2"/>
      <text x="${exits.west.x+15}" y="${exits.west.y+6}" fill="${west==='closed'?'#ffb095':ink('West')}" text-anchor="start">${west==='closed'?'West closed':'West exit'}</text>
      <g fill="${closed?'#ffb095':ink('East')}">
        <circle cx="${exits.east.x}" cy="${exits.east.y}" r="8" fill="none" stroke="currentColor" color="${closed?'#ffb095':ink('East')}" stroke-width="2"/>
        ${closed?`<path d="M${exits.east.x-6.5} ${exits.east.y-6.5}l13 13m0 -13l-13 13" stroke="#ffb095" stroke-width="2"/>`:''}
        <text x="${exits.east.x-15}" y="${exits.east.y+6}" text-anchor="end">East · ${closed?'Closed':'Normal'}</text>
      </g>
      ${pickup?`<g fill="#ffce77"><circle cx="${pickup}" cy="170.5" r="6"/>
        <circle cx="${pickup}" cy="170.5" r="13" fill="none" stroke="#ffce77"/>
        <text x="${pickup}" y="146">${place}</text></g>`:''}
      <text x="270" y="242" fill="${ink('Faslane')}">↓ Faslane</text>
      <text x="270" y="274" fill="#acc6bf" font-size="14">SCHEMATIC${place?` · FOCUS <tspan fill="#ffce77">${highlight}</tspan>`:' · REGIONAL EVENT'}</text>
    </g>
  </svg>`
}

function eventStamp(second){
  const date=new Date(Date.UTC(1984,5,18,6,0,second))
  return date.getUTCDate()+' June · '+date.toISOString().slice(11,19)+' UTC'
}

// Select the original event by its role, never by display text or time alone.
// Several reports arrive at 06:00. A late return can also follow the accord.
export function finalHeadlines(career){
  const history=campaignHistory(career)
  if(!history.length)return []
  const stories=[]
  function story(match,headline,copy){
    const index=history.findIndex(match)
    if(index<0)return
    const event=history[index]
    stories.push({index,stamp:eventStamp(event.second),title:headline??event.title,detail:copy??event.detail})
  }
  story(e=>e.source==='Elsewhere'&&e.second===tomorrow+ceasefireAt,
    'Delegations agree to ceasefire','The Reykjavík accord ended the conflict independently of Sable’s patrols.')
  story(e=>e.place==='North Haven','Storm shuts North Haven','The closure diverted traffic to the East exit the next morning.')
  const {responder,reliefAvailable,mission}=career.portReport
  const transfer=responder==='Sable'?
    (reliefAvailable?'Your transfer freed Lark to carry the island mail.':'You took the passengers aboard without relief from Lark.'):
    responder==='Lark'?(mission==='free'?'Your free patrol passed up the transfer.':'Sable missed the transfer.')+
      ' Lark took Morrow’s passengers and cancelled her supply run.':undefined
  if(career.events.includes(ferryInPort))story(e=>e.place==='Morrow'&&e.source===(reliefAvailable?'Lark':'Morrow'))
  else story(e=>e.patrol===1&&e.second<=tomorrow+ceasefireAt,
    responder==='Sable'?'Sable takes Morrow’s passengers':undefined,transfer)
  const suppliesAt=pierFollowupAt(career)
  function pierStory(){
    story(e=>e.source==='HMS Sable'&&e.place===sites.replacement&&e.second===tomorrow+suppliesAt,
      'Sable collects pier supplies',!career.secondReport?
        'West Pier supplies remained aboard at the ceasefire. No delivery was credited.':
        career.mission==='recovery'?'You delivered West Pier supplies with the recorder. One West Pier assist credited.':
        'You delivered West Pier supplies to Faslane. One West Pier assist credited.')
  }
  if(career.events.includes(morrowWindow)){
    story(e=>e.source==='Morrow'&&e.second===tomorrow+morrowDeparture)
    if(suppliesAt!=null)pierStory()
  }else{
    for(const job of pickupOffers(career.events)){
      const cargo=cargoNames[job],site=sites[job]
      const freePickup=job===freePickupJob(career)
      if(job==='replacement'&&suppliesAt!=null){
        pierStory()
      }else if(freePickup||career.mission===job&&career.ending.collectedAt!=null){
        if(career.secondReport)story(e=>e.patrol===2,'Sable delivers '+cargo,
          freePickup?'You delivered '+(job==='replacement'?'West Pier supplies':'Lark’s mail')+' to Faslane on free patrol. One assist credited.':'You brought the '+cargo+' home to Faslane.')
        else story(e=>e.source==='HMS Sable'&&e.second===tomorrow+career.ending.collectedAt&&e.place===site,
          'Sable collects '+cargo,'The '+cargo+' remained aboard at the ceasefire. No delivery was credited.')
      }else story(e=>e.source===site&&e.second===tomorrow+pickupDue(job),
        job==='onward'?'Island mail pickup closes':job==='replacement'?'West Pier pickup closes':undefined)
    }
  }
  return stories
}

export function showHeadlines(show,career,back,focus){
  const stories=finalHeadlines(career)
  const column=(title,items)=>`<section><h3>${title}</h3>${items.map(item=>`
    <button data-story="${item.index}">
      <span>${item.stamp}</span><strong>${item.title}</strong>${item.detail}
    </button>`).join('')}</section>`
  show('Final headlines',`<div id="finalNews">
    <header>Norwegian Sea · 19 June 1984 <span>Select a story to view its map</span></header>
    <div>${column('Beyond your command',stories.slice(0,2))}${column(career.events.includes(recorderWindow)?'Ferry, supplies and recovery':'Ferry and island services',stories.slice(2))}</div>
    <button id="newsBack">Back to ceasefire</button>
  </div>`,'',false,'captain')
  const root=document.getElementById('finalNews')
  for(const button of root.querySelectorAll('[data-story]')){
    const index=Number(button.dataset.story)
    button.onclick=()=>showTimeline(show,career,()=>showHeadlines(show,career,back,index),{story:index,returnTo:'headlines'})
  }
  document.getElementById('newsBack').onclick=back
  root.querySelector(focus==null?'[data-story]':'[data-story="'+focus+'"]').focus()
}

export function showTimeline(show,career,back,{patrol,story,returnTo}){
  const exits=campaignExits(career.seed)
  const history=serviceHistory(career)
  const last=history.length-1
  show('Campaign timeline',`<div id="campaignTimeline">
    <div id="eventFrame" aria-live="polite"></div>
    <div class="eventControls">
      <button id="previousEvent">Previous event</button>
      <input id="eventSeek" type="range" min="0" max="${last}" value="0" aria-label="Campaign event">
      <button id="nextEvent" class="sail">Next event</button>
    </div>
    <button id="backToReview">Back to ${returnTo??(career.ending?'ceasefire':'service record')}</button>
  </div>`,'',false,'captain')
  const frame=document.getElementById('eventFrame'),seek=document.getElementById('eventSeek')
  const prev=document.getElementById('previousEvent'),next=document.getElementById('nextEvent')
  function render(index){
    const event=history[index]
    const {second,east,haven,title,source,detail}=event
    const stamp=eventStamp(second)
    Object.assign(frame.dataset,{second,east,haven,west:event.west})
    frame.innerHTML=chart(event,exits)+`<section>
      <div class="captainStamp">${index+1} / ${history.length} · ${source}</div>
      <div class="captainDate">${stamp}</div>
      <h3>${title}</h3><p>${detail}</p>
    </section>`
    seek.value=index
    seek.setAttribute('aria-valuetext',stamp+' · '+title)
    if((index===last&&next.matches(':focus'))||(index===0&&prev.matches(':focus')))seek.focus()
    prev.disabled=index===0
    next.disabled=index===last
  }
  prev.onclick=()=>render(seek.valueAsNumber-1)
  next.onclick=()=>render(seek.valueAsNumber+1)
  seek.oninput=()=>render(seek.valueAsNumber)
  document.getElementById('backToReview').onclick=back
  const index=patrol?history.findIndex(e=>e.patrol===patrol):0
  render(story??Math.max(0,index))
  if(patrol||story!=null)seek.focus()
  else next.focus()
}
