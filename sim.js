import {clock} from './operations.js'
import {evade} from './incoming-watch.js'
import {breakOff} from './escort-response.js'
import {updateContact,chooseRound,localSighting} from './contact-watch.js'
import {endPreparation} from './round-order.js'
import {prepare} from './breakwater.js'
import {manualOrders} from './helm-action.js'
import {hullBed,halfLength,halfBeam} from './footprint.js'
import {protectFleet} from './coast-motion.js'
import {regionalBed,navigable} from './regional-bed.js'
import {keel} from './seabed.js'
import {beginSurvey,tickSurvey} from './survey.js'
import {stepPressure,waterColumn} from './pressure.js'
import {currentAt} from './current.js'
import {fileDiversion,acceptWatch,bookWatch} from './cargo.js'
import {canWithdraw} from './withdrawal.js'
import {bookExit} from './return-pilot.js'
import {pilotOffer} from './patrol-duty.js'
import {pierSite,canTakeSupplies,canTakeMail,mailSite,canVolunteer,surveyWindowOpen,surveySite} from './captain-calendar.js'
import {addReport as report,combatReport} from './watch-stamps.js'
import {bookPassage,bookingDue,isPilot} from './permit104.js'
import {speedLimit} from './speed-limit.js'
import {wakeOrder} from './resonance.js'
import {respond} from './combat-watch.js'
import {chooseSupport,tickSupport} from './support.js'
import {beginPatch,advancePatch,skipPatch} from './patch.js'
import {tickDrive} from './drive.js'
import {weatherAt} from './weather.js'
import {switchRoute} from './traffic.js'
import {regions} from './regions.js'
import {full,pumpLimit,openBay,condition,tickIntegrity} from './integrity.js'
import {deploy,contest,fire} from './battle.js'
import {orderMast,tickMast} from './mast-watch.js'
import {orderSight} from './sight-notes.js'
// Glass Tide. Each tick is one second. Only the chart's contacts are public tracks.
import * as passage from './passage.js'

const rad = Math.PI / 180
const clamp = (v,min,max) => Math.max(min, Math.min(v,max))
const range = (a,b) => Math.hypot(b.x-a.x,b.y-a.y)
const course = (a,b) => (Math.atan2(b.x-a.x,b.y-a.y)/rad+360)%360
const move = (v,heading,d) => {
  v.x += Math.sin(heading*rad)*d
  v.y += Math.cos(heading*rad)*d
}
const approach = (v,t,rate) => v + clamp(t-v,-rate,rate)
function random(s) {
  s.rng = (Math.imul(s.rng,1664525)+1013904223) >>> 0
  return s.rng / 4294967296
}
function finish(s,result,reason) {
  s.result=result
  s.reason=reason
  report(s,reason)
}
const ship = (id,name,x,y,heading,speed) =>
  ({id,name,x,y,kind:'ship',heading,depth:0,speed,confidence:0})

export function create(seed=1987) {
  const s = {
    seed,rng:seed>>>0,time:0,deadline:2700,x:0,y:0,heading:36.25,targetHeading:36.25,
    speed:18,targetSpeed:18,depth:38,targetDepth:38,hull:100,storm:.35,
    phase:'survey',rescue:null,rescued:0,progress:0,pressure:0,repairs:2,repairing:0,
    objective:'Hold inside the search area for 35 s.',
    goal:{x:3300,y:4500,radius:850,name:'Last report'},
    hazards:[
      {x:1500,y:3000,radius:760,limit:60,name:'Skar Rocks'},
      {x:5810,y:5400,radius:980,limit:60,name:'East Bank'},
      {x:4850,y:1920,radius:1200,limit:25,name:'Black Ridge'}
    ],
    contacts:[],result:null,reason:'',log:['Helm set for the survey ship’s last report.'],
    damage:'',world:{
      vessels:[
        ship('C01','Freighter · Linnet',-1550,2340,90,14),
        ship('C02','Ferry · Orla',10700,5480,270,12),
        ship('C03','Tug · Wren',2800,-900,5,9),
        {id:'C04',name:'Rival · Kestrel',kind:'sub',x:11200,y:-3400,
          heading:340,speed:17,depth:96,confidence:0}
      ],
      ai:{state:'survey',history:[],confidence:0,goal:{x:9200,y:5200}}
    }
  }
  s.world.cache={x:7750+600*random(s),y:5900+600*random(s),radius:700,name:'Recorder'}
  s.world.vessels[3].speed=16+3*random(s)
  observe(s)
  return s
}

export function sortie(c,index){
  const s=create((c.seed+Math.imul(c.turn,713)+index*197)>>>0)
  deploy(s,c,index)
  return s
}

