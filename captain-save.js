import {availableOrders,warReport,tourOver,warPatrolLimit} from './war-patrol.js'
import {encodeBattle,decodeBattle} from './single-check.js'
import {volunteerPierWindow,freePierWindow,offersFreePier,recorderWindow,recoveryOffered,afterFerryDeadline,ferryInPort,ferryDue,reliefResponder,atLinden,lindenFirst,lindenSecond,campaignSeeds,inYardAtDeparture,pickupDue,ceasefireAt,missedDeparture,nextMorning,replayLimit,morrowWindow,reliefScheduled,surveyOffered,surveySeconds,surveySite,volunteerFrom,volunteerUntil} from './captain-calendar.js'

export const captainKey='abyss.captain.1'
const departure='1984-06-18T06:00:00Z'
const secondDeparture='1984-06-19T06:00:00Z'
const opening=[0,'ocean207-2',0,'manual']
const maxLength=2*1024*1024

export function newCaptain(name,mission,seed=7,linden=false){
  if(linden&&mission!=='free')return null
  if(!campaignSeeds.includes(seed))return null
  if(typeof name!=='string'||!['ferry','free'].includes(mission))return null
  name=name.trim()
  if(!name||name.length>40||/[<>\p{Cc}\p{Cf}]/u.test(name))return null
  return {version:1,name,mission,service:'Royal Navy',rank:'Commander',boat:'HMS Sable',
    port:'Faslane',departure,calendar:departure,seed,
    events:['ferry-request',reliefScheduled(seed)?'relief-sailing':'relief-unavailable','north-haven-forecast',...(linden?[lindenFirst]:[])]}
}

function calendar(date,time){
  return new Date(Date.parse(date)+time*1000).toISOString().replace('.000Z','Z')
}

const returnTime=t=>Number.isSafeInteger(t)&&t>0
function validYard(yard){
  return yard===undefined||!!yard&&Object.keys(yard).length===2&&
    Number.isInteger(yard.points)&&yard.points>=0&&yard.points<=100&&
    Number.isInteger(yard.kits)&&yard.kits>=0&&yard.kits<=2&&yard.points+yard.kits>0
}
// Older port reports did not preserve the route. Never infer it from the mission.
const validExit=exit=>exit===undefined||exit==='East'||exit==='West'
// Settled reports have no journal. Check the published cutoff for the
// saved morning (pilot appointment in planner.js minus five minutes).
function validBooking(booking,report,seed){
  if(booking===undefined)return true
  return !!report.exit&&!!booking&&Object.keys(booking).length===2&&
    (booking.lane==='main'||booking.lane==='alternate')&&
    Number.isInteger(booking.time)&&booking.time>=0&&booking.time<report.time&&
    booking.time<(seed%2?360:720)
}
function validReport(r){
  const yard=r?.yard
  if(!validYard(yard)||!validExit(r?.exit))return false
  if(!r||Object.keys(r).length!==5+Number(!!yard)+Number(!!r.exit)||!['ferry','free'].includes(r.mission)||
     !returnTime(r.time)||typeof r.reliefAvailable!=='boolean')return false
  if(r.at===null)return r.responder==='none'&&r.time<ferryDue
  if(!returnTime(r.at)||r.at>r.time||r.at>ferryDue)return false
  return r.responder==='Sable'||r.at===ferryDue&&r.responder===reliefResponder(r.reliefAvailable)
}
function available(r,mission,seed){
  if(mission==='recovery')return recoveryOffered({portReport:r,seed})
  if(mission==='survey')return surveyOffered({portReport:r,seed})
  return mission==='explore'||mission==='onward'&&r.responder==='Sable'&&r.reliefAvailable||
    mission==='replacement'&&(r.responder==='Lark'||!r.reliefAvailable)
}
// A pre-window departure must replay under its original traffic rules.
function secondEvents(career,{scheduled=true,resolve=true,recorder=true}={}){
  const {events,portReport}=career
  const report=resolve?afterFerryDeadline(portReport):portReport
  const extra=available(report,'onward')?['lark-sailing']:
    available(report,'replacement')?['west-pier-replacement']:[]
  if(resolve&&portReport.at===null)extra.unshift(ferryInPort)
  if(recorder&&recoveryOffered(career))extra.push(recorderWindow)
  if(scheduled&&surveyOffered(career))extra.push(morrowWindow)
  return [...events,...extra,'north-haven-closed']
}
const waitStart=report=>Math.max(ceasefireAt-5,report?.time??0)
function stayedAtFaslane(career,windows){
  // Advance the world clock without inventing another departure or assignment.
  return {...career,stayed:true,waiting:true,calendar:calendar(secondDeparture,waitStart()),
    events:secondEvents(career,windows)}
}
const endingEvents=['north-haven-diversion','ceasefire']

