import {campaignSeeds,ceasefireAt,replayLimit} from './captain-calendar.js'
import {shortPassage} from './escort-passage.js'
import {warMissions} from './captain-watch.js'
import {startCareerPatrol} from './captain-patrol.js'
import {crossingHull} from './naval-register.js'
import {bookingDue} from './permit104.js'
// Single battle uses a bounded, deterministic clock. Store player inputs only.
// Reconstruct through the simulation so saved strings never become UI markup.
import {isWatch} from './ocean-choice.js'
import {startEncounter,watches} from './planner.js'
import {step,order,replaySurveyOrder} from './sim.js'
import {assignWatch,respond} from './combat-watch.js'
import {breachHistory} from './breach.js'
import {closingPatch,reviewFrame} from './review.js'
import {positionOf,publicFrame} from './playback.js'

const primary='abyss.single.1',backup=primary+'.backup'
// Versions 3–5 keep their original crossing geometry. Updated orders
// replay from the selected brief and elapsed time, never a saved status.
const briefByVersion=new Map([[3,'crossing75'],[4,'crossing80'],[5,'crossing'],[6,'relief'],[7,'recall'],[8,'sealed'],[9,'berth'],[10,'queue'],[11,'slot'],[12,'exchange'],[13,'ocean110'],[14,'ocean111'],[15,'ocean112'],[16,'kelda145'],[17,'kelda147'],[18,'kelda151'],[19,'kelda155'],[20,'ocean158'],[21,'ocean159'],[22,'ocean160'],...[0,1,2,3].map(i=>[23+i,'ocean164-'+i]),...[0,1,2,3].map(i=>[27+i,'ocean165-'+i]),...[0,1,2,3].map(i=>[31+i,'ocean166-'+i]),...[0,1,2,3].map(i=>[35+i,'ocean172-'+i]),...[0,1,2,3].map(i=>[39+i,'ocean197-'+i]),...[0,1,2,3].map(i=>[43+i,'ocean199-'+i]),...[0,1,2,3].map(i=>[47+i,'ocean204-'+i]),...[0,1,2,3].map(i=>[51+i,'ocean207-'+i])])
const departureVersion=new Map([...briefByVersion].filter(([version])=>version>=6).map(([version,brief])=>[brief,version]))
const maxInputs=16384,maxBytes=768*1024
// Journal versions 51–96 retain the original departure rules but omit
// rhythm scoring. Keep the version in the checksum and across retries.
// Extended patrols store 97–100 (original) or 101–104 (civilian shuttle).
// Base ids 47+ have no legacy form. Strip the offset exactly once.
const automaticOffset=50
// Same opening as 103. Only new wartime draws retire confirmed losses.
// Earlier crews can have recorded selections of those renewed tracks.
const warSurveyVersion=105,passageVersion=106,responseVersion=107,flightVersion=108,incomingVersion=109,serviceVersion=110,reliefVersion=111,commitmentVersion=112,dutyVersion=113,groupsVersion=114,stationVersion=115,outerVersion=116,approachVersion=117,secondTurnVersion=118
const dial=['heading','depth','speed']
const simple=['guide','divert','fire','patch','declinePatch','repair','pump']

export function record(inputs,s,key,value=null){
  if(!s.single||s.result)return
  // Collapse drag events only when no intervening command or tick can observe them.
  const last=inputs.at(-1)
  if(last&&last[0]===s.time&&last[1]===key&&dial.includes(key))last[2]=value
  else if(inputs.length<=maxInputs)inputs.push([s.time,key,value])
}

// Preserve every historical input, including an event already in progress.
// A dated transition only applies to subsequent events in the same journal.
function canContinueCrew(s){
  const w=s.battle?.wake
  return w&&!w.run&&!w.automatic&&!s.result
}

export function continueCrew(s,inputs){
  if(!canContinueCrew(s))return false
  const w=s.battle.wake
  if(inputs)record(inputs,s,'crew201')
  w.automatic=true
  w.legacyStart=true
  return true
}

// Stage the mode flags so an accepted action sees the same mode as replay.
// Rejection must leave even absent legacy properties absent.
export function tryCrewAction(s,inputs,attempt){
  if(!canContinueCrew(s))return attempt()
  const battle=s.battle,original=battle.wake
  battle.wake={...original}
  continueCrew(s)
  let accepted=false
  try{
    accepted=attempt()
    if(accepted)record(inputs,s,'crew201')
    return accepted
  }finally{
    if(!accepted)battle.wake=original
  }
}