export function nextPatrol(previous,refit) {
  if (previous?.result!=='win' || previous.operation || !['yard','rush'].includes(refit))
    throw new Error('Sound Passage requires a Glass Tide victory and a refit choice.')
  const s=create(previous.seed)
  passage.prepare(s,previous,refit,random)
  observe(s)
  return s
}

export const tugClearance=150
export const stationFor=r=>({x:r.x,y:r.y+340})
export const tugRange=s=>range(s,stationFor(s.rescue))
export const rendezvous = {x:2500,y:-1000,radius:700,name:'Rendezvous'}
function selectReturn(s) {
  s.goal={...rendezvous}
  s.objective='Reach rendezvous. Black Ridge limit 25 m.'
  s.progress=0
  s.rescue.active=false
}

function offerRescue(s) {
  s.rescue={x:3350,y:4950,radius:550,name:'Runa survivors',
    active:false,ready:false,seconds:0,total:90,count:6}
  s.rescued=0
  report(s,'Wren reports six survivors from Runa. Diversion possible.')
}

// Existing journals could accept a distant offer right up to the cutoff.
// Replay that choice without relaxing the original time or mission checks.
export function replaySurveyOrder(s){
  if(!surveyWindowOpen(s))return false
  s.battle.career.survey={...surveySite,seconds:0,volunteeredAt:s.time}
  report(s,'Volunteered for Morrow’s weather survey. Send by 06:20 UTC. Helm and exit unchanged.')
  return true
}

