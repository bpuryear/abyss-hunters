import {recordCost,filingIssue} from './cargo.js'
import {waterPreview} from './damage-sheet.js'
import {waterReadout} from './integrity.js'
import {supportState,workrooms} from './support.js'
import {canWithdraw} from './withdrawal.js'
import {clock} from './operations.js'

const stores=2
const level=text=>text.replace('<','&lt;')
export function canAssignStores(s){
  const b=s?.battle
  return b?.cargo?.state==='Diverted'&&canWithdraw(s)&&b.support.active<0&&
    supportState(s,stores).available&&supportState(s,stores).remaining<=s.deadline-s.time
}
function forecast(p){
  return p.lost?'Boat lost in '+p.lost+' s':level(p.level)+' water'
}
function options(s,budget){
  const jobs=[]
  for(const [i,name] of workrooms.entries()){
    const job=supportState(s,i)
    if(!job.done&&job.remaining<=budget&&job.remaining<=s.deadline-s.time)
      jobs.push(name+' '+job.remaining+' s'+(job.blocked?' (closed)':''))
  }
  return jobs.length?jobs.join(' / '):'No remaining job fits'
}

export function diversionBrief(s){
  const b=s.battle,c=b.cargo,team=b.support
  const {level:water,trend}=waterReadout(b.own,s.repairing,b.pumping)
  const job=supportState(s,stores),issue=filingIssue(s)
  const active=team.active>=0
  const pending=active?supportState(s,team.active).remaining:0
  const free=team.left-pending
  const issueText=active&&team.left>=recordCost&&free<recordCost?
    'Pause '+workrooms[team.active]+(team.left===recordCost?' before resuming. One second of work rules out filing.':' within '+(team.left-recordCost)+' s of work to keep filing available.'):issue
  const crew=active?workrooms[team.active]+(supportState(s,team.active).blocked?' suspended':' assigned'):'Crew idle'
  const window=Math.min(60,s.deadline-s.time)
  const current=waterPreview(s)
  const available=canAssignStores(s)
  const plan=available?waterPreview(s,undefined,stores):null
  const reason=job.done?'Job complete':job.blocked?'Room closed':!(b.lastOwn>=0)?'No breach yet':
    job.remaining>team.left?'Insufficient crew time':job.remaining>window?'Past deadline':crew
  const alternate=active?forecast(waterPreview(s,undefined,-1)):null
  const next=plan?forecast(plan)+(plan.stall&&!plan.completion&&!plan.lost?' · Work stalls':''):reason
  const left=team.left-recordCost
  const loss=!issue&&!job.done&&job.remaining<=team.left&&job.remaining>left
  return `<section class="diversion">
    <h3>${clock(c.at)} · ${c.message}</h3>
    <div class="crewLine"><strong>Water ${level(water)} · ${trend}</strong><span>${crew} · ${team.left} s left</span></div>
    <div class="crewForecast"><span>Current orders <b>${forecast(current)}</b></span>
      <span>${active?'If crew paused':'With Stores'} <b>${alternate??next}</b></span></div>
    <small>Next ${window} s assuming no new damage. Each job below is a separate option.${!(b.lastOwn>=0)?' Jobs unlock after a breach.':''}</small>
    <div class="crewChoices">
      <div><b>Mission credit · Costs ${recordCost} s</b>
        ${issue?'<span>'+issueText+'</span>':'<span>'+options(s,left)+'</span><button data-act="fileDiversion">File diversion · '+left+' s crew left</button>'}</div>
      <div><b>Forfeit mission credit</b>
        <span>${active?pending+' s committed to '+workrooms[team.active]:options(s,team.left)}</span><button data-act="askWithdraw">Withdraw · ${free} s crew free…</button></div>
    </div>
    ${available?'<div class="storesOrder"><span>'+(loss?'Filing leaves too little time for Stores. ':'')+'Drain water across rooms. Work starts on resume.</span><button data-act="briefStores">Assign Stores · '+job.remaining+' s</button></div>':''}
    ${active?'<div class="storesOrder"><span>Pausing keeps completed work. No crew time is refunded.</span><button data-act="briefPauseCrew">Pause '+workrooms[team.active]+'</button></div>':''}
  </section>`
}
