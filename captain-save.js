import {encodeBattle,decodeBattle} from './single-check.js'

export const captainKey='abyss.captain.1'
const departure='1984-06-18T06:00:00Z'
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

function calendar(time){
  return new Date(Date.parse(departure)+time*1000).toISOString().replace('.000Z','Z')
}

// Always reconstruct the appointment from the supported departure. Public
// event IDs, dates and service details cannot be supplied by a foreign save.
function validCareer(c){
  const canonical=newCaptain(c?.name,c?.mission)
  if(!canonical||Object.keys(c).length!==Object.keys(canonical).length)return false
  const elapsed=(Date.parse(c.calendar)-Date.parse(departure))/1000
  if(!Number.isInteger(elapsed)||elapsed<0||elapsed>=86400)return false
  canonical.calendar=calendar(elapsed)
  return Object.keys(canonical).every(k=>k==='events'?
    JSON.stringify(c.events)===JSON.stringify(canonical.events):c[k]===canonical[k])
}

function matches(c,state,inputs){
  return state.battle.career?.mission===c.mission&&state.battle.c.seed===c.seed&&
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

export function saveCaptain(career,state,inputs,expected,storage){
  let raw
  try{
    if(!validCareer(career)||!matches(career,state,inputs))return {ok:false,reason:'invalid'}
    const journal=encodeBattle(state,inputs)
    const saved={...career,calendar:calendar(state.time)}
    raw=JSON.stringify({career:saved,journal,check:checksum(saved,journal)})
    if(raw.length>maxLength)return {ok:false,reason:'invalid'}
  }catch{return {ok:false,reason:'invalid'}}
  try{
    storage??=globalThis.localStorage
    if(storage.getItem(captainKey)!==expected)return {ok:false,reason:'changed'}
    storage.setItem(captainKey,raw)
    if(storage.getItem(captainKey)!==raw)return {ok:false,reason:'storage'}
    return {ok:true,raw}
  }catch{return {ok:false,reason:'storage'}}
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
    if(Object.keys(packet).length!==3||!validCareer(career)||typeof journal!=='string'||
        check!==checksum(career,journal))return {raw,error:true}
    const replay=decodeBattle(journal,career.mission)
    if(!replay||!matches(career,replay.state,replay.inputs)||career.calendar!==calendar(replay.state.time))
      return {raw,error:true}
    return {career,replay,raw}
  }catch{return {raw,error:true}}
}