export function order(s,key,value) {
  if(key==='mast')return orderMast(s,value)
  if(key==='markSight'||key==='labelSight'||key==='linkSight')return orderSight(s,key,value)
  if(key==='takeSupplies'){
    if(value!=null||!canTakeSupplies(s))return false
    if(s.battle.career.freePier){
      s.battle.career.pickup={...pierSite,at:s.time}
      report(s,'Supplies aboard from West Pier. Return to Faslane for delivery.')
      return true
    }
    s.battle.career.suppliesAt=s.time
    report(s,s.battle.career.survey?'West Pier supplies aboard. Survey credited. Return to Faslane for the delivery assist.':
      'Supplies aboard from West Pier. Return to port to deliver both cargoes.')
    return true
  }
  if(key==='takeMail'){
    if(value!=null||!canTakeMail(s))return false
    s.battle.career.pickup={...mailSite(s.time),at:s.time}
    report(s,'Island mail aboard from Lark. Return to port for delivery.')
    return true
  }
  if(key==='volunteerSurvey')return value==null&&canVolunteer(s)&&replaySurveyOrder(s)
  if(key==='evade')return value==null&&evade(s,combatReport)
  if(key==='breakOff')return value==null&&breakOff(s,combatReport)
  if(key==='submitSighting'){
    const card=localSighting(s,value)
    if(!card||s.battle.career.sighting)return false
    s.battle.career.sighting={id:card.id,observed:card.time,time:s.time}
    combatReport(s,'Fleet · Kelda sighting accepted (observed '+clock(card.time)+').')
    return true
  }
  if(key==='updateContact')return updateContact(s,value)
  if(key==='chooseRound')return chooseRound(s,value)
  if(key==='survey')return beginSurvey(s,value)
  if(key==='bookExit'){
    if(value!=null||!bookExit(s))return false
    report(s,s.battle.report)
    return true
  }
  if(key==='takePilot'){
    if(!pilotOffer(s))return false
    s.battle.duty.boarding='waiting'
    s.battle.report='Pilot boarding · Stay stopped until 05:15. Moving cancels.'
    report(s,s.battle.report)
    return true
  }
  if(key==='fileDiversion'||key==='arrivalWatch'||key==='bookWatch'){
    const apply=key==='fileDiversion'?fileDiversion:key==='bookWatch'?bookWatch:acceptWatch
    if(!apply(s))return false
    report(s,s.battle.report)
    return true
  }
  if(key==='withdraw'){
    if(!canWithdraw(s))return false
    const b=s.battle
    b.withdrawnAt=s.time
    b.report='Kelda assignment abandoned. Return via '+s.goal.name+'. Helm orders unchanged.'
    report(s,b.report)
    return true
  }
  if(key==='handover'){
    const b=s.battle
    if(s.result||!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||b.secured||s.time<60||s.time>=180)return false
    // Release the boat for withdrawal. The short-clearance team takes
    // the watch instead. Neither lane can regain that team from Fjord.
    b.duty.handedAt=b.secured=s.time
    const hold=Math.max(b.traffic.main.hold,b.traffic.alternate.hold)
    b.traffic.main.hold=b.traffic.alternate.hold=b.plan.stops[0].hold=s.goal.hold=hold
    b.report='Shore took the watch. Assignment forfeited. Both holds '+hold+' s.'
    report(s,b.report)
    return true
  }
  if(key==='northSlot'||key==='outerSlot')return bookPassage(s,key,order,report)
  if(isPilot(s.battle?.duty)){
    if(key==='divert'&&s.battle.duty.permit)return false
    const d=s.battle.duty
    if(key==='repair'&&(!d.permit||d.mode==='exchange'&&d.permit==='north'&&!d.confirmed))return false
  }
  if(key==='card'||key==='beat')return wakeOrder(s,key,value)
  if(key==='support')return chooseSupport(s,value)
  if(key==='repairResume'||key==='cancelResume'){
    const b=s.battle
    if(s.result||!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||!b.secured)return false
    if(key==='cancelResume'){
      if(!s.repairing||!b.repairResume)return false
      delete b.repairResume
      report(s,'Restart cancelled. Engines stay stopped after repair.')
      return true
    }
    if(s.repairing||s.deadline-s.time<60||!s.repairs||s.hull>=100||b.patch?.remaining||condition(b.own).flooding)return false
    order(s,'repair')
    if(!s.repairing)return false
    b.repairResume=true
    report(s,'Hull repair · 16 kn ordered on completion.')
    return true
  }
  if (s.result) return
  if(key==='waypoint'){
    const b=s.battle
    if(!s.single||!b?.traffic)return false
    const stop=b.bluewater&&Array.isArray(value)&&value.length===3&&value[2]==='stop'
    if(value!==null&&(!Array.isArray(value)||(!stop&&value.length!==2)||
      ![value[0],value[1]].every(n=>Number.isInteger(n)&&Math.abs(n)<=20000)))return false
    clearWaypoint(b)
    report(s,stop?'W1 set · brake on arrival.':value===null?'Direct to '+s.goal.name+'.':'W1 set · then '+s.goal.name+'.')
    if(value!==null){
      b.waypoint={x:value[0],y:value[1]}
      if(stop)b.waypoint.stop=true
      if(!s.repairing)s.targetSpeed=Math.max(s.targetSpeed,16)
    }
    b.guided=true
    guide(s)
    return true
  }
  // A manual exit selection changes the objective, leaving the helm manual.
  // Recorded divert orders retain their original automatic course and speed.
  if(key==='selectExit'){
    const b=s.battle
    if(!s.single||!manualOrders(s)||!b.traffic||s.repairing||value!=null)return false
    switchRoute(s)
    clearWaypoint(b)
    b.report=s.goal.name+' selected. Manual helm. Heading, speed and depth orders unchanged.'
    report(s,b.report)
    return true
  }
  if(s.battle?.traffic&&key==='divert'){
    if(s.repairing)return false
    switchRoute(s)
    order(s,'guide')
    s.battle.report='Return route changed to '+s.goal.name+'.'
    report(s,s.battle.report)
    return true
  }
  if(s.battle?.plan && key==='guide'){
    clearWaypoint(s.battle)
    s.battle.guided=!s.battle.guided
    if(s.battle.guided){
      if(s.goal.level!==undefined)s.targetDepth=s.goal.level
      if(!s.repairing)s.targetSpeed=Math.max(s.targetSpeed,16)
      guide(s)
    }
    return
  }
  if(key==='prepare')return prepare(s,value,report)
  if(s.battle?.duty&&key==='fire')return false
  if (s.battle && key==='fire')return fire(s,combatReport)
  if (key==='divert') {
    const r=s.rescue
    if (!r || s.rescued) return
    if (r.active) {
      selectReturn(s)
      report(s,'Rescue suspended. Rendezvous selected.')
    } else {
      r.active=true
      s.goal={x:r.x,y:r.y,radius:r.radius,name:r.name}
      s.progress=r.seconds/r.total
      s.objective='Surface inside circle at ≤4 kn for 90 s with Wren on station.'
      report(s,'Rescue selected. Stop near the center. Keep clear of Wren.')
    }
    return
  }
  if(key==='patch'){
    if(!beginPatch(s))return false
    s.battle.report='Emergency crew on '+s.battle.patch.key+'. Pumps offline.'
    combatReport(s,s.battle.report)
    return true
  }
  if(key==='declinePatch')return skipPatch(s)
  if(s.battle?.patch?.remaining&&['pump','repair','priority'].includes(key))return false
  if(key==='priority'&&s.battle&&!s.repairing&&s.repairs){
    if(value===-1)delete s.battle.priority
    else if(openBay(s.battle.own,value))s.battle.priority=value
    return
  }
  if(key==='pumpFocus'){
    const b=s.battle
    if(!s.single||!b?.pumping||!b.own.rooms||s.repairing||b.patch?.remaining||
      !Number.isInteger(value)||value< -1||value>2)return false
    if(value===-1)delete b.pumpFocus
    else b.pumpFocus=value
    report(s,value===-1?'Pumps automatic.':'Pumps · '+['Drive','Helm','Trim'][value]+' first.')
    return true
  }
  if(key==='pump'){
    const b=s.battle
    if(!b||s.repairing||!condition(b.own).flooding)return false
    delete b.pumpFocus
    if(b.pumping)delete b.pumping
    else b.pumping=true
    const limit=speedLimit(s)
    b.report=b.pumping?'Pumps running. Limited to '+pumpLimit+' kn. Leaks remain.':
      limit.cause?'Pumps stopped. '+limit.cause+' max '+limit.max+' kn.':'Pumps stopped. Speed order resumes.'
    report(s,b.report)
    return true
  }
  if (key==='repair') {
    if (s.repairing || !s.repairs || (s.hull>=100&&!condition(s.battle?.own??{}).flooding)) return
    if(s.battle?.pumping){delete s.battle.pumping;delete s.battle.pumpFocus;s.battle.report='Pumps stopped. Crew repairing.'}
    s.repairs--
    s.repairing=60
    s.targetSpeed=0
    combatReport(s,'Repair detail out. Engines locked for 60 s.')
    return
  }
  if (!Number.isFinite(value)) return
  if (key==='heading'&&s.battle?.plan){
    if(s.battle.waypoint)report(s,'Manual helm · W1 cleared.')
    clearWaypoint(s.battle)
    s.battle.guided=false
  }
  if (key==='heading') s.targetHeading=((value%360)+360)%360
  if (key==='depth') s.targetDepth=clamp(value,0,220)
  if (key==='speed' && !s.repairing) s.targetSpeed=clamp(value,0,28)
}