function apply(s,key,value){
  if(key==='breakOff'||key==='evade')return value===null&&order(s,key)
  if(key==='crew201')return value===null&&continueCrew(s)
  if(key==='beat'&&s.battle.wake?.automatic)return false
  if(key==='volunteerSurvey')return value===null&&replaySurveyOrder(s)
  if(key==='takeSupplies'||key==='takeMail'||key==='selectExit'||key==='bookExit')return value===null&&order(s,key)
  if(key==='bookWatch'||key==='arrivalWatch'||key==='fileDiversion'||key==='withdraw'||key==='takePilot'||key==='handover'||key==='repairResume'||key==='cancelResume')return value===null&&order(s,key)
  if(key==='northSlot'||key==='outerSlot')return value===null&&order(s,key)
  if(key==='divert'&&s.battle?.duty?.permit)return false
  if(['waypoint','card','beat','pumpFocus','mast','markSight','labelSight','linkSight'].includes(key))return order(s,key,value)
  if(key==='survey'||key==='prepare'||key==='updateContact'||key==='submitSighting'||key==='chooseRound')return order(s,key,value)
  if(key==='select'){
    if(s.battle.survey164&&!s.contacts.some(v=>v.id===value&&(v.role==='Traffic'||s.battle.seen164[value]===true)))return false
    if(!s.contacts.some(c=>c.id===value))return false
    s.battle.selected=value
  }else if(key==='watch'){
    if(!['hold','patch','pump'].includes(value))return false
    assignWatch(s,value)
  }else{
    if(dial.includes(key)){
      if(!Number.isFinite(value)||Math.abs(value)>720)return false
    }else if(key==='priority'||key==='support'){
      if(!Number.isInteger(value)||value< -1||value>2)return false
    }else if(!simple.includes(key)||value!==null)return false
    const accepted=order(s,key,value)
    if(key==='fire'&&s.battle.career?.war&&!accepted)return false
    if((key==='patch'&&accepted)||(key==='repair'&&s.repairing))respond(s)
  }
  return true
}

// A check for accidental truncation or corruption. Validation below is independent.
function checksum(text){
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return n>>>0
}

