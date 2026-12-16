// Both patrols depart at 06:00 UTC. A first return can fall on the next day.
function stamp(seconds){
  const elapsed=21600+seconds
  const time=new Date(elapsed*1000).toISOString().slice(11,19)
  return elapsed>=86400?'19 June '+time:time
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

function firstPatrol(report){
  const {responder,at,time,reliefAvailable}=report
  const transfer=ferryCredit(report)
  const pickup=responder==='Sable'||responder==='Lark'?' · '+stamp(at)+' '+responder+' transfer':''
  const consequence=!reliefAvailable?'Lark was unavailable.':
    responder==='Sable'?'Lark kept her mail sailing.':
    responder==='Lark'?'Lark cancelled her supply run.':'Sable returned before the ferry deadline.'
  return `<section>
    <h3>18 June · ${firstDuty(report)}</h3>
    <p class="reviewTimes">06:00 departure${pickup} · ${stamp(time)} return</p>
    <p>${transfer} ${consequence}</p>
  </section>`
}

function secondPatrol({mission,ending,secondReport}){
  const returned=ending.location==='port'
  const collected=returned?secondReport.collectedAt:ending.collectedAt
  const title=mission==='onward'?'Island mail':mission==='replacement'?'Pier supplies':'Free patrol'
  let outcome
  if(mission==='explore'){
    outcome='West Sound · No pickup assigned.'
  }else if(collected===null){
    outcome=mission==='onward'?'Sable missed the mail pickup from Lark.':'Sable missed the supply pickup at West Pier.'
  }else{
    outcome=`${stamp(collected)} · Sable collected ${mission==='onward'?'island mail from Lark':'supplies from West Pier'}.`
    outcome+=returned?' Cargo delivered to port on return.':' Cargo still aboard at the ceasefire. No delivery credited.'
  }
  return `<section>
    <h3>19 June · ${title}</h3>
    <p class="reviewTimes">06:00 departure · ${returned?stamp(secondReport.time)+' return':'06:45 at sea'}</p>
    <p>${outcome}</p>
  </section>`
}

export function portUpdate(career){
  if(career.events.includes('lark-sailing'))return 'Lark sailed at 06:00 with the island mail.'
  if(career.events.includes('west-pier-replacement'))return 'The West Pier pickup window closed at 06:20.'
  return 'No pickup was scheduled.'
}

export function retrospective(show,career,home){
  const returned=career.ending.location==='port'
  show('Ceasefire',`
    <div id="captainReview">
      <section class="reviewAccord">
        <h3>Norwegian Sea · 19 June 1984 · 06:45 UTC</h3>
        <p>Both delegations ratified the Reykjavík accord, ending the conflict independently of Sable’s patrols.</p>
      </section>
      <section class="reviewCommand">
        <div>
          <h3>Commander <bdi id="reviewName"></bdi></h3>
          <p>Royal Navy · HMS Sable · ${returned?'In port at Faslane':'At sea'}</p>
        </div>
        <div>
          <strong>24 h 45 min in command</strong>
          <p>${career.stayed?'1 patrol · 1 return':returned?'2 patrols · 2 returns':'2 patrols · 1 return'}</p>
        </div>
      </section>
      <div class="reviewLedger">
        ${firstPatrol(career.portReport)}
        ${career.stayed?'':secondPatrol(career)}
      </div>
      ${career.stayed?`<p class="portStay"><b>19 June · Faslane</b> · Sable remained in port. ${portUpdate(career)}</p>`:''}
      <section class="reviewStorm">
        <h3>Elsewhere · North Haven</h3>
        <p>The storm closed North Haven on 18 June at 06:20 UTC. Diverted traffic closed the East exit on 19 June from 06:30 to 06:35 UTC.</p>
      </section>
      <button class="sail" id="reviewHome">Title screen</button>
    </div>`,'',false,'captain')
  document.getElementById('reviewName').textContent=career.name
  const button=document.getElementById('reviewHome')
  button.onclick=()=>home()
  button.focus()
}