// The rival follows its own survey. It learns the cache location from a story
// clue and learns of the withdrawal from a public salvage notice, never Sable's pose.
function fleet(s) {
  const {ai,vessels,cache}=s.world
  const rival=vessels[3]
  function plan(state,goal,confidence) {
    ai.history.push({time:s.time,state,goal,confidence})
    Object.assign(ai,{state,goal,confidence})
  }
  if (s.phase==='escape' && ai.state!=='withdraw') {
    plan('withdraw',{x:15500,y:8400},1)
    report(s,'Kestrel withdraws. Wren is assisting Runa.')
  }
  if (ai.state==='survey' && range(rival,ai.goal)<200)
    plan('race',{x:cache.x,y:cache.y},1)
  if (ai.state==='race' && range(rival,ai.goal)<250)
    plan('claim',ai.goal,1)
  rival.heading=course(rival,ai.goal)
  for (const v of vessels) {
    if (v.id==='C03' && s.rescue && !s.rescued) {
      // The tug responds to Runa independently of the player's decision.
      const station=stationFor(s.rescue)
      const distance=range(v,station)
      if (distance>0) v.heading=course(v,station)
      v.speed=distance>0 ? 14 : 0
      if (distance<=v.speed*.514444) {
        Object.assign(v,station,{speed:0})
        if (!s.rescue.ready && s.rescue.active) report(s,'Wren on station. Ready to transfer.')
        s.rescue.ready=true
      } else move(v,v.heading,v.speed*.514444)
    } else move(v,v.heading,Math.min(v.speed*.514444,
      v===rival ? range(v,ai.goal) : Infinity))
  }
  if (ai.state==='withdraw') return
  if (ai.state==='claim') s.pressure=Math.min(100,s.pressure+.2)
  else s.pressure=Math.max(0,60*(1-range(rival,cache)/10500))
  if (ai.state==='claim' && ai.history.at(-1).time===s.time)
    report(s,'Kestrel is claiming the recorder. Finish recovery first.')
}

function observe(s) {
  const contacts=[]
  for (const v of s.world.vessels) {
    const prior=v.confidence
    const quality=clamp(1.2-range(s,v)/7200-.18*s.storm,0,1)
    v.confidence=approach(prior,quality,s.time ? .04 : 1)
    if (v.confidence<.08) continue
    const known=v.confidence>=.55
    if (known && prior<.55) report(s,v.id+' identified as '+v.name+'.')
    const error=550*(1-v.confidence)**2
    const angle=Number(v.id.slice(1))*2+s.time*.004
    contacts.push({id:v.id,x:v.x+Math.cos(angle)*error,y:v.y+Math.sin(angle)*error,
      kind:v.kind,name:known?v.name:'Unconfirmed',confidence:v.confidence,
      heading:v.heading,depth:v.depth})
  }
  s.contacts=contacts
}