// The boat was still out when the second departure left. Preserve the first
// return even when the accord was announced before the boat reached port.
function lateReturn(first,waiting=false,ended=false){
  const time=first.portReport.time
  const saved={...first,events:secondEvents(first,{recorder:false})}
  if(ended||time>=nextMorning+ceasefireAt){
    saved.ending={location:'port',collectedAt:null}
    saved.events.push(...endingEvents)
    saved.calendar=calendar(departure,Math.max(time,nextMorning+ceasefireAt))
  }else if(waiting){
    saved.waiting=true
    saved.calendar=calendar(secondDeparture,waitStart({time:time-nextMorning}))
  }else saved.calendar=calendar(departure,time)
  return saved
}
function patrolOutcome(c){
  const outcome=c.survey?{reportedAt:c.survey.at??null}:{collectedAt:c.pickup?.at??null}
  if(c.survey?.volunteeredAt!=null)outcome.volunteeredAt=c.survey.volunteeredAt
  if(c.suppliesAt!=null)outcome.suppliesAt=c.suppliesAt
  return outcome
}
function validOutcome({mission,events},time,result,scheduled){
  const {collectedAt,reportedAt,volunteeredAt,suppliesAt}=result
  const followup=suppliesAt!==undefined,voluntary=volunteeredAt!==undefined
  if(followup){
    if(!returnTime(suppliesAt)||suppliesAt>Math.min(time,pickupDue('replacement')))return false
    if(mission==='survey'||voluntary){
      if(voluntary&&!events.includes(volunteerPierWindow))return false
      if(!scheduled||!events.includes(morrowWindow)||!events.includes('west-pier-replacement')||
        !returnTime(reportedAt)||suppliesAt<=reportedAt)return false
    }else if(mission!=='recovery'||!returnTime(collectedAt)||suppliesAt<collectedAt)return false
  }
  if(Object.keys(result).length!==2+Number(voluntary)+Number(followup))return false
  if(voluntary&&(!scheduled||mission!=='explore'||!Number.isInteger(volunteeredAt)||
    volunteeredAt<volunteerFrom||volunteeredAt>Math.min(time,volunteerUntil)))return false
  if(mission==='survey'||voluntary)return reportedAt===null||Number.isInteger(reportedAt)&&
    reportedAt>=(volunteeredAt??0)+surveySeconds&&reportedAt<=Math.min(time,surveySite.due)
  const due=pickupDue(events.includes(freePierWindow)?'replacement':
    mission==='explore'&&events.includes('lark-sailing')?'onward':mission)
  return collectedAt===null||returnTime(collectedAt)&&collectedAt<=Math.min(time,due)
}
const inPort=c=>c.departure===departure?!!c.portReport:!!c.secondReport

