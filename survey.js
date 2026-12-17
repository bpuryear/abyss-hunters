import {appendReport} from './ledger166.js'

// Fictional decks. An ID and patrol seed assign each card a colour.
// The chosen station draws its colour first and can finish the other decks.
// No position, visibility, vessel properties or random stream enters the draw.
const original=['Sonar','Periscope','Visual']
const extended=[...original,'Radar']
const deck=s=>s.battle.reports166?extended:original

function nextCard(s,station){
  const seen=s.battle.seen164??{}
  const stations=deck(s)
  const colour=stations.indexOf(station)
  let best,rank=Infinity
  for(const card of s.contacts){
    if(card.role==='Traffic'||(Object.hasOwn(seen,card.id)&&seen[card.id]===true))continue
    let key=s.seed>>>0
    for(const ch of card.id)key=(key*31+ch.charCodeAt(0))>>>0
    const score=(key+stations.length-colour)%stations.length
    if(score<rank||score===rank&&card.id<best.id){
      best=card
      rank=score
    }
  }
  return best
}

export function beginSurvey(s,station){
  const b=s?.battle
  if(!b?.survey164||s.result||b.observation||!deck(s).includes(station)||!nextCard(s,station))return false
  b.observation={station,until:s.time+12}
  return true
}

export function tickSurvey(s){
  const b=s?.battle,job=b?.observation
  if(!b?.survey164||s.result)return false
  if(b.reportUntil)for(const id of Object.keys(b.reportUntil)){
    if(s.time<b.reportUntil[id])continue
    delete b.reportUntil[id]
    delete b.seen164[id]
    if(b.selected===id)b.selected=null
    const unit=s.contacts.find(v=>v.id===id)
    b.discovery=(unit?.name??'Track')+' · report expired'
  }
  if(!job||s.time<job.until)return false
  b.observation=null
  const card=job.id?s.contacts.find(v=>v.id===job.id&&v.loss!==2&&b.seen164[v.id]===true):nextCard(s,job.station)
  if(!card){
    b.discovery=job.id?'Track update cancelled':'All reports received'
    return false
  }
  if(b.reports166)appendReport(s,job.station,card)
  b.seen164??={}
  b.seen164[card.id]=true
  b.reportUntil??={}
  b.reportUntil[card.id]=s.time+180
  b.discovery=job.id?card.name+' · Track updated':job.station+' · '+card.name+' reported'
  return true
}