function clearWaypoint(b){
  delete b.waypoint
  delete b.waypointClosing
}
export const waypointRadius=60
function brakeAtWaypoint(s,reason){
  clearWaypoint(s.battle)
  s.battle.guided=false
  s.targetHeading=s.heading
  if(s.turnRate!==undefined)s.turnRate=0
  s.targetSpeed=0
  if(s.single)report(s,reason+' · braking to a stop.')
}
function guide(s){
  const mark=s.battle.waypoint
  if(mark){
    if(range(s,mark)>waypointRadius){
      s.targetHeading=course(s,mark)
      return
    }
    if(mark.stop)return brakeAtWaypoint(s,'W1 reached')
    clearWaypoint(s.battle)
  }
  if(range(s,s.goal)>s.goal.radius){
    s.targetHeading=course(s,s.goal)
  }else{
    if(s.goal.hold>1)s.targetSpeed=0
    s.battle.guided=false
  }
}
function roomForHull(s,bed,x,y){
  return s.battle.footprint172?hullBed(s,bed,x,y).floor>=keel:navigable(bed,x,y,s.heading,keel)
}

// After a forced stop, let the player turn against the shore. Prefer a
// fixed centre. If a tip would cross dry ground, pivot about that tip.
// Each pivot moves the centre by at most 1.51 m at the normal 2° turn rate.
function coastTurn(s,bed,oldHeading){
  if(roomForHull(s,bed,s.x,s.y))return
  const a=oldHeading*Math.PI/180,b=s.heading*Math.PI/180
  const ds=Math.sin(a)-Math.sin(b),dc=Math.cos(a)-Math.cos(b)
  const arm=s.battle.footprint172?halfLength:35
  const sides=s.battle.footprint172?[0,halfBeam,-halfBeam]:[0]
  for(const side of sides)for(const sign of [1,-1]){
    const x=s.x+sign*arm*ds+side*dc,y=s.y+sign*arm*dc-side*ds
    if(roomForHull(s,bed,x,y)){
      s.x=x;s.y=y
      return
    }
  }
  s.heading=oldHeading
}

// Regional patrols use one-second steps. Choose a rate that can still
// brake to rest at the order. Over n ticks the braking arc is
// n * rate - acceleration * n * (n - 1) / 2 degrees.
function turnHelm(s,delta,damaged){
  const limit=damaged ? .45 : Math.min(2,.8+.075*s.speed)
  const acceleration=damaged ? .1 : .4
  const distance=Math.abs(delta)
  const ticks=Math.max(1,Math.ceil((Math.sqrt(1+8*distance/acceleration)-1)/2))
  const braking=distance/ticks+acceleration*(ticks-1)/2
  const desired=Math.sign(delta)*Math.min(limit,braking)
  const rate=clamp(approach(s.turnRate,desired,acceleration),-limit,limit)
  if(Math.abs(rate-delta)<1e-9&&Math.abs(rate)<=acceleration+1e-9){
    s.heading=s.targetHeading
    s.turnRate=0
  }else{
    s.turnRate=Math.abs(rate)<1e-10?0:rate
    s.heading=(s.heading+s.turnRate+360)%360
  }
}

function helm(s) {
  const bed=regionalBed(s),oldX=s.x,oldY=s.y,oldHeading=s.heading
  if(s.battle?.guided)guide(s)
  const delta=(s.targetHeading-s.heading+540)%360-180
  const faults=s.battle?condition(s.battle.own):null
  if(s.turnRate!==undefined)turnHelm(s,delta,faults?.slowTurn)
  else{
    const turn=faults?.slowTurn ? .45 : 2
    s.heading=(s.heading+clamp(delta,-turn,turn)+360)%360
  }
  if(!faults?.depthLocked)s.depth=approach(s.depth,s.targetDepth,1)
  const drive=s.battle?.drive
  s.speed=approach(s.speed,Math.min(s.targetSpeed,speedLimit(s).max),drive?.cooldown&&s.speed>8?1.5:.5)
  if(drive){
    const notice=tickDrive(drive,Math.min(s.speed,s.targetSpeed))
    if(notice)report(s,s.time+' s · '+notice)
  }
  const b=s.battle,mark=b?.waypoint
  const before=mark&&range(s,mark)
  const held=b?.coast165&&b.coastStop&&!s.speed
  if(held){
    coastTurn(s,bed,oldHeading)
    if(s.turnRate&&s.heading===oldHeading)s.turnRate=0
  }
  else move(s,s.heading,s.speed*.514444)
  let braced=false
  if(b?.current&&!held){
    const flow=currentAt(b.current,s.depth)
    // A shoreward current can overwhelm the first half-knot of restart.
    // Reject only a blocked drift while easing off, never the hull check.
    braced=b.coast165&&b.coastStop&&s.speed<2&&
      !roomForHull(s,bed,s.x+flow.x,s.y+flow.y)
    if(!braced){
      s.x+=flow.x
      s.y+=flow.y
    }
  }
  if(!held&&bed&&!roomForHull(s,bed,s.x,s.y)){
    s.x=oldX;s.y=oldY;s.heading=oldHeading
    if(s.turnRate!==undefined)s.turnRate=0
    s.speed=s.targetSpeed=0
    b.guided=false
    if(!b.coastStop&&s.single)report(s,b.coast165?'Shallow water · stopped. Turn toward open water, then set speed.':'Coast ahead. Movement stopped at shallow water.')
    b.coastStop=true
  }else if(bed&&!held&&!braced)b.coastStop=false
  if(mark&&s.speed>0){
    const after=range(s,mark)
    // Allow the initial turn away from a mark astern. Once closing, a
    // missed turn triggers the chosen handoff instead of circling.
    if(after<=waypointRadius||(b.waypointClosing&&after>=before)){
      const reason=after<=waypointRadius?'W1 reached':'W1 passed wide'
      if(mark.stop)brakeAtWaypoint(s,reason)
      else{
        if(s.single)report(s,reason+' · continuing to '+s.goal.name+'.')
        clearWaypoint(b)
        guide(s)
      }
    }else if(after<before)b.waypointClosing=true
  }
  if (s.repairing && !--s.repairing) {
    s.hull=Math.min(100,s.hull+25)
    if(b?.repairResume){
      delete b.repairResume
      s.targetSpeed=16
      report(s,'Repairs complete. Resuming 16 kn order.')
    }else report(s,'Repairs complete. Set speed to resume.')
  }
}
// Crew windows follow any new breach. Keep the external impact clock
// separate so a failing seam cannot trigger a detonation or camera cut.
function applyPressure(s){
  const b=s.battle
  if(!b?.strain)return stepPressure(s)
  const m=b.own,{drive,helm,trim}=m
  const warning=stepPressure(s)
  if(drive===m.drive&&helm===m.helm&&trim===m.trim)return warning
  const bays=[]
  if(m.drive>drive)bays.push('Drive')
  if(m.helm>helm)bays.push('Helm')
  if(m.trim>trim)bays.push('Trim')
  b.leakAt=b.lastOwn=s.time
  b.leakReport=(b.pressure.grounded?(b.pressure.load===1?'Grounding and pressure':'Grounding'):'Pressure')+' · '+bays.join(' and ')+' breach'
  report(s,b.leakReport)
  return warning
}