export function decodeBattle(raw,mission,larkSailing=false,morrowWindow=false,linden=false,freePier=false,volunteerPier=false,sunk=[],heavySpent=false,service){
  if(typeof raw!=='string'||raw.length>maxBytes)return null
  try{
    const packet=JSON.parse(raw)
    if(!Array.isArray(packet)||packet.length!==5)return null
    const [storedVersion,seed,time,inputs,check]=packet
    if(!Number.isInteger(storedVersion))return null
    const war=warMissions.includes(mission)
    const secondTurn=storedVersion===secondTurnVersion
    const relief=storedVersion===reliefVersion
    const concurrent=[groupsVersion,stationVersion,outerVersion,approachVersion].includes(storedVersion)
    const exclusive=concurrent||storedVersion===commitmentVersion||storedVersion===dutyVersion
    const current=secondTurn||storedVersion===serviceVersion||relief||exclusive
    if(service&&!current)return null
    const incoming=current||storedVersion===incomingVersion
    const flight=storedVersion===flightVersion||incoming
    const response=storedVersion===responseVersion||flight
    const passage=storedVersion===passageVersion||response
    const warOpening=storedVersion===warSurveyVersion||passage
    if(warOpening&&!war)return null
    const openingVersion=warOpening?103:storedVersion
    const automatic=openingVersion>automaticOffset
    const version=automatic?openingVersion-automaticOffset:openingVersion
    if(version<1||(version>2&&!briefByVersion.has(version))||!Number.isInteger(seed)||seed<0||seed>0xffffffff||
       !Number.isInteger(time)||time<0||!Array.isArray(inputs)||inputs.length>maxInputs)return null
    if(storedVersion===approachVersion&&!shortPassage(seed))return null
    if(check!==battleCheck(packet.slice(0,4),service))return null
    // An optional opening order precedes the first review frame.
    const first=inputs[0],key=first?.[1],brief=briefByVersion.get(version)
    if(version>=6&&key!==brief)return null
    if(version<6&&departureVersion.has(key))return null
    if((version>=3&&version<=5)!==(key==='crossing'))return null
    if(version===2&&key!=='ocean')return null
    const offshore=brief??(version===1&&crossingHull(key)?key:key==='ocean'?(version===1?'ocean41':'ocean'):key==='offshore')
    const planned=offshore||first?.[1]==='plan'
    const code=planned?first[2]:0
    // Only the opening row can include the planner's explicit helm mode.
    const helm=planned?first[3]:undefined
    if(planned&&(!Array.isArray(first)||!(first.length===3||first.length===4&&['manual','auto'].includes(helm))||first[0]!==0||
        !Number.isInteger(code)||code<0||code>=2*watches.length))return null
    if(['slot','exchange'].includes(brief)&&(code%2||helm==='manual'))return null
    const patrol=version>=47
    if(mission!==undefined){
      if(!war&&!['ferry','free','onward','replacement','survey','explore','recovery'].includes(mission))return null
      if(openingVersion!==103||!campaignSeeds.includes(seed)||code!==0||helm!=='manual'||time>=replayLimit(mission)+(war?1:0))return null
    }else if(patrol&&(!automatic||helm!=='manual'||time>=7200))return null
    const ordinary=version>=20
    if(ordinary&&isWatch(seed))return null
    const state=mission?startCareerPatrol(mission,larkSailing,seed,morrowWindow,linden,freePier,volunteerPier,sunk,heavySpent,passage,service,relief||secondTurn,concurrent):startEncounter(seed,!!(code%2),Math.floor(code/2),planned,offshore,helm)
    // A second departure may have either a transport or temporary cover.
    // Earlier journals must retain their course, even after re-saving.
    if(secondTurn&&!state.battle.passage?.secondTurnAt)return null
    if(!secondTurn&&state.battle.passage)delete state.battle.passage.secondTurnAt
    if(concurrent&&!state.battle.passage?.petrel)return null
    // Only the short sailing changed after 116. Preserve its old turn
    // and leave the longer sailings on the same journal and course.
    if(storedVersion===outerVersion&&shortPassage(seed))state.battle.passage.petrel.outerTurnAt=null
    if(concurrent&&storedVersion<outerVersion)delete state.battle.passage.petrel.outerTurnAt
    if(storedVersion===groupsVersion)delete state.battle.passage.petrel.stationKeeping
    if(relief&&!state.battle.passage?.releaseAt)return null
    if(exclusive&&!state.battle.passage?.escortDuty)return null
    // Earlier transports could send the escort to an exit while it was still responding.
    if(storedVersion===commitmentVersion)state.battle.passage.escortDuty='launch'
    if(!secondTurn&&!exclusive&&state.battle.passage)delete state.battle.passage.escortDuty
    if(storedVersion===incomingVersion)state.battle.career.legacyStores=true
    if(war&&!incoming)delete state.battle.incoming
    if(war&&!flight)delete state.battle.flight
    if(war&&!response)delete state.battle.response
    if(war&&storedVersion===103)state.battle.career.legacySurvey=true
    // A pre-accord journal already beyond the ending keeps the old return rules.
    if(mission&&!war&&!state.battle.career.ferry&&time>=ceasefireAt){
      if(mission==='survey'||mission==='recovery'||freePier||volunteerPier)return null
      state.battle.career.legacy=true
    }
    if(patrol&&state.battle.patrol204!==true)return null
    if(version>=51&&state.battle.convoy?.shuttle207!==true)return null
    if(automatic){
      if(!state.battle.wake)return null
      state.battle.wake.automatic=true
    }
    if(ordinary&&(!state.battle.current||!state.battle.pressure||state.battle.duty))return null
    if(ordinary&&version>=21&&!state.battle.strain)return null
    if(version>=22&&!state.battle.convoy?.flow)return null
    if(version>=35&&state.battle.footprint172!==true)return null
    if(version>=39&&state.battle.convoy.port197!==true)return null
    if(version>=43&&!state.battle.convoy.priority)return null
    if((version===18||version===19)&&!state.battle.cargo?.ferry)return null
    if(version===19&&!state.battle.cargo.revisions)return null
    if(version>=6&&version<13&&state.battle.duty?.mode!==brief)return null
    if(version===5&&state.battle.convoy.front===undefined)return null
    if(!mission&&time>=state.deadline)return null
    const review=[],course=[],breaches=breachHistory()
    let index=planned?1:0,previousPose=null,patchExpiry
    for(;;){
      review.push(reviewFrame(state,patchExpiry))
      breaches.sample(state)
      if(state.time>=time-37)course.push({...positionOf(state),time:state.time})
      while(index<inputs.length){
        const row=inputs[index]
        if(!Array.isArray(row)||row.length!==3||!Number.isInteger(row[0])||
           row[0]<state.time||row[0]>time)return null
        if(row[0]!==state.time)break
        if(!apply(state,row[1],row[2]))return null
        index++
      }
      if(state.time===time)return {state,review,breaches,course,inputs,previousPose}
      if(state.time===time-1)previousPose=publicFrame(state)
      if(bookingDue(state))return null
      patchExpiry=closingPatch(state)
      step(state)
      if(state.result)return war&&state.time===time&&index===inputs.length?{state,inputs}:null
      respond(state)
    }
  }catch{return null}
}

