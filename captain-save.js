import {encodeBattle,decodeBattle} from './single-check.js'

export const captainKey='abyss.captain.1'
const departure='1984-06-18T06:00:00Z'
const secondDeparture='1984-06-19T06:00:00Z'
const opening=[0,'ocean207-2',0,'manual']
const maxLength=2*1024*1024

export function newCaptain(name,mission){
  if(typeof name!=='string'||!['ferry','free'].includes(mission))return null
  name=name.trim()
  if(!name||name.length>40||/[<>\p{Cc}\p{Cf}]/u.test(name))return null
  return {version:1,name,mission,service:'Royal Navy',rank:'Commander',boat:'HMS Sable',
    port:'Faslane',departure,calendar:departure,seed:7,
    events:['ferry-request','relief-sailing','north-haven-forecast']}
}

function calendar(date,time){
  return new Date(Date.parse(date)+time*1000).toISOString().replace('.000Z','Z')
}

const returnTime=t=>Number.isInteger(t)&&t>0&&t<=86400
function validReport(r){
  if(!r||Object.keys(r).length!==5||!['ferry','free'].includes(r.mission)||
     !returnTime(r.time)||typeof r.reliefAvailable!=='boolean')return false
  if(r.at===null)return r.responder==='none'&&r.time<900
  if(!returnTime(r.at)||r.at>r.time||r.at>900)return false
  return r.responder==='Sable'||r.at===900&&r.responder===(r.reliefAvailable?'Lark':'none')
}
function available(r,mission){
  return mission==='explore'||mission==='onward'&&r.responder==='Sable'&&r.reliefAvailable||
    mission==='replacement'&&(r.responder==='Lark'||!r.reliefAvailable)
}
function secondEvents(events,report){
  const extra=available(report,'onward')?['lark-sailing']:
    available(report,'replacement')?['west-pier-replacement']:[]
  return [...events,...extra,'north-haven-closed']
}
const inPort=c=>c.departure===departure?!!c.portReport:!!c.secondReport

// Rebuild the supported appointment and verify both its day and its outcome.
// Existing first-day saves have neither report and retain their original format.
function validCareer(c){
  const first=c?.portReport,second=c?.secondReport
  const canonical=newCaptain(c?.name,first?.mission??c?.mission)
  if(!canonical)return false
  if(first){
    if(!validReport(first))return false
    canonical.portReport=first
    if(c.departure===secondDeparture){
      if(!available(first,c.mission))return false
      canonical.mission=c.mission
      canonical.departure=secondDeparture
      canonical.events=secondEvents(canonical.events,first)
      if(second){
        const {time,collectedAt}=second
        const due=c.mission==='onward'?900:c.mission==='replacement'?1200:0
        if(Object.keys(second).length!==2||!returnTime(time)||
           collectedAt!==null&&(!returnTime(collectedAt)||collectedAt>Math.min(time,due)))return false
        canonical.secondReport=second
      }
    }
  }
  if(Object.keys(c).length!==Object.keys(canonical).length)return false
  const elapsed=(Date.parse(c.calendar)-Date.parse(canonical.departure))/1000
  if(!Number.isInteger(elapsed)||elapsed<0)return false
  if(inPort(c)?elapsed!==(second??first).time:elapsed>=86400)return false
  canonical.calendar=calendar(canonical.departure,elapsed)
  return Object.keys(canonical).every(k=>k==='events'?
    JSON.stringify(c.events)===JSON.stringify(canonical.events):c[k]===canonical[k])
}

export function nextCaptain(career,mission){
  if(!validCareer(career)||!inPort(career)||career.secondReport||!available(career.portReport,mission))return null
  return {...career,mission,departure:secondDeparture,calendar:secondDeparture,
    portReport:{...career.portReport},events:secondEvents(career.events,career.portReport)}
}

function matches(c,state,inputs){
  return state.battle.career?.mission===c.mission&&
    (c.mission!=='explore'||state.battle.career.larkSailing===c.events.includes('lark-sailing'))&&state.battle.c.seed===c.seed&&
    state.battle.wake?.automatic===true&&JSON.stringify(inputs[0])===JSON.stringify(opening)
}

// Detect accidental corruption of the appointment and journal together.
// The nested patrol still has its own checksum and deterministic replay.
function checksum(career,journal){
  const text=JSON.stringify([career,journal])
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return n>>>0
}

const invalid=()=>({ok:false,reason:'invalid'})

function write(career,journal,expected,storage){
  const raw=JSON.stringify({career,journal,check:checksum(career,journal)})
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
    if(!validCareer(career)||inPort(career)||!matches(career,state,inputs))return invalid()
    const journal=encodeBattle(state,inputs)
    const saved={...career,calendar:calendar(career.departure,state.time)}
    return write(saved,journal,expected,storage)
  }catch{return invalid()}
}

export function settleCaptain(career,state,expected,storage){
  try{
    const b=state.battle,c=b.career,time=state.time
    if(!validCareer(career)||inPort(career)||state.result!=='win'||c.mission!==career.mission||
       b.c.seed!==career.seed||!returnTime(time))return invalid()
    const saved={...career,calendar:calendar(career.departure,time)}
    if(career.portReport){
      saved.secondReport={time,collectedAt:c.pickup?.at??null}
    }else{
      const {mission,reliefAvailable,ferry}=c
      saved.portReport={mission,responder:ferry.responder??'none',at:ferry.at??null,time,reliefAvailable}
    }
    if(!validCareer(saved))return invalid()
    const result=write(saved,null,expected,storage)
    return result.ok?{...result,career:saved}:result
  }catch{return invalid()}
}

export function loadCaptain(storage){
  let raw=null
  try{
    storage??=globalThis.localStorage
    raw=storage.getItem(captainKey)
    if(raw===null)return {raw}
    if(typeof raw!=='string'||raw.length>maxLength)return {raw,error:true}
    const packet=JSON.parse(raw)
    const {career,journal,check}=packet
    if(Object.keys(packet).length!==3||!validCareer(career)||check!==checksum(career,journal))
      return {raw,error:true}
    if(inPort(career))return journal===null?{raw,career,inPort:true}:{raw,error:true}
    if(typeof journal!=='string')return {raw,error:true}
    const replay=decodeBattle(journal,career.mission,career.events.includes('lark-sailing'))
    if(!replay||!matches(career,replay.state,replay.inputs)||career.calendar!==calendar(career.departure,replay.state.time))
      return {raw,error:true}
    return {career,replay,raw}
  }catch{return {raw,error:true}}
}