// Ending contact or pressure stress says nothing about an existing leak.
function hazardEnded(warning=''){
  if(warning.startsWith('Keel scraping'))return 'Keel scraping stopped.'
  if(warning.startsWith('Storm damage'))return 'Storm damage stopped.'
  if(warning.startsWith('Surface collision'))return 'Surface collision ended.'
  if(warning.includes('grounding.'))return 'Grounding ended.'
  if(warning.startsWith('Pressure damage')||warning.startsWith('Beyond hull limit'))return 'Back within hull depth limit.'
  return 'Hazard cleared.'
}

const stormDepth=15,stormCost=.25
function stormAt(region,state,time,operation){
  if(regions[region]?.weather!==undefined)return weatherAt({region},state,time)
  return operation ? .8+.16*Math.sin(time/155):.35+.6*Math.sin(time/570)**2
}
function exposed(depth,storm){
  return depth<stormDepth&&storm>.7
}

function damage(s) {
  const previous=s.hull
  const rock=!s.battle?.pressure&&s.hazards.find(h=>range(h,s)<h.radius && s.depth>h.limit)
  const traffic=s.depth<15 && s.world.vessels.some(v=>v.kind==='ship' && range(s,v)<tugClearance)
  let warning=applyPressure(s),cost=0
  // Record damage actually taken, independently of the current helm advice.
  const pressure=s.hull<previous?(s.battle.pressure.grounded?'Grounding':'Pressure damage'):''
  let impact=''
  if (rock) {
    warning=rock.name+' grounding. Rise to ' + rock.limit + ' m or shallower.'
    impact='Grounding'
    cost=1
  } else if (traffic) {
    warning='Surface collision. Descend to 15 m or deeper.'
    impact='Surface collision'
    cost=3
  } else if (exposed(s.depth,s.storm)) {
    if(!warning)warning=s.battle?.own.trim?'Storm damage. Depth control locked.':'Storm damage. Descend to 15 m or deeper.'
    impact='Storm damage'
    cost=stormCost
  }
  if(s.battle){
    if(pressure||impact)s.battle.hullDamage=pressure&&impact?pressure+' and '+impact.toLowerCase():pressure||impact
    else if(s.battle.hullDamage)delete s.battle.hullDamage
  }
  if (warning!==s.damage) report(s,warning || hazardEnded(s.damage))
  s.damage=warning
  s.hull=Math.max(0,s.hull-cost)
  if (previous>=50 && s.hull<50) report(s,'Hull critical. Limited to 14 kn until repaired.')
}
function mission(s) {
  if (!s.hull) return finish(s,'loss','Hull failed. '+s.damage)
  if (s.pressure>=100) return finish(s,'loss','Kestrel secured the recorder first.')
  if (s.time>=s.deadline) return finish(s,'loss','The 45-minute passage window closed.')
  if (range(s,s.goal)>s.goal.radius) return
  if (s.rescue?.active) {
    const r=s.rescue
    if (!r.ready || s.depth>0 || s.speed>4 || tugRange(s)<tugClearance) return
    s.progress=++r.seconds/r.total
    if (r.seconds===r.total) {
      s.rescued=r.count
      selectReturn(s)
      Object.assign(s.world.vessels[2],{heading:315,speed:9})
      report(s,'Six survivors aboard. Descend to 20 m and set course for rendezvous.')
    }
    return
  }
  if (s.phase==='escape')
    return finish(s,'win',s.rescued ? 'Recorder delivered. All six Runa survivors are safe.' :
      'Recorder delivered. The survey ship’s final log is safe.')
  if (s.phase==='survey') {
    s.progress+=1/35
    if (s.progress<1-1e-9) return
    s.phase='recover'
    s.goal={...s.world.cache}
    s.objective='Recover inside the circle at 30–60 m and ≤6 kn for 90 s.'
    report(s,'Recorder located. Slow to 6 kn at 1.1 km.')
  } else {
    if (s.depth<30 || s.depth>60 || s.speed>6) return
    s.progress+=1/90
    if (s.progress<1-1e-9) return
    s.phase='escape'
    offerRescue(s)
    selectReturn(s)
    report(s,'Recorder aboard. Cross Black Ridge at 25 m or shallower, or steer around.')
  }
  s.progress=0
}