// Bind the second journal to the service record reconstructed from the
// first patrol. There is no editable stores or repairs object in the file.
function battleCheck(packet,service){
  return checksum(JSON.stringify(service?[packet,service]:packet))
}

function packetFor(s,time,inputs){
  const version=s.battle.survey164?(s.battle.convoy?.shuttle207?51:s.battle.patrol204?47:s.battle.convoy?.priority?43:s.battle.convoy?.port197?39:s.battle.footprint172===true?35:s.battle.reports166?31:s.battle.coast165?27:23)+s.battle.relief164:s.battle.convoy?.flow?22:s.battle.strain?21:s.battle.current&&s.battle.pressure?20:s.battle.cargo?.revisions?19:s.battle.cargo?.ferry?18:s.battle.cargo?17:s.battle.kelda145?16:s.battle.ocean112?15:s.battle.ocean111?14:s.battle.ocean110?13:s.battle.duty?departureVersion.get(s.battle.duty.mode):
    s.battle.civilianCrossing?(s.battle.convoy.front!==undefined?5:s.battle.variableConvoy?4:3):s.battle.bluewater&&!s.battle.legacyOcean?2:1
  const storedVersion=s.battle.wake?.automatic===true&&!s.battle.wake.legacyStart?version+automaticOffset:version
  const c=s.battle.career
  // A vacant station after a loss still belongs to the new schedule.
  const duty=s.battle.passage?.escortDuty
  const patrol=s.battle.passage?.petrel
  const patrolVersion=patrol&&(patrol.outerTurnAt&&shortPassage(s.battle.c.seed)?approachVersion:
    Object.hasOwn(patrol,'outerTurnAt')?outerVersion:
    patrol.stationKeeping?stationVersion:groupsVersion)
  const warVersion=s.battle.passage?.secondTurnAt?secondTurnVersion:patrolVersion??(duty==='impact'?dutyVersion:duty?commitmentVersion:s.battle.passage?.releaseAt?reliefVersion:c?.legacyStores?incomingVersion:Object.hasOwn(s.battle,'incoming')?serviceVersion:Object.hasOwn(s.battle,'flight')?flightVersion:Object.hasOwn(s.battle,'response')?responseVersion:Object.hasOwn(s.battle,'passage')?passageVersion:warSurveyVersion)
  const packet=[c?.war&&!c.legacySurvey?warVersion:storedVersion,s.battle.c.seed,time,inputs]
  packet.push(battleCheck(packet,c?.service))
  return JSON.stringify(packet)
}

// Review samples come after the simulation tick and before that second's
// player inputs. A planner row is setup, even when returning to second zero.
export function retryAt(s,inputs,frame){
  if(!s.single||!s.result||!frame||frame.time>=s.time)return null
  const prior=inputs.filter(([time,key],i)=>time<frame.time||
    (i===0&&time===0&&(departureVersion.has(key)||crossingHull(key)||['plan','offshore','ocean','crossing'].includes(key))))
  const restored=decodeBattle(packetFor(s,frame.time,prior))
  if(!restored||JSON.stringify(restored.review.at(-1))!==JSON.stringify(frame))return null
  return restored
}