// Rebuild the supported appointment and verify both its day and its outcome.
// Existing first-day saves have neither report and retain their original format.
function validCareer(c){
  const first=c?.portReport,second=c?.secondReport
  const canonical=newCaptain(c?.name,first?.mission??c?.mission,c?.seed,c?.events?.includes(lindenFirst))
  if(!canonical)return false
  if(first){
    if(!validReport(first))return false
    // Original seed 7 reports already record availability independently.
    if(c.seed!==7&&first.reliefAvailable!==reliefScheduled(c.seed))return false
    canonical.portReport=first
    if(missedDeparture(c)){
      const late=lateReturn(canonical,c.waiting===true,!!c.ending)
      return Object.keys(c).length===Object.keys(late).length&&
        Object.keys(late).every(k=>JSON.stringify(c[k])===JSON.stringify(late[k]))
    }
    const recorder=c.events?.includes(recorderWindow)
    if(c.mission==='recovery'&&!recorder)return false
    const scheduled=c.events?.includes(morrowWindow)
    // Already committed older voyages retain their original offers.
    const resolve=c.events?.includes(ferryInPort)
    if(recorder&&first.at===null&&!resolve)return false
    if(c.stayed===true){
      Object.assign(canonical,stayedAtFaslane(canonical,{scheduled,resolve,recorder}))
      if(c.ending){
        if(c.ending.location!=='port'||c.ending.collectedAt!==null||Object.keys(c.ending).length!==2)return false
        delete canonical.waiting
        canonical.ending=c.ending
        canonical.events.push(...endingEvents)
      }
    }else if(c.departure===secondDeparture){
      if(inYardAtDeparture(first)||!available(resolve?afterFerryDeadline(first):first,c.mission,c.seed))return false
      canonical.mission=c.mission
      canonical.departure=secondDeparture
      canonical.events=secondEvents(canonical,{scheduled,resolve,recorder})
      if(c.mission==='explore'&&c.events.includes(lindenSecond))canonical.events.push(lindenSecond)
      if(c.events.includes(freePierWindow)&&c.mission==='explore'&&
        offersFreePier(c.seed,canonical.events.includes('west-pier-replacement')))
        canonical.events.push(freePierWindow)
      if(c.events.includes(volunteerPierWindow)&&c.mission==='explore'&&canonical.events.includes(morrowWindow))
        canonical.events.push(volunteerPierWindow)
      if(second){
        const {yard,exit,booking,...outcome}=second
        if(!validExit(exit)||!validYard(yard)||!validBooking(booking,second,c.seed)||
          !returnTime(second.time)||second.time>nextMorning||
          !validOutcome(canonical,second.time,outcome,scheduled))return false
        canonical.secondReport=second
      }
      if(c.waiting===true){
        if(!second||second.time>=ceasefireAt||c.ending)return false
        canonical.waiting=true
      }
      if(c.ending){
        const {location,collectedAt}=c.ending
        if(location!==(second?'port':'sea')||
           !validOutcome(canonical,ceasefireAt,c.ending,scheduled))return false
        if(second&&(second.time>=ceasefireAt||collectedAt!==second.collectedAt||c.ending.reportedAt!==second.reportedAt||
          c.ending.suppliesAt!==second.suppliesAt||c.ending.volunteeredAt!==second.volunteeredAt))return false
        canonical.ending=c.ending
        canonical.events.push(...endingEvents)
      }
    }
  }
  if(Object.keys(c).length!==Object.keys(canonical).length)return false
  const clockStart=canonical.stayed?secondDeparture:canonical.departure
  const elapsed=(Date.parse(c.calendar)-Date.parse(clockStart))/1000
  if(!Number.isInteger(elapsed)||elapsed<0)return false
  if(canonical.ending){
    if(elapsed!==ceasefireAt)return false
  }else if(canonical.waiting){
    if(elapsed!==waitStart(second))return false
  }else if(inPort(c)?elapsed!==(second??first).time:elapsed>=replayLimit(c.mission))return false
  canonical.calendar=calendar(clockStart,elapsed)
  return Object.keys(canonical).every(k=>k==='events'?
    JSON.stringify(c.events)===JSON.stringify(canonical.events):c[k]===canonical[k])
}

export function nextCaptain(career,mission,linden=false){
  if(linden&&mission!=='explore')return null
  if(!validCareer(career)||!inPort(career)||missedDeparture(career)||career.stayed||career.secondReport||inYardAtDeparture(career.portReport)||!available(afterFerryDeadline(career.portReport),mission,career.seed))return null
  const events=secondEvents(career)
  if(linden)events.push(lindenSecond)
  if(mission==='explore'&&events.includes(morrowWindow))events.push(volunteerPierWindow)
  if(mission==='explore'&&offersFreePier(career.seed,events.includes('west-pier-replacement')))events.push(freePierWindow)
  return {...career,mission,departure:secondDeparture,calendar:secondDeparture,
    portReport:{...career.portReport},events}
}

function samePatrol(c,state){
  return state.battle.career?.mission===c.mission&&
    !!state.battle.career.volunteerPier===c.events.includes(volunteerPierWindow)&&
    !!state.battle.career.freePier===c.events.includes(freePierWindow)&&
    !!state.battle.career.linden===atLinden(c)&&
    !!state.battle.career.morrowWindow===c.events.includes(morrowWindow)&&
    (c.mission!=='explore'||state.battle.career.larkSailing===c.events.includes('lark-sailing'))&&state.battle.c.seed===c.seed&&
    state.battle.wake?.automatic===true
}
function matches(c,state,inputs){
  return samePatrol(c,state)&&JSON.stringify(inputs[0])===JSON.stringify(opening)
}

// Detect accidental corruption of the appointment and journal together.
// The nested patrol still has its own checksum and deterministic replay.
function checksum(career,journal,loss){
  const text=JSON.stringify(loss===undefined?[career,journal]:[career,journal,loss])
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return n>>>0
}

const invalid=()=>({ok:false,reason:'invalid'})