export function step(s) {
  if (s.result) return
  if(bookingDue(s))
    return finish(s,'loss',s.time===60?'No pilot booked at 01:00.':'Pilot exchange unanswered at 02:00.')
  // Upgrade older snapshot fields without changing its helm orders.
  s.rescued ??= 0
  s.rescue ??= null
  if (s.phase==='escape' && !s.rescue) offerRescue(s)
  s.time++
  // Expire the original track even if a new survey reacquires it this tick.
  const tube=s.battle?.prepared
  if(tube&&s.battle.reportUntil[tube.id]<=s.time){
    endPreparation(s,'expired')
  }
  if(s.battle?.survey164)tickSurvey(s)
  s.storm=stormAt(s.battle?.c.region,s.battle?.weather,s.time,s.operation)
  if (!s.operation && s.time===450) report(s,'Heavy seas building. Stay at least 15 m below.')
  const working=!!s.repairing
  helm(s)
  if(s.battle){
    tickMast(s)
    damage(s)
    contest(s,combatReport,finish,random,working)
    if(s.battle.relief164!==undefined)protectFleet(s)
    return
  }
  if (s.operation) passage.sail(s,move)
  else fleet(s)
  damage(s)
  if (s.operation) passage.resolve(s,report,finish)
  else mission(s)
  if (s.time%5===0 || s.result) observe(s)
  if(s.operation?.leg===2){
    const ferry=s.world.vessels[1]
    s.contacts=s.contacts.filter(v=>v.id!==ferry.id)
    s.contacts.push({...ferry,confidence:1})
    s.contacts.sort((a,b)=>a.id.localeCompare(b.id))
  }
}

// Hold the current helm until boarding ends. Do not advance dispatches,
// traffic, damage events or any other part of the world in a preview.
export function stoppedPreview(s,until){
  const trial=structuredClone(s)
  while(trial.time<until){
    trial.time++
    helm(trial)
  }
  return trial
}

// Project current orders without evolving the world or observing hidden actors.
export function projectedBoat(s){
  const b=s.battle
  const boat={x:s.x,y:s.y,heading:s.heading,depth:s.depth,speed:s.speed,
    targetHeading:s.targetHeading,targetDepth:s.targetDepth,targetSpeed:s.targetSpeed,
    hull:s.hull,repairing:s.repairing,goal:s.goal,log:[],
    hazards:s.hazards,
    battle:b?{pressure:b.pressure&&{...b.pressure},current:b.current,lastOwn:b.lastOwn,declined:b.declined,patch:b.patch&&{...b.patch},
      pumping:b.pumping,drive:b.drive&&{...b.drive},own:{...b.own},
      priority:b.priority,guided:b.guided,repairResume:b.repairResume,
      waypoint:b.waypoint&&{...b.waypoint},waypointClosing:b.waypointClosing}:null}
  if(s.turnRate!==undefined)boat.turnRate=s.turnRate
  if(b?.relief164!==undefined)Object.assign(boat.battle,{relief164:b.relief164,index:b.index})
  if(b?.footprint172)boat.battle.footprint172=true
  if(b?.coast165)Object.assign(boat.battle,{coast165:true,coastStop:b.coastStop})
  if(b?.strain){
    boat.sea={region:b.c?.region,state:b.weather,operation:!!s.operation}
    Object.assign(boat,{single:s.single,repairs:s.repairs,deadline:s.deadline,time:s.time,logTimes:[]})
    Object.assign(boat.battle,{strain:b.strain,support:b.support,pumpFocus:b.pumpFocus,watchJob:b.watchJob})
  }
  return boat
}