// Reconstruct a real incident with the ordinary journal and its history.
// This entry point never reads or writes the player's save slots.
export function dispatchDrill(seed,at,action){
  if(![45,60].includes(seed)||!Number.isInteger(at)||at<60||at>120)return null
  const inputs=[[0,'ocean112',0,'auto'],[0,'depth',0],[60,'depth',38]]
  if(action==='repair')inputs.push([at,'repair',null])
  else if(action==='stop')inputs.push([at,'speed',0])
  else if(action!=='keep')return null
  const packet=[15,seed,at,inputs]
  return decodeBattle(JSON.stringify([...packet,checksum(JSON.stringify(packet))]))
}

// Both watches start with the same public orders. Keep the transfer second
// free of inputs so Retry from log can revisit the decision unchanged.
const pilotOrders=[[0,'ocean112',0,'auto'],[0,'speed',16],[60,'speed',0],[180,'speed',16]]
const pilotSeeds=[512345145,512345241]

// Old saves have no exercise flag. Recognize only the complete scripted
// opening of a validated replay. Player orders may begin at the transfer.
export function pilotWatchSeed(state,inputs){
  if(!state.single||state.time<643||state.battle.transfer?.time!==643)return null
  const seed=state.battle.c.seed
  if(!pilotSeeds.includes(seed)||inputs[pilotOrders.length]?.[0]<643)return null
  return JSON.stringify(inputs.slice(0,pilotOrders.length))===JSON.stringify(pilotOrders)?seed:null
}

export function pilotDrill(seed){
  if(!pilotSeeds.includes(seed))return null
  const packet=[15,seed,643,pilotOrders]
  const lesson=decodeBattle(JSON.stringify([...packet,checksum(JSON.stringify(packet))]))
  return lesson?.state.battle.transfer?.time===643?lesson:null
}

export function stormDrill(){
  const packet=[15,45,240,[[0,'ocean112',0,'auto'],[0,'depth',0],[60,'speed',0],[180,'speed',16],[225,'depth',38]]]
  return decodeBattle(JSON.stringify([...packet,checksum(JSON.stringify(packet))]))
}

export function holdDrill(){
  const packet=[15,60,943,[[0,'ocean112',0,'auto'],[0,'depth',0],[60,'depth',38],[180,'speed',16]]]
  return decodeBattle(JSON.stringify([...packet,checksum(JSON.stringify(packet))]))
}

export function crewDrill(){
  const packet=[1,1,183,[[0,'plan',0],[179,'support',0]]]
  return decodeBattle(JSON.stringify([...packet,checksum(JSON.stringify(packet))]))
}

// Keep one verified checkpoint, never a reference into the running boat.
// Full restores always own their mutable review, course and breach history.
let verified
function remember(raw,state){
  verified={raw,state:structuredClone(state),json:JSON.stringify(state)}
}
function checkpoint(raw,summary){
  if(summary&&verified&&verified.raw===raw)
    return {state:structuredClone(verified.state),inputs:JSON.parse(raw)[3]}
  const replay=decodeBattle(raw)
  if(replay)remember(raw,replay.state)
  return replay
}
export function encodeBattle(s,inputs){
  if(!s.single||s.result&&!s.battle.career?.war)throw Error('No ongoing single battle')
  const raw=packetFor(s,s.time,inputs)
  const c=s.battle.career
  const replay=c?decodeBattle(raw,c.mission,c.second??c.larkSailing,c.morrowWindow,c.linden,c.freePier,!!c.volunteerPier,c.sunk,c.initialHeavySpent,c.service):
    verified?.raw===raw?verified:decodeBattle(raw)
  // A cinematic banner expires on its own and is not part of the simulation.
  const live={...s}
  delete live.followNotice
  if(!replay||JSON.stringify(live)!==(replay.json??JSON.stringify(replay.state)))
    throw Error('Battle did not replay exactly')
  return raw
}

// Describe only a rejected journal. Never display untrusted saved text.
export function rejectedJournal(raw){
  if(raw==null)return 'No checkpoint found.'
  if(raw.length>maxBytes)return 'Checkpoint exceeds the size limit.'
  let packet
  try{packet=JSON.parse(raw)}catch{return 'Checkpoint data is damaged.'}
  if(!Array.isArray(packet)||packet.length!==5||!Number.isInteger(packet[0]))
    return 'Checkpoint format is unreadable.'
  const version=packet[0]>automaticOffset?packet[0]-automaticOffset:packet[0]
  if(version<1||version>2&&!briefByVersion.has(version))return 'Unsupported checkpoint version.'
  if(checksum(JSON.stringify(packet.slice(0,4)))!==packet[4])return 'Checkpoint integrity check failed.'
  return 'The recorded patrol could not be replayed.'
}