function write(career,journal,expected,storage,loss){
  const raw=JSON.stringify({career,journal,loss,check:checksum(career,journal,loss)})
  if(raw.length>maxLength)return invalid()
  try{
    storage??=globalThis.localStorage
    if(storage.getItem(captainKey)!==expected)return {ok:false,reason:'changed'}
    storage.setItem(captainKey,raw)
    if(storage.getItem(captainKey)!==raw)return {ok:false,reason:'storage'}
    return {ok:true,raw}
  }catch{return {ok:false,reason:'storage'}}
}

export function saveCaptain(career,state,inputs,expected,storage){
  try{
    if(!validCareer(career)||career.ending||inPort(career)||!matches(career,state,inputs))return invalid()
    const journal=encodeBattle(state,inputs)
    const saved={...career,calendar:calendar(career.departure,state.time)}
    return write(saved,journal,expected,storage)
  }catch{return invalid()}
}

export function settleCaptain(career,state,expected,storage){
  try{
    const c=state.battle.career,time=state.time
    if(!validCareer(career)||career.ending||inPort(career)||state.result!=='win'||!samePatrol(career,state)||!returnTime(time))return invalid()
    let saved={...career,calendar:calendar(career.departure,time)}
    const exit=state.battle.traffic.diverted?'West':'East'
    if(career.portReport){
      saved.secondReport={time,exit,...patrolOutcome(c)}
      const {exitBooking,convoy,traffic}=state.battle
      if(exitBooking!=null){
        // Only the accepted order fixes both holds. The selected exit may
        // have changed since then. Fjord can also close the offer early.
        if(!validBooking(exitBooking,saved.secondReport,saved.seed)||
          (convoy.arrivedAt!=null&&exitBooking.time>=convoy.arrivedAt)||
          traffic[exitBooking.lane].hold!==90||
          traffic[exitBooking.lane==='main'?'alternate':'main'].hold!==210)return invalid()
        saved.secondReport.booking={...exitBooking}
      }
    }else{
      const {mission,reliefAvailable,ferry}=c
      saved.portReport={mission,exit,responder:ferry.responder??'none',at:ferry.at??null,time,reliefAvailable}
      if(missedDeparture(saved))saved=lateReturn(saved)
    }
    if(!missedDeparture(saved)){
      const points=Math.ceil(100-state.hull),kits=Math.max(0,2-state.repairs)
      const report=saved.secondReport??saved.portReport
      if(points||kits)report.yard={points,kits}
    }
    if(!validCareer(saved))return invalid()
    const result=write(saved,null,expected,storage)
    return result.ok?{...result,career:saved}:result
  }catch{return invalid()}
}

export function stayCaptain(career,expected,storage){
  if(!validCareer(career)||!inPort(career)||missedDeparture(career)||career.departure!==departure||career.stayed)return invalid()
  const saved=stayedAtFaslane(career)
  const result=write(saved,null,expected,storage)
  return result.ok?{...result,career:saved}:result
}

export function waitCaptain(career,expected,storage){
  try{
    if(!validCareer(career)||career.waiting||career.ending)return invalid()
    const late=missedDeparture(career)
    if(!late&&(!career.secondReport||career.secondReport.time>=ceasefireAt))return invalid()
    const saved=late?{...career,waiting:true,calendar:calendar(secondDeparture,waitStart({time:career.portReport.time-nextMorning}))}:
      {...career,waiting:true,calendar:calendar(secondDeparture,waitStart(career.secondReport))}
    const result=write(saved,null,expected,storage)
    return result.ok?{...result,career:saved}:result
  }catch{return invalid()}
}

// A ceasefire closes the same appointment either from a live patrol or
// from the last port report. The terminal record never needs a replay.
export function endCaptain(career,state,expected,storage){
  try{
    if(!validCareer(career)||career.ending)return invalid()
    const late=missedDeparture(career)
    if(!late&&!career.stayed&&career.departure!==secondDeparture)return invalid()
    let ending
    if(state===null){
      if(!career.secondReport&&!career.stayed&&!late)return invalid()
      const {time,yard,exit,booking,...outcome}=career.secondReport??{collectedAt:null}
      ending={location:'port',...outcome}
    }else{
      if(inPort(career)||state.battle.career.legacy||state.result!=='ceasefire'||state.time!==ceasefireAt||!samePatrol(career,state))
        return invalid()
      ending={location:'sea',...patrolOutcome(state.battle.career)}
    }
    const saved={...career,calendar:calendar(secondDeparture,ceasefireAt),
      events:[...career.events,...endingEvents],ending}
    delete saved.waiting
    if(!validCareer(saved))return invalid()
    const result=write(saved,null,expected,storage)
    return result.ok?{...result,career:saved}:result
  }catch{return invalid()}
}