export function moveProjection(boat){
  helm(boat)
  if(!boat.battle?.pressure)return
  const risk=applyPressure(boat)
  // Both preview clocks advance before this tick. Only public weather is
  // projected. A scrape takes display priority even when both costs apply.
  const sea=boat.sea
  if(sea&&boat.depth<stormDepth&&exposed(boat.depth,stormAt(sea.region,sea.state,boat.time,sea.operation))){
    boat.hull=Math.max(0,boat.hull-stormCost)
    return risk||'Storm damage'
  }
  return risk
}

export function forecast(s,previewPatch=false,samplePosition,restartSpeed,resumeAt,sampleBoat,maxSeconds=Infinity){
  const b=s.battle,boat=projectedBoat(s)
  if(previewPatch&&b){
    boat.battle.support=b.support
    beginPatch({...boat,single:s.single,repairs:s.repairs,time:s.time,deadline:s.deadline,result:s.result})
  }
  const points=[]
  let warning,arrival,trip,waypointArrival,wideBy,stop,interruption
  let lastX,lastY,lastTime=0
  const horizon=Math.min(maxSeconds,b?.bluewater?s.deadline-s.time:b?Math.min(360,s.deadline-s.time):360)
  for(let t=1;t<=horizon;t++){
    if(b?.strain)boat.time=s.time+t
    const working=!!boat.repairing
    if(resumeAt===s.time+t-1)boat.targetSpeed=16
    const risk=moveProjection(boat)
    if(boat.battle?.pressure){
      if(risk&&!warning){
        const grounded=boat.battle.pressure.grounded
        warning=risk==='Storm damage'?{x:boat.x,y:boat.y,t,name:risk,limit:stormDepth}:
          {x:boat.x,y:boat.y,t,name:grounded?'Seabed':'Hull stress',
          limit:grounded?Math.floor(boat.depth):waterColumn(boat).limit}
      }
      if(!boat.hull){interruption='Hull failure';break}
      if(b.strain){
        const team=boat.battle
        tickIntegrity(team.own,working,team.priority,team.pumping,team.pumpFocus)
        if(team.own.water>=full){interruption='Flooding risk';break}
        if(working&&!boat.repairing)delete team.priority
        if(team.patch?.remaining)advancePatch(team)
        if(team.support?.active>=0)tickSupport(boat)
        if(team.watchJob)respond(boat)
      }
    }
    // A hypothetical follow-up order, only for the paused crew comparison.
    if(working&&!boat.repairing&&restartSpeed!==undefined)boat.targetSpeed=restartSpeed
    if(b?.waypoint&&!boat.battle.waypoint&&!waypointArrival){
      waypointArrival=t
      const offset=range(boat,b.waypoint)
      if(offset>waypointRadius)wideBy=Math.ceil(offset)
    }
    if(!stop&&waypointArrival&&b.waypoint.stop&&boat.speed===0){
      const gap=Math.round(range(boat,b.waypoint))
      const angle=Math.atan2(boat.x-b.waypoint.x,boat.y-b.waypoint.y)
      const side=['N','NE','E','SE','S','SW','W','NW'][(8+Math.round(4*angle/Math.PI))%8]
      stop={stoppedAt:t,stopDistance:gap,stopSide:gap?side:''}
    }
    if(!trip&&boat.battle?.drive?.trips>s.battle?.drive?.trips)trip=t
    if(!b?.strain&&boat.battle?.patch?.remaining)advancePatch(boat.battle)
    if(working&&boat.battle&&!b.strain)tickIntegrity(boat.battle.own,true,boat.battle.priority)
    if(boat.battle&&!boat.battle.waypoint&&!arrival&&range(boat,s.goal)<=s.goal.radius)arrival=t
    if(!warning&&!b?.pressure){
      const bank=s.hazards.find(h=>boat.depth>h.limit && range(boat,h)<h.radius)
      if(bank)warning={x:boat.x,y:boat.y,t,name:bank.name,limit:bank.limit}
    }
    samplePosition?.(t,boat.x,boat.y)
    sampleBoat?.(t,boat)
    if(t<=360){
      lastX=boat.x
      lastY=boat.y
      lastTime=t
      if(t%5===0||t===horizon)points.push({x:lastX,y:lastY,t})
    }
  }
  // An interrupted leg ends on the last surviving tick, even between chart marks.
  if(interruption&&lastTime%5)points.push({x:lastX,y:lastY,t:lastTime})
  return {points,warning,arrival,trip,waypointArrival,wideBy,...stop,
    ...(b?.reports166&&interruption&&!arrival?{interruption}:{})}
}