// Keep both original strings for the confirmation dialog. A decoded backup
// can stay identical even when a different damaged primary arrives.
export function battleSnapshot(storage,summary=false){
  try{
    storage??=globalThis.localStorage
    const current=storage.getItem(primary),prior=storage.getItem(backup)
    const expected={current,prior}
    const live=checkpoint(current,summary)
    if(live)return {slot:{...live,raw:current,recovered:false},expected}
    const old=checkpoint(prior,summary)
    if(old)return {slot:{...old,raw:prior,recovered:true},expected}
    return {slot:{invalid:current!==null||prior!==null},expected}
  }catch{return {slot:{unavailable:true}}}
}

// Consume the title screen replay only if BOTH original strings still match.
export function unchangedBattle(expected,storage){
  try{
    storage??=globalThis.localStorage
    return !!expected&&storage.getItem(primary)===expected.current&&
      storage.getItem(backup)===expected.prior
  }catch{return false}
}
export function loadBattle(storage){
  return battleSnapshot(storage).slot
}

export function saveBattle(s,inputs,expected,storage){
  if(s?.battle?.career)return false
  try{
    storage??=globalThis.localStorage
    const raw=encodeBattle(s,inputs)
    const {slot,expected:actual}=battleSnapshot(storage,true)
    if(slot.unavailable)return false
    if(expected&&typeof expected==='object'){
      if(actual.current!==expected.current||actual.prior!==expected.prior)return false
    }else if(slot.invalid||slot.raw!==expected)return false
    const rotate=slot.raw&&slot.raw!==raw&&!slot.recovered
    const prior=actual.prior
    if(rotate){
      storage.setItem(backup,slot.raw)
      if(storage.getItem(backup)!==slot.raw)return false
    }
    try{
      storage.setItem(primary,raw)
      if(storage.getItem(primary)===raw)return true
    }catch{/* A quota failure can occur after rotating the backup. */}
    if(rotate&&storage.getItem(primary)===slot.raw&&storage.getItem(backup)===slot.raw){
      if(prior===null)storage.removeItem(backup)
      else storage.setItem(backup,prior)
    }
    return false
  }catch{return false}
}

// Page exit has no time for a multi-hour replay. Store only the journal
// and a fingerprint, then verify both before showing recovery on reload.
const tabKey='abyss.long.tab.1'
function tabFingerprint(s){
  const {followNotice,...live}=s
  return checksum(JSON.stringify(live))
}
export function checkpointTab(s,inputs,storage,{manualJournal,pending}={}){
  if(!s?.single||s.battle?.career||!s.battle?.patrol204||s.result||inputs.length>maxInputs)return false
  try{
    storage??=globalThis.sessionStorage
    const raw=packetFor(s,s.time,inputs)
    if(raw.length>maxBytes)return false
    // Reloading a manual checkpoint without playing must not displace
    // unsaved work from another patrol in this tab.
    // Another tab can rotate either manual slot while this chart is open.
    // Preserve pending work if the player only inspected a manual save.
    if(raw===manualJournal&&pending&&storage.getItem(tabKey)===pending)return false
    try{if(globalThis.localStorage?.getItem(primary)===raw)return false}catch{}
    storage.setItem(tabKey,tabFingerprint(s)+'|'+raw)
    return true
  }catch{return false}
}
export function readTab(storage){
  try{
    storage??=globalThis.sessionStorage
    const value=storage.getItem(tabKey)
    if(!value||value.length>maxBytes+11)return null
    const split=value.indexOf('|')
    if(split<1||split>10)return null
    const replay=decodeBattle(value.slice(split+1))
    if(!replay?.state.battle.patrol204||String(tabFingerprint(replay.state))!==value.slice(0,split))return null
    return {value,replay}
  }catch{return null}
}
export function consumeTab(slot,storage){
  if(!slot)return false
  try{
    storage??=globalThis.sessionStorage
    if(storage.getItem(tabKey)!==slot.value)return false
    storage.removeItem(tabKey)
    return true
  }catch{return false}
}