// A loss seals the last playable journal. It is never a port return or a
// ceasefire. A deliberate rewind removes only this marker from the slot.
function validLoss(c,loss){
  return loss&&Object.keys(loss).length===2&&returnTime(loss.time)&&
    loss.time>(Date.parse(c.calendar)-Date.parse(c.departure))/1000&&
    !Number.isNaN(new Date(Date.parse(c.departure)+loss.time*1000).getTime())&&
    typeof loss.reason==='string'&&loss.reason.length>0&&loss.reason.length<=512
}

export function loseCommand(career,state,expected,storage){
  try{
    const prior=loadCaptain({getItem:()=>expected})
    const loss={time:state.time,reason:state.reason}
    if(!prior.replay||state.result!=='loss'||state.hull!==0||!samePatrol(career,state)||
      !validLoss(prior.career,loss)||!validCareer(career)||
      JSON.stringify({...career,calendar:prior.career.calendar})!==JSON.stringify(prior.career))return invalid()
    const saved=write(prior.career,JSON.parse(expected).journal,expected,storage,loss)
    return saved.ok?{...saved,career:prior.career,loss}:saved
  }catch{return invalid()}
}

export function restoreEarlier(expected,storage){
  const prior=loadCaptain({getItem:()=>expected})
  if(!prior.loss)return invalid()
  return write(prior.career,JSON.parse(expected).journal,expected,storage)
}

export function loadCaptain(storage){
  let raw=null
  try{
    storage??=globalThis.localStorage
    raw=storage.getItem(captainKey)
    if(raw===null)return {raw}
    if(typeof raw!=='string'||raw.length>maxLength)return {raw,error:true}
    const packet=JSON.parse(raw)
    const {career,journal,loss,check}=packet
    if(career?.version===2&&Object.keys(packet).length===3&&check===checksum(career,journal))return readWar(career,journal,raw)??{raw,error:true}
    if(Object.keys(packet).length!==(loss===undefined?3:4)||!validCareer(career)||check!==checksum(career,journal,loss))
      return {raw,error:true}
    if(loss!==undefined&&(career.ending||inPort(career)||!validLoss(career,loss)))return {raw,error:true}
    if(career.ending)return journal===null?{raw,career,ended:true}:{raw,error:true}
    if(inPort(career))return journal===null?{raw,career,inPort:true}:{raw,error:true}
    if(typeof journal!=='string')return {raw,error:true}
    const replay=decodeBattle(journal,career.mission,career.events.includes('lark-sailing'),career.events.includes(morrowWindow),atLinden(career),career.events.includes(freePierWindow),career.events.includes(volunteerPierWindow))
    if(!replay||!matches(career,replay.state,replay.inputs)||career.calendar!==calendar(career.departure,replay.state.time))
      return {raw,error:true}
    return loss?{career,loss,raw}:{career,replay,raw}
  }catch{return {raw,error:true}}
}

// A two-patrol war record keeps the original orders and inputs for each day.
// Rebuild the first day's losses before accepting a second departure.
function readWar(career,journal,raw){
  const {name,seed}=career
  if(!newCaptain(name,'free',seed)||name!==name.trim()||!Array.isArray(journal)||journal.length<1||journal.length>warPatrolLimit)return
  const reports=[],sunk=[]
  let replay
  for(const [i,row] of journal.entries()){
    if(tourOver(reports)||!availableOrders(sunk,reports[0]).includes(row.mission))return
    replay=decodeBattle(row.log,row.mission,i===1,false,false,false,false,sunk.slice(),!!reports[0]?.heavySpent,reports[0]?.service)
    if(!replay||replay.state.battle.c.seed!==seed)return
    if(!replay.state.result){
      if(i!==journal.length-1)return
      break
    }
    const report=warReport(replay.state)
    reports.push(report)
    sunk.push(...report.sunk)
    replay=null
  }
  return {raw,career:{version:2,name,seed},journal,reports,replay}
}
export function saveWar(career,previous,state,inputs,expected,storage){
  try{
    const journal=[...previous,{mission:state.battle.career.mission,log:encodeBattle(state,inputs)}]
    const slot=readWar(career,journal)
    if(!slot||career.version!==2)return invalid()
    const saved=write(slot.career,journal,expected,storage)
    return {...slot,...saved}
  }catch{return invalid()}
}
