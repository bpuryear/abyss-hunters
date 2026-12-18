import {threatCue} from './crew-audio.js'
import {mountScope} from './patrol-scope.js'
import {canViewFlight} from './flight-pass.js'
import {warInventory} from './war-patrol.js'
import {contactStatus,impactLine,chaseCaption} from './contact-status.js'
import './captain.css'
import {weaponTrack} from './weapon-track.js'
import {updateLaunch,battleAdvice,briefingObjective} from './launch-panel.js'
import {captainKey} from './captain-save.js'
import {counterstrikeTask,remainingPatrolTargets} from './captain-watch.js'
import {captainFlow} from './captain-flow.js'
import {readKeys,keyLabels} from './shortcuts.js'
import {resumeBrief,replacementBrief,resumeLabels} from './resume-brief.js'
import {distanceLabel,measureTool,travelTime} from './chart-measure.js'
import {liveForecast} from './live-forecast.js'
import {arrivalStatus,exitDistance} from './arrival-status.js'
import {depthNotice} from './depth-notice.js'
import {archivedReportDue,reportEvent} from './report-events.js'
import {watchView} from './watch-view.js'
import {mountReports} from './report-desk166.js'
import {mountOwnership} from './ownership.js'
import {mountListening} from './listening.js'
import {seaBrief} from './sea-brief.js'
import {rememberInspection,restoredChart,inspectionSnapshot} from './inspection-save.js'
import {showAngle} from './view-angle.js'
import {ferryReport} from './ferry.js'
import {returnCheck} from './return-check.js'
import {canAssignStores,diversionBrief} from './diversion-brief.js'
import {closing,recordCost,watchStart,watchEnd,watchIssue,bookingIssue,bookingEnd} from './cargo.js'
import {unlocked,canWithdraw} from './withdrawal.js'
import {crewMargin} from './support-cost.js'
import {dispatchDesk,pilotDesk,pilotWatches,selectPilotWatch} from './dispatch-desk.js'
import './dispatch-desk.css'
import {sealedHelm,manualOrders,waypointControls} from './helm-action.js'
import {stationReview} from './station-review.js'
import {commandWatch} from './command-watch.js'
import {drawDeparture,isWatch} from './ocean-choice.js'
import {convoyImpact,pilotOutcome} from './convoy-impact.js'
import {terminalNotice} from './terminal.js'
import {cargoNotice,shuttleNotice} from './shuttle-schedule.js'
import {isPilot} from './permit104.js'
import './watch-history.css'
import {mountRecent,helmEvent} from './recent-watch.js'
import {clockReturn,watchBack,watchHistory} from './watch-history.js'
import './slot-offer.css'
import {offerMarkup,bookingDue} from './slot-offer.js'
import {dutyText,dutyEvent,pilotOffer} from './patrol-duty.js'
import {formationGuide,fixedFormation,fitsFormation,resumeFormation} from './formation.js'
import {yieldNearOuter,resumedOutlook} from './passage-window.js'
import {bookingButton,portTerms,reviewTime,guideReturn,comparePassages,passageMarkup,needsPassageReview,observeForecasts} from './passage-review.js'
import {showMotion} from './motion-reading.js'
import {civilianSpeed,civilianReport,recentActivity,activity,trafficNotice} from './civilian-report.js'
import {heatDecision,heatMessage} from './drive.js'
import {speedLimit} from './speed-limit.js'
import {detourOptions,commitDetour,previewHeading,entryText} from './detour-preview.js'
import {qualityFor} from './graphics.js'
import {frameMeter} from './frame-meter.js'
import {adaptiveScale} from './adaptive.js'
import {exitOffer,pilotTimes} from './return-pilot.js'
import {convoyEvent,convoyIncident} from './convoy.js'
import {wakePanel,updateWake} from './wake-ui.js'
import {guardedSave} from './save-lock.js'
import {checkpointTab,readTab,consumeTab,tryCrewAction,record,saveBattle,unchangedBattle,rejectedJournal,battleSnapshot,retryAt,pilotDrill,pilotWatchSeed,holdDrill,stormDrill,crewDrill} from './single-check.js'
let inputs=[],replacement=null,manualJournal
function order(state,key,value){
  const accepted=key==='fire'&&state?.single
    ?tryCrewAction(state,inputs,()=>simulateOrder(state,key,value))
    :simulateOrder(state,key,value)
  if(state?.single&&(!['fire','evade','breakOff','prepare','updateContact','submitSighting','chooseRound','bookExit','mast','markSight','labelSight','linkSight','survey','card','beat','selectExit','takeSupplies','takeMail','volunteerSurvey','waypoint','pumpFocus','northSlot','outerSlot','repairResume','cancelResume','takePilot','handover','withdraw','fileDiversion','arrivalWatch','bookWatch'].includes(key)||accepted))record(inputs,state,key,value)
  if(['guide','heading','divert','selectExit'].includes(key))plotting=false
  return accepted
}
import {closingPatch,recentPatchNotice,recentHoldLoss,returnState,outcomeLine,reviewFrame,singleTitle,reviewMarkup,setupReview} from './review.js'
import {bergenNear,transitConflict} from './traffic.js'
import {planView} from './interior-plan.js'
import {suspended,floodRisk,supportState,workrooms} from './support.js'
import {assignWatch,respond,renderWatch,shotAt,shotElapsed} from './combat-watch.js'
import {cinematicMotion} from './cinematic-motion.js'
import {supportReadout} from './support-readout.js'
import {damageSheet,refreshSheet,withSupport,repairOutlook} from './damage-sheet.js'
import {breachHistory} from './breach.js'
import {updateCrew} from './patch-ui.js'
import {startEncounter,watches} from './planner.js'
import {chooseEncounter} from './planner-ui.js'
import './planner.css'
import {eventReadout,laneReadout,updateWatchLine} from './watch-line.js'
import {campaignResult,patrolNotes} from './campaign-result.js'
import {openVoyage} from './voyage-ui.js'
import {regionalDeparture,regionBrief} from './weather-board.js'
import {registerSheet} from './region-ui.js'
import {regions,fleets,vesselFor} from './regions.js'
import {cameraEvent,retireFollowNotice,sceneClock,poseBuffer} from './playback.js'
import {newTheatre,validFleet,nextDay,roster} from './breakwater.js'
import {openingOrders,renderUnits,theatreSheet,operationBrief,subjectName,theatreOrders} from './theatre-ui.js'
import {band,inBand} from './sector.js'
import {raceHold} from './rival.js'
import {campaignSlot} from './checkpoint.js'
import {diagram} from './diagram.js'
import {chartFaults,waterLevel,waterReadout,systemsStatus,leakWatch,modules,condition,repairPlan} from './integrity.js'
import {newFront,advance,sectors} from './front.js'
import {hullState,command,lineBrief,doctrine} from './campaign.js'
import {inside} from './battle.js'
import {sortie} from './sim.js'
import '@fontsource/libre-baskerville/latin-400.css'
import '@fontsource/libre-franklin/latin-400.css'
import '@fontsource/libre-franklin/latin-600.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import './helm.css'
import './patrol-shell.css'
import './edge-helm.css'
import '@fontsource/barlow-condensed/latin-600.css'
import './helm-gauge.css'
import './helm-draft.css'
import {settingsPage,bindSettings} from './settings.js'
import './settings.css'
import './settings-access.css'
import {patrolTask} from './patrol-task.js'
import {quickHints} from './quick-hints.js'
import {patrolRemaining,pickupBlocker,optionalSupplies,canTakeSupplies,optionalMail,canTakeMail,canVolunteer,surveyWindowOpen,surveyBlocker} from './captain-calendar.js'
import {mountDesk} from './patrol-desk.js'
import {profileLink} from './profile-link.js'
import {mountAhead} from './ahead-ui.js'
import {mountHelm,helmMode,helmMotion} from './helm.js'
import {createIcons,Radar,Crosshair,Map as ChartMap,Binoculars,BookOpen,Settings,FileText,Maximize,Menu,LocateFixed,Play,Volume2,VolumeX,Pause} from 'lucide'
import {savePatrol,loadPatrol,patrolSnapshot,unchangedPatrol,decodeDock} from './save.js'
import {clock,missionName,passageBrief,dockOrders,passageResult,previousPassage,gateOrders,schedule} from "./operations.js"
import {create,nextPatrol,step,order as simulateOrder,forecast,rendezvous,tugRange,tugClearance,waypointRadius} from './sim.js'
import {observeScene} from './scene-bounds.js'
import {chart} from './chart.js'
import {createSound} from './sound.js'

const $=id=>document.getElementById(id),act=k=>document.querySelector('[data-act="'+k+'"]')
const icons=()=>createIcons({icons:{Radar,Crosshair,Map:ChartMap,Binoculars,BookOpen,Settings,FileText,Maximize,Menu,LocateFixed,Play,Volume2,VolumeX,Pause}})
const panel=$('panel'),crewCaption=$('crewCaption')
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const write=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
const dockKey='abyss.dock.1'
const theatreKey=c=>'abyss.breakwater.1'+(c.region===undefined?'':'.'+c.region)
const line=campaignSlot(newFront)
const boards=new Map()
function fleetSlot(region){
  if(!boards.has(region))boards.set(region,campaignSlot(
    ()=>newTheatre(regions[region]?.year??1987,region),
    {key:theatreKey({region}),accepts:c=>c.region===region&&validFleet(c)}
  ))
  return boards.get(region)
}
const board=region=>fleetSlot(region).load()
let theatre=board(),period=Math.max(0,regions.findIndex((_,i)=>board(i).voyage)),slot=3,cleanupModel
function reviewBoard(b){
  if(!b)return null
  const review=(b.assigned?fleetSlot(b.c.region):line).preview()
  return {...review,older:JSON.stringify(b.c)!==JSON.stringify(review.turn)}
}
const recordBoard=()=>fleetSlot(theatre.region).save(theatre)
let front=line.load()
let port,pending
try{port=decodeDock(localStorage.getItem(dockKey))}catch{port=null}
let prefs={volume:.65,muted:false,assist:true,convoyStops:true,followHits:true,scale:100,stats:false,...read('options')}
prefs.keys=readKeys(prefs.keys)
let keys=keyLabels(prefs.keys)
function displayKeys(){
  keys=keyLabels(prefs.keys)
  for(const [id,key,title] of [
    ['pause',keys.pause,'Pause or resume'],['rate',keys.rate,'Cycle time compression'],
    ['chart',keys.view,'Switch views'],['external',keys.view,'Switch views'],
    ['log',keys.log,'Watch log'],['watchHistory',keys.log,'Watch log and depth history']
  ]){
    const button=act(id)
    button.title=title+' ('+key+')'
    button.setAttribute('aria-keyshortcuts',key)
    const binding=button.querySelector('kbd')
    if(binding)binding.textContent=key
  }
  if(s&&$('game').classList.contains('patrolShell'))act('rate').title='Time controls ('+keys.rate+' cycles rate)'
}
let listening=false,listenFocus='mix'
const updateOwnership=mountOwnership($('watch'),act('center'))
const listenButton=act('listen')
const showListening=mountListening($('stage'),focus=>{
  listenFocus=focus
  updateListening()
},()=>toggleListening(false),()=>refresh())
function updateListening(){
  const available=!!s?.battle?.pressure&&!s.result&&!station&&!inWake()&&!photo
  if(!available){
    if(listening&&$('patrolDesk').contains($('listening')))desk.close(false)
    listening=false;listenFocus='mix'
  }
  listenButton.hidden=!available
  listenButton.setAttribute('aria-expanded',String(listening))
  showListening(s,listening,listenFocus,paused,prefs.muted,prefs.volume)
}
function toggleListening(open){
  if(!open&&$('patrolDesk').contains($('listening')))return desk.back()
  if(open&&$('game').classList.contains('patrolShell'))desk.listen()
  listening=open
  if(!open)listenFocus='mix'
  refresh()
  if(listening)$('listening').querySelector('[data-listen='+listenFocus+']').focus({preventScroll:true})
  else (listenButton.getClientRects().length?listenButton:$('ownSystems')).focus({preventScroll:true})
}
let seaRequest
let s,paused=false,rate=1,sound,render,external=false,acc=0,last=performance.now()
prefs.quality=qualityFor(prefs)
delete prefs.eco
delete prefs.nativeWater
delete prefs.patrolLayout
delete prefs.fullExterior
const meter=frameMeter(),adaptive=adaptiveScale()
let flightCamera=false,wakeCamera=false,filmDetails=false,captionTimer
// Director preference belongs to a patrol. Only the open station can use it.
let station=false,director=false,shot,previousFold=false
const autoCamera=()=>prefs.followHits&&!prefs.reduceMotion
const scope=mountScope($,{
  state:()=>s,order,refresh,sea:()=>render,openSea:activate=>actions.external(false,activate),
  chart:()=>view(false),exterior:()=>external,
  blocked:()=>photo||station||external&&!!(focusId||formation||flightCamera||inWake()||shot)
})
function options(){
  document.documentElement.classList.toggle('highContrast',!!prefs.highContrast)
  document.documentElement.classList.toggle('reduceMotion',!!prefs.reduceMotion)
  if(prefs.reduceMotion){
    wakeCamera=false
    scope.resume()
    stopDirector()
  }
  if(station&&!photo&&s)renderWatch(watchView(s),$,act,director,focusId,prefs.reduceMotion)
  if(!prefs.captions)clearCaption()
  if(listening)updateListening()
  meter.reset()
  document.documentElement.style.fontSize=16*prefs.scale/100+'px'
  const audioLabel=!prefs.volume?'Volume 0 · Open settings':prefs.muted?'Unmute':'Mute'
  act('cuts').disabled=!!prefs.reduceMotion
  act('cuts').title=prefs.reduceMotion?'Automatic camera disabled by Reduce camera motion':'Toggle automatic camera'
  act('mute').title=audioLabel
  act('mute').setAttribute('aria-label',audioLabel)
  act('mute').innerHTML='<i data-lucide="'+(prefs.muted||!prefs.volume?'volume-x':'volume-2')+'"></i>'
  $('stats').hidden=!prefs.stats
  const saved=write('options',prefs)
  icons()
  return saved
}
function releaseModel(){cleanupModel?.();cleanupModel=null}
const button=(a,t)=>`<button data-act="${a}">${t}</button>`
const career=captainFlow(show,(state,journal,replay)=>{
  inset=true
  start(state,replay)
  inputs=journal
  paused=true
  stopReason=''
  refresh()
},button,home)
const menu=$('home').querySelector('nav')
const quickStart=[1987,false,0,true,'ocean199-2']
// Restarts and checkpoints must preserve the departure rules of the original voyage.
function regionalMode(b){
  const version=b.convoy?.shuttle207?207:b.patrol204?204:b.convoy?.priority?199:b.convoy?.port197?197:b.footprint172?172:b.reports166?166:b.coast165?165:164
  return 'ocean'+version+'-'+b.relief164
}
const opening=startEncounter(...quickStart)
let titleSlot,titleExpected
let tabSlot=readTab(),patrolSlot
let titlePage='mainChoices'
const titleItems=()=>[...menu.querySelectorAll('.titleChoices button')].filter(b=>!b.closest('[hidden]'))
function titleChoices(page,focus){
  const saves=[...$('saveChoices').querySelectorAll('button:not([hidden])')]
  const multiple=saves.length>1
  if(page==='saveChoices'&&!multiple)page='mainChoices'
  titlePage=page
  for(const group of menu.querySelectorAll('.titleChoices > div'))group.hidden=group.id!==page
  $('careerChoices').hidden=page!=='mainChoices'
  $('chooseSave').hidden=!multiple
  if(page==='mainChoices'&&saves.length===1){
    $('saveChoices').hidden=false
    if(saves[0]!==act('continueBattle')||titleSlot.state)saves[0].textContent='Continue patrol'
  }
  $('titleBack').hidden=page==='mainChoices'
  describeSaves()
  const first=titleItems()[0]
  if(focus===true)first.focus()
  else if(focus)focus.focus()
  restoreHint()
}
function titleBack(){
  const opener=menu.querySelector('[data-open="'+titlePage+'"]')
  if(opener)titleChoices(opener.parentElement.id,opener)
}
menu.addEventListener('click',e=>{
  const target=e.target.closest('button')
  if(target?.dataset.open)titleChoices(target.dataset.open,true)
  if(target===$('titleBack'))titleBack()
})
const olderThanTitle=()=>reviewBoard(patrolSlot?.battle)?.older
function resumeButtons(){
  const labels=resumeLabels(titleSlot,tabSlot?.replay.state)
  act('continueBattle').textContent=labels.manual
  const button=act('resumeTab')
  button.hidden=!tabSlot
  button.textContent=labels.interrupted
  if(patrolSlot)act('resume').textContent=olderThanTitle()?'Earlier patrol checkpoint':'Continue patrol'
  titleChoices(titlePage,false)
}
const boatLocation=state=>'Sable · '+regions[state.battle.relief164??2].name
function titleConditions({battle,speed,depth}){
  return (battle.guided?'Auto':'Manual')+' helm · '+battle.weather+' · '+Math.round(speed)+' kn · '+Math.round(depth)+' m'
}
// Focus can arrive before the visible preview changes. Each choice needs its
// own description, including the source when the button just says Continue.
function describeSaves(){
  const saved=titleSlot.state,tab=tabSlot?.replay.state
  for(const [id,button,state,peer,source] of [
    ['manualSummary',act('continueBattle'),saved,tab,titleSlot.recovered?'Backup':'Manual save'],
    ['tabSummary',act('resumeTab'),tab,saved,'This tab']
  ]){
    const recap=state&&resumeBrief(state,keys.pause,peer)
    const single=button.textContent==='Continue patrol'
    const text=state?[
      single&&source,recap?.lead,boatLocation(state),single&&clock(state.time)+' elapsed',
      clock(Math.max(0,state.deadline-state.time))+' left',recap?.status,
      recap?.window.replace(keys.pause+' to resume','After loading, '+keys.pause+' to resume'),
      recap?.orders||titleConditions(state),!recap&&button.dataset.hint.replace('{pause}',keys.pause)
    ].filter(Boolean).join('. ').replace(/(\d+)s\b/g,(_,n)=>n+(n==='1'?' second':' seconds'))
      .replace(/(\d+) kn\b/g,(_,n)=>n+(n==='1'?' knot':' knots'))
      .replace(/(\d+) m\b/g,(_,n)=>n+(n==='1'?' meter':' meters'))+'.':''
    if($(id).textContent!==text)$(id).textContent=text
  }
}
function describeMode(button){
  if(!button?.dataset.hint)return
  menu.querySelector('.preferred')?.classList.remove('preferred')
  button.classList.add('preferred')
  const state=button===act('ocean')?opening:button===act('continueBattle')?titleSlot.state:
    button===act('resumeTab')?tabSlot?.replay.state:null
  const source=button===act('resumeTab')?'This tab':button===act('continueBattle')?
    (titleSlot.recovered?'Backup':'Manual save'):''
  const preview=menu.querySelector('.menuBrief')
  if(source&&state)preview.removeAttribute('aria-live')
  else preview.setAttribute('aria-live','polite')
  $('menuLocation').textContent=state?(source?source+' · ':'')+boatLocation(state):button.textContent
  if(button===act('resume')&&patrolSlot)$('menuLocation').textContent='Patrol save · Sable · '+clock(patrolSlot.time)+' elapsed'
  $('menuConditions').hidden=!state
  const recap=state&&state!==opening&&resumeBrief(state,keys.pause)
  $('menuRecap').hidden=!recap
  $('menuOrders').hidden=!state||!!recap
  if(recap){
    $('menuLocation').textContent+=' · Patrol '+clock(state.time)+' elapsed · '+clock(state.deadline-state.time)+' left'
    $('menuRecap').textContent=recap.orders
    $('menuConditions').textContent=recap.status
    $('menuHint').textContent=recap.window
    return
  }
  if(state){
    const {time,deadline}=state
    $('menuOrders').textContent=state===opening?openingOrders(state):
      clock(time)+' elapsed · '+clock(Math.max(0,deadline-time))+' remaining'
    const limit=state===opening?' · Limit '+deadline/60+' min':''
    $('menuConditions').textContent=titleConditions(state)+limit
  }
  $('menuHint').textContent=button.dataset.hint.replace('{pause}',keys.pause).replace('{view}',keys.view)
}
menu.addEventListener('focusin',e=>describeMode(e.target))
// Replacing a submenu under a stationary pointer also fires pointerover.
menu.addEventListener('pointermove',e=>{
  if(!e.target.dataset.hint)return
  if(menu.contains(document.activeElement))e.target.focus({preventScroll:true})
  else describeMode(e.target)
})
function restoreHint(){
  describeMode(menu.contains(document.activeElement)&&!document.activeElement.closest('[hidden]')?document.activeElement:titleItems()[0])
}
menu.addEventListener('pointerleave',restoreHint)
menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))describeMode(titleItems()[0])})
function refreshBattleSlot({slot,expected}=battleSnapshot()){
  titleExpected=expected
  titleSlot=slot
  const resume=act('continueBattle')
  const focused=menu.contains(document.activeElement)?document.activeElement:null
  $('backupNotice').textContent=slot.recovered?'Manual save · '+rejectedJournal(expected.current):''
  resume.hidden=!slot.state&&!slot.invalid
  resume.dataset.hint=slot.state?'Opens on the paused chart. {pause} resumes play.':
    rejectedJournal(expected?.current??expected?.prior)+' Review recovery details.'
  resumeButtons()
  if(focused&&focused.closest('[hidden]'))titleItems()[0].focus()
}
window.addEventListener('storage',e=>{
  if($('home').hidden)return
  if(e.key===null||e.key===captainKey){
    const resume=$('continueCareer'),focused=resume===document.activeElement
    career.refresh()
    if(resume.hidden&&focused)titleItems()[0].focus()
    else if(resume.classList.contains('preferred'))describeMode(resume.hidden?titleItems()[0]:resume)
  }
  if(e.key===null||e.key==='abyss.single.1'||e.key==='abyss.single.1.backup')refreshBattleSlot()
})
function home(){
  seaRequest=null
  releaseModel()
  scope.reset()
  s=null;listening=false;listenFocus='mix';panel.close();$('game').hidden=true;$('home').hidden=false
  titlePage='mainChoices'
  career.refresh()
  patrolSlot=loadPatrol().state
  act('resume').hidden=!patrolSlot
  act('resume').dataset.hint=olderThanTitle()?'Review the earlier save before resuming.':'Resume on the chart with the clock running.'
  act('dock').hidden=!port
  refreshBattleSlot()
  document.title='Project Abyss'
}
displayKeys();options();home()
const visual=sceneClock(),poses=poseBuffer()
let breaches=breachHistory()
let photo=false,wasPaused=false,priorSubject=null,priorFlight=false,photoOpener
let formation=false,priorFormation=false,shipLabels=true
let closeFrame,priorCloseFrame
let fixedFrame,priorFixedFrame,resumeNotice,rejoining
let selectedId=null, inset=true,focusId=null,register=''
const updateHelm=mountHelm($('helm'),(key,value)=>{order(s,key,value);refresh()}, {
  navigation:code=>code===prefs.keys.view||code===prefs.keys.log||code==='KeyQ',
  inWatch:()=>panel.open&&!!($('watchHistory')||$('passageReview'))
})
const link=profileLink($('map'),$('profileMark'))
const updateAhead=mountAhead($('depthAhead'),$('toggleAhead'),refresh,link)
const bearing=point=>Math.atan2(point.x-s.x,point.y-s.y)*180/Math.PI
const degrees=value=>String((Math.round(value)+360)%360).padStart(3,'0')+'°'
const followLaunch=()=>!scope.active&&!flightCamera&&(autoCamera()||(station&&director))
const inWake=()=>!!(external&&!photo&&(!station||director)&&wakeCamera&&(s?.battle?.weapon?weaponTrack(s)?.visible:s?.battle?.wake?.run&&s.battle.pending-s.time>2))
function placeStation(){
  const compact=previousFold&&patrolWidth.matches&&patrolLayout(s)
  const game=$('game')
  game.classList.toggle('combat',!compact)
  game.classList.toggle('folded',compact)
  if(compact){
    map.cancelDrag()
    desk.combat()
  }else if(desk.inCombat())desk.close(false)
}
function leaveStation(){
  if(!station)return
  if(shot)render.adoptMotion()
  station=false
  shot=null
  if(desk.inCombat())desk.close(false)
  if($('game').classList.contains('combat')){
    $('game').classList.remove('combat')
    $('game').classList.toggle('folded',previousFold)
  }
}
function direct(){
  const next=station&&director&&!prefs.reduceMotion?shotAt(watchView(s)):null
  if(next&&(next.stamp!==shot?.stamp||next.title!==shot?.title)){
    if(!seeking&&rate>1){rate=1;acc=0}
    focusId=next.id
    render.preset(next.angle)
    render.cut()
  }
  if(shot&&!next)render.adoptMotion()
  shot=next
}
function canFixShip(){
  return external&&!formation&&!station&&!photo&&!inWake()&&s.battle?.convoy?.members.some(v=>v.id===focusId)
}
function stopDirector(){
  if(shot)render.adoptMotion()
  director=false
  shot=null
}
// Only a visible tracking cut owns the clock. Chart launches and manual
// camera settings must leave the player's compression alone.
function startWeaponView(){
  if(!inWake()||!s.battle.weapon)return
  cancelSeek()
  rate=1
  focusId=null
  closeFrame=undefined
  formation=false
  render?.cut()
}
function manualCamera(keepFlight=false){
  scope.close()
  const release=(flightCamera&&!keepFlight)||wakeCamera||formation||closeFrame
  if(!keepFlight)flightCamera=false
  closeFrame=undefined
  formation=false
  wakeCamera=false
  if(!station||!director){if(release)refresh();return}
  stopDirector()
  refresh()
}
// Keep one status region in the active surface. The modal backdrop blurs the HUD.
function placeCaption(){
  const sheet=panel.open&&$('damageSheet')
  if(sheet)sheet.append(crewCaption)
  else if(crewCaption.parentElement!==$('stage'))$('clearance').before(crewCaption)
}
const crewCaptions={crewAck:'Order acknowledged',crewCancel:'Order cancelled',crewStart:'Work started'}
function clearCaption(){
  clearTimeout(captionTimer)
  crewCaption.textContent=''
}
function crewSound(name,label=crewCaptions[name]){
  sound?.cue(name)
  showCrewCaption(label)
}
function showCrewCaption(label){
  if(!prefs.captions||!s?.single||!label)return
  clearTimeout(captionTimer)
  crewCaption.textContent='Crew · '+label
  captionTimer=setTimeout(()=>{
    clearCaption()
    showQuickHint()
  },3000)
}
function setWeapons(open,returnFocus=$('ownWeapons')){
  $('weaponDrawer').hidden=!open
  $('ownWeapons').setAttribute('aria-expanded',String(open))
  const focus=open?$('closeWeapons'):returnFocus
  focus.focus({preventScroll:true})
}
$('centerSable').onclick=()=>returnToSable()
$('ownWeapons').onclick=()=>$('boatCommand').hidden?desk.weapons():setWeapons($('weaponDrawer').hidden)
$('closeWeapons').onclick=()=>setWeapons(false)
function updateBoatCommand(active){
  const hub=$('boatCommand')
  // Keep the target above cancellation. On the bottom-anchored exterior
  // put confirmation above the target so a repeat cannot cancel the order.
  const back=act('preparedContact'),subject=$('weaponSubject'),cancel=act('standDown')
  if(active){
    if(subject.nextElementSibling!==cancel)subject.after(cancel)
    if(external&&back.nextElementSibling!==subject)subject.before(back)
    if(!external&&cancel.nextElementSibling!==back)cancel.after(back)
  }else if(cancel.nextElementSibling||subject.nextElementSibling!==back){
    subject.after(back)
    $('tubePanel').append(cancel)
  }
  $('ownWeapons').setAttribute('aria-controls',active?'weaponDrawer':'patrolDesk')
  if(active){
    if(hub.hidden){
      hub.hidden=false
      $('weaponDrawer').append($('tubePanel'),act('fire'))
    }
  }else if(!hub.hidden){
    hub.hidden=true
    $('ownWeapons').classList.remove('ordering','ready','loaded')
    $('ownWeapons').lastElementChild.textContent=''
    $('ownSystems').removeAttribute('aria-description')
    $('weaponDrawer').hidden=true
    $('ownWeapons').setAttribute('aria-expanded','false')
    $('battle').append($('tubePanel'),act('fire'))
  }
}
function prepareTube(kind){
  if(!s.battle.selected&&kind!=='cancel'){
    if(order(s,'chooseRound',kind))refresh()
    return
  }
  if(!order(s,'prepare',kind))return
  sound.cue(kind==='cancel'?'crewCancel':'tubePrep')
  refresh()
  $('weaponTarget').focus()
}
function processCrew(){
  if(!s.single)return
  const cue=respond(s)
  if(cue)crewSound(cue)
  return cue
}
function stand(job){
  if(!assignWatch(s,job))return
  record(inputs,s,"watch",job)
  if(job==='hold')crewSound('crewCancel','Next breach order cancelled')
  else crewSound('crewAck')
  refresh()
}
// An explicit chart frame survives trips to the exterior. The inset always
// uses the camera subject. Neither choice belongs in the simulation log.
let chartMember=null,chartOrigin,formationOrigin
function chartSubject(){
  return external?focusId:map.subject(chartMember??focusId)
}
function returnToSable(){
  if(!s?.battle||photo)return
  if(scope.following&&inWake()){
    wakeCamera=false
    if(scope.resume()){
      refresh()
      $('scopeExit').focus({preventScroll:true})
      return
    }
  }
  chartMember=chartOrigin=formationOrigin=null
  focusId=null
  manualCamera()
  if(!external)map.adjust('center')
  render?.cut()
  refresh()
}
function frameMember(key){
  // A second inspection must still return to the original chart.
  chartOrigin??={member:chartMember,camera:focusId,restore:map.bookmark()}
  chartMember=key
  map.adjust('frame',s)
}
function restoreFormation(){
  if(!formationOrigin||!external||photo||station)return
  const origin=formationOrigin
  formationOrigin=null
  focusId=origin.subject
  formation=true
  fixedFrame=origin.frame
  origin.restore()
  act('common').setAttribute('aria-pressed',origin.scale)
  // drawSea validates this frame against the current ships and viewport.
  refresh()
}
function convoyStop(){
  return paused&&stopReason&&stopReason===convoyEvent(s.battle?.convoy,s.time)
}
function incidentMember(){
  return convoyIncident(s.battle?.convoy,s.time)?.id??'G2'
}
function pilotReport(group){
  if(!group.pilotAt)return ''
  const outcome=pilotOutcome(s.battle)
  const due=clock(group.pilotAt)
  const plan=s.battle.ocean112&&s.battle.duty?'Pilot deadline · '+due:'Pilot · '+due+' (no cutoff)'
  const choice=group.splitAt?'Left group at '+clock(group.splitAt):group.waitAt<=s.time?'Stayed with Bergen at '+clock(group.waitAt):'With convoy'
  const result=group.arrivedAt&&(!outcome||s.battle.missedPilot)?' · '+(group.arrivedAt<=group.pilotAt?'On time':'Late')+' at '+clock(group.arrivedAt):''
  const impact=convoyImpact(s,outcome)
  return '\n'+plan+' · '+choice+result+(impact?'\n'+impact:'')
}
function inspectGroup(id){
  const group=s.battle.convoy
  const reports=group.members.map(member=>civilianReport(s,member.id))
  show('Convoy',`<section id="convoySheet">
    <div class="stamp">${clock(s.time)} · ${paused?'Paused':'Held at '+rate+'×'}</div>
    <p id="cameraName"></p>
    <div class="members" role="group" aria-label="Inspect a ship">
      ${reports.map(r=>`<button data-inspect="${r.id}"><b>${r.name}</b><span>${r.job}</span></button>`).join('')}
    </div>
    <div id="memberReport" aria-live="polite"><span></span><div class="motionReading" hidden></div></div>
    <div id="memberHistory"><h3>Recent activity</h3><ol tabindex="0" aria-label="Activity, newest first"></ol></div>
    <footer>${!external||groupWatch.getClientRects().length?button('readCivilian','Live report'):''}${!external&&s.battle.bluewater?button('frameCivilian','Frame both'):''}${button('close','Back')}${button('followCivilian','Follow')}</footer>
  </section>`,'')
  const sheet=$('convoySheet'),follow=act('followCivilian')
  const rows=sheet.querySelectorAll('[data-inspect]')
  $('cameraName').textContent=(formation?'Camera · Convoy formation · Return to ':'Camera · ')+subjectName(s,focusId)
  function inspect(key){
    const report=reports.find(r=>r.id===key)
    for(const row of rows)row.setAttribute('aria-pressed',String(row.dataset.inspect===key))
    const details=$('memberReport')
    const service=terminalNotice(group,key,s.time)
    const cargo=key==='G2'||key==='G3'?cargoNotice(group,s.time):''
    const notice=[service,key==='G3'?shuttleNotice(group):'',cargo].filter(Boolean).join('\n')
    const showPilot=key==='G1'||(key==='G2'?!service:!notice)
    const vessel=report.name+' · '+report.kind+(report.motion?'':' · '+report.speed)
    details.firstElementChild.textContent=[vessel,report.range,notice].filter(Boolean).join('\n')+(showPilot?pilotReport(group):'')
    showMotion(details.lastElementChild,report)
    const log=$('memberHistory').querySelector('ol')
    const entries=recentActivity(s,key)
    log.replaceChildren(...entries.map(({time,job,duration})=>{
      const row=document.createElement('li')
      const stamp=document.createElement('time'),label=document.createElement('span')
      stamp.textContent=clock(time)
      label.textContent=duration===undefined?job:job+' · '+clock(duration)
      row.append(stamp,label)
      return row
    }))
    log.scrollTop=0
    const frame=sheet.querySelector('[data-act=frameCivilian]')
    if(frame){
      frame.textContent='Fit Sable + '+report.name+' on chart'
      frame.title='Fit both ships on the chart. Keep the exterior camera.'
      frame.onclick=e=>{
        e.stopPropagation()
        if(!panel.open||!panel.contains(sheet))return
        panel.close()
        frameMember(key)
        refresh()
      }
    }
    const read=sheet.querySelector('[data-act=readCivilian]')
    if(read){
      read.textContent='Live report · '+report.name
      read.title='Keep this camera and show updates for '+report.name
      read.onclick=e=>{
        e.stopPropagation()
        if(!panel.open||!panel.contains(sheet))return
        $('readShip').value=key
        panel.close()
        refresh()
      }
    }
    follow.textContent='Follow '+report.name+' in exterior'
    follow.title='Open the exterior camera on '+report.name
    follow.onclick=e=>{
      e.stopPropagation()
      if(!panel.open||!panel.contains(sheet))return
      panel.close()
      observeMember(key)
    }
  }
  for(const row of rows)row.onclick=()=>inspect(row.dataset.inspect)
  inspect(id)
  sheet.querySelector('[data-inspect][aria-pressed=true]').focus({preventScroll:true})
}
function chartSelection(id,incident,grouped,ids){
  if(ids){
    desk.close(false)
    desk.names(s.battle.convoy?.members??[],ids)
    return
  }
  if(grouped&&convoyStop())id=incidentMember()
  if(!s.single||!s.battle.convoy?.members.some(v=>v.id===id))
    return selectTrack(id,incident)
  if(incident){
    const reason=stopReason
    cancelSeek()
    if(reason&&reason===convoyEvent(s.battle.convoy,s.time))stopReason=reason
    paused=true;rate=1;acc=0;poses.align()
    refresh()
  }
  inspectGroup(id)
}
function observeMember(id){
  if(external&&formation&&fixedFrame){
    formationOrigin={subject:focusId,frame:fixedFrame,restore:render.bookmarkOrbit(),
      scale:act('common').getAttribute('aria-pressed')}
  }
  manualCamera()
  focusId=id
  render?.cut()
  if(!external)return actions.external()
  refresh()
}
function contactCamera(id){
  if(s.battle?.convoy?.members.some(v=>v.id===id))return 'member'
  if(external&&!s.battle?.career?.war&&!(station&&director&&shot))return 'observe'
  if(!inWake())return 'keep'
  if(scope.following)return 'lens'
  return !focusId&&!formation&&!station?'home':'leave'
}
// Confirming the crew's existing order changes only the public selection.
// Chart and Contacts actions separately apply their advertised camera move.
function selectReportedTrack(id){
  if(!watchView(s).contacts.some(v=>v.id===id))return false
  record(inputs,s,'select',id)
  s.battle.selected=id
  selectedId=id
  return true
}
function selectTrack(id,incident=false){
  if(incident){cancelSeek();paused=true;rate=1;acc=0;poses.align()}
  const camera=contactCamera(id)
  if(camera==='member')return observeMember(id)
  if(s.battle?.assigned){
    if(!selectReportedTrack(id))return
    wakeCamera=false
    if(camera==='lens')scope.resume()
    if(camera==='observe'){focusId=id;render.cut()}
  }else selectedId=id===selectedId?null:id
  refresh()
}
let plotting=false,plotError=''
function plotPrompt(compact=false){
  const action=s.battle.bluewater?'Click to preview W1':'Click to set W1'
  return plotError||action+(compact?' · Esc cancels':' · Drag to pan · Esc cancels')
}
function proposeDetour(point,brake=!!(point&&s.battle.waypoint?.stop),speedChoice){
  const command=brake?[...point,'stop']:point
  const options=detourOptions(s,command)
  if(!options.length)return false
  plotting=false
  plotError=''
  let choice=options.find(o=>o.speed===speedChoice)??options[0]
  const verb=point?s.battle.waypoint?'Move W1':'Set W1':'Go direct'
  const rows=options.sort((a,b)=>a.speed-b.speed).map(o=>{
    if(brake){
      const {stoppedAt,stopDistance}=o.proposed
      const rest=stoppedAt?clock(s.time+stoppedAt):'—'
      const gap=stoppedAt?stopDistance+' m '+o.proposed.stopSide:'—'
      return `<button type="button" data-kn="${o.speed}" aria-label="${o.speed} kn, zero speed through water at ${rest}, distance from W1 ${gap}">
        <span>${o.speed} kn</span><span>${rest}</span><span>${gap}</span></button>`
    }
    const finish=o.noWindow?'No hold':o.uncertain?'Uncertain':clock(o.finish)
    const cooling=o.proposed.trip?clock(s.time+o.proposed.trip):'—'
    return `<button type="button" data-kn="${o.speed}" aria-label="${o.speed} kn, hold finish ${finish}, next cooling ${cooling}">
      <span>${o.speed} kn</span><span>${finish}</span><span>${cooling}</span></button>`
  }).join('')
  showPage('reviewCourse',`<section id="detourPreview" class="speedReview">
    <div>${s.goal.name} · Paused at ${clock(s.time)}</div>
    <dl><dt>Now · ${s.targetSpeed} kn</dt><dd>${inside(s)?'On station':entryText(s,choice.current)}</dd>
    <dt>${brake?'Brake at':point?'After W1':'Direct entry'}</dt><dd id="routeEntry"></dd></dl>
    <section id="routeSpeeds" aria-label="Compare speed orders">
    ${point?`<div id="handoff" role="group" aria-label="At W1">
      <button type="button" aria-pressed="${!brake}">Continue</button>
      <button type="button" aria-pressed="${brake}">Brake at W1</button></div>`:''}
    <header><span>Order</span><span>${brake?(s.battle.current?'0 kn at':'At rest'):'Hold ends'}</span><span>${brake?'From W1':'Cool at'}</span></header>${rows}</section>
    <p id="routeOrder" aria-live="polite"></p>
    <p id="routeAlert" class="late"></p>
    <p>${brake?'Auto helm releases at W1 or on a wide pass. Resume manually.':`${unlocked(s.battle)?'':'Hold locked until objective complete. '}Entry counts as second 1 of ${s.goal.hold}. Assumes no new incidents.`}</p>
    <footer>${button('close','Keep course')}${button('confirmDetour',verb)}</footer>
  </section>`,'')
  const review=$('detourPreview'),confirm=act('confirmDetour')
  const buttons=[...review.querySelectorAll('[data-kn]')]
  function select(option){
    choice=option
    const {proposed,speed,noWindow,eta}=choice
    const conflict=transitConflict(s,eta)
    const alerts=[]
    if(!brake&&s.battle.civilianCrossing&&s.battle.traffic.diverted){
      const lane=laneReadout(watchView(s),'alternate')
      if(lane.closed)alerts.push('Closed now · '+lane.text+'.')
    }
    if(proposed.wideBy)alerts.push((brake?'Braking starts ':'Turn passes ')+proposed.wideBy+' m from W1.')
    if(!brake&&conflict)alerts.push(conflict+' · clears at '+clock(s.battle.traffic.opens)+'.')
    if(proposed.warning)alerts.push(proposed.warning.name+' depth warning in '+clock(proposed.warning.t)+'.')
    const miss=brake?!proposed.stoppedAt:noWindow
    if(miss)alerts.push(brake?'No full stop before deadline.':'No full hold before the deadline.')
    else if(!brake&&point&&choice.finish&&(!proposed.waypointArrival||choice.finish<=s.time+proposed.waypointArrival))
      alerts.push('Hold can finish before the turn.')
    if(proposed.trip)alerts.push('Each cooldown limits speed to 8 kn for 60 s.')
    const limit=speedLimit(s)
    if(speed>limit.max)alerts.push(limit.cause+' limits speed to '+limit.max+' kn now.')
    for(const el of buttons)el.setAttribute('aria-pressed',Number(el.dataset.kn)===speed)
    $('routeEntry').textContent=brake?(proposed.waypointArrival?clock(s.time+proposed.waypointArrival):'—'):entryText(s,proposed)
    const turn=proposed.waypointArrival?'Turn in '+clock(proposed.waypointArrival):'No turn before deadline'
    const coast=brake&&proposed.stoppedAt?(proposed.stoppedAt-proposed.waypointArrival)+' s to slow · ':''
    $('routeOrder').textContent=(brake?coast:point?turn+' · ':'')+'Proposed '+speed+' kn'
    $('routeAlert').textContent=alerts.join(' ')
    confirm.textContent=(brake?'W1 brake':verb)+' · '+speed+' kn'+(miss?' anyway':'')
    confirm.parentElement.classList.toggle('miss',miss)
    review.draft={waypoint:point?{x:point[0],y:point[1],stop:brake}:null,proposed}
    refresh()
  }
  buttons.forEach((el,i)=>el.onclick=e=>{e.stopPropagation();select(options[i])})
  review.querySelectorAll('#handoff button').forEach((el,i)=>el.onclick=e=>{
    e.stopPropagation()
    if(brake===!!i)return
    proposeDetour(point,!!i,choice.speed)
    $('handoff').children[i].focus()
  })
  select(choice)
  confirm.onclick=e=>{
    e.stopPropagation()
    if(!panel.open||!panel.contains(confirm)||confirm.disabled)return
    confirm.disabled=true
    if(commitDetour(s,command,choice,order))crewSound('crewAck')
    panel.close()
    refresh()
  }
  return true
}
function reviewHeading(point){
  const draft=previewHeading(s,bearing(point))
  if(!draft)return
  const degrees=value=>String(Math.round(value)%360).padStart(3,'0')+'°'
  const next=degrees(draft.heading),b=s.battle
  const cost=b.guided?'Steering to '+next+(b.waypoint?' clears W1 and':'')+' releases Auto helm.':b.waypoint?'Steering to '+next+' clears W1.':''
  const warning=draft.proposed.warning
  const horizon=b.patrol204&&warning?.t>600?'Live chart shows the next 10 min.':''
  const trackKey=$('game').classList.contains('patrolShell')&&!external?
    '<span class="headingKey"><span>Gold proposal</span><span>Dotted current track</span></span>':''
  const notes=[cost,warning?warning.name+' in '+clock(warning.t)+'.':'',horizon].filter(Boolean)
  showPage('reviewHeading',`<section id="detourPreview">
    <div>Paused · ${clock(s.time)} · Sable</div>
    <dl><dt>Current order</dt><dd>${degrees(s.targetHeading)}</dd>
      <dt>Proposed heading</dt><dd>${next}</dd></dl>
    <p>Speed order stays at ${s.targetSpeed} kn.</p>
    ${notes.length?'<p class="late">'+notes.join(' ')+'</p>':''}
    <p>${trackKey}Enter to steer. Esc keeps the current course.</p>
    <footer>${button('close','Keep course')}${button('confirmHeading','Steer '+next)}</footer>
  </section>`,'')
  $('detourPreview').draft=draft
  refresh()
  const confirm=act('confirmHeading')
  confirm.focus({preventScroll:true})
  confirm.onclick=e=>{
    e.stopPropagation()
    if(!panel.open||!panel.contains(confirm)||confirm.disabled)return
    confirm.disabled=true
    order(s,'heading',draft.heading)
    panel.close()
    crewSound('crewAck')
    refresh()
  }
}
function steer(point){
  if(plotting){
    const x=Math.round(point.x),y=Math.round(point.y)
    if(Math.hypot(s.x-x,s.y-y)<=waypointRadius)plotError='Choose a point more than '+waypointRadius+' m away'
    else if(s.battle.bluewater){
      if(proposeDetour([x,y]))return
      plotError='Outside chart limits · Choose a closer point'
    }
    else if(!order(s,'waypoint',[x,y]))plotError='Outside chart limits · Choose a closer point'
    else{
      plotting=false
      crewSound('crewAck')
    }
  }else if(paused&&s.single)return reviewHeading(point)
  else order(s,'heading',bearing(point))
  refresh()
}
const ruler=measureTool()
let measuring=false
function endMeasure(){
  measuring=false
  ruler.cancel()
}
function measurePrompt(compact=false){
  const step=ruler.active?'Mark '+(ruler.points.length?'B':'A'):'Measure again'
  return step+(compact?' · Enter or click · Esc ends':' · Arrows pan · Enter at center or click · Esc to finish')
}
const chartMeasure={
  get active(){return measuring},
  get picking(){return measuring&&ruler.active&&ruler.points.length===1},
  label:'',
  place(point){
    if(!ruler.active)ruler.start()
    ruler.place(point)
    refresh()
  },
  display(local,cursor){
    const allowed=local&&!external&&!!s?.battle?.reports166
    if(!allowed)endMeasure()
    const button=act('measure')
    const length=$('measureLength')
    const duration=$('measureTime')
    const [start]=ruler.points
    const preview=allowed&&this.picking&&cursor&&(start.x!==cursor.x||start.y!==cursor.y)
    const points=preview?[start,cursor]:ruler.points
    const metres=preview?Math.hypot(cursor.x-start.x,cursor.y-start.y):allowed&&ruler.metres
    const reading=preview?distanceLabel(metres):ruler.label
    const pace=metres?travelTime(metres,helmMotion(s).groundSpeed):''
    this.label=pace?reading+' · '+pace.split('\n',1)[0]+(pace.startsWith('≈')?' at steady speed':''):reading
    if(duration.hidden!==!pace)duration.hidden=!pace
    if(duration.textContent!==pace)duration.textContent=pace
    if(button.hidden===!allowed&&button.getAttribute('aria-pressed')===String(measuring)&&length.textContent===reading)return allowed?points:null
    const description='Arrow keys pan the full chart. Plus and minus zoom.'
    const keys=measuring?' Enter marks the center. Shift and arrows pan in smaller steps. Escape finishes.':
      $('game').classList.contains('patrolShell')?' Enter opens chart names.':''
    $('map').setAttribute('aria-description',description+keys+(allowed&&reading?' '+reading:''))
    button.hidden=!allowed
    button.setAttribute('aria-pressed',String(measuring))
    button.textContent=measuring?'Done':'Measure'
    button.title=measuring?'End measurement mode (Esc)':'Measure between two chart points without steering'
    length.hidden=!allowed||!ruler.label
    if(length.textContent!==reading)length.textContent=reading
    act('clearMeasure').hidden=!allowed||!ruler.points.length
    return allowed?points:null
  }
}
const pairButton=act('pair')
const scene=observeScene($('game'),()=>{if(s)map.repaint()})
const map=chart($('map'),steer,chartSelection,()=>plotting,paired=>{
  if(pairButton.getAttribute('aria-pressed')!==String(paired))pairButton.setAttribute('aria-pressed',String(paired))
},$('chartReading'),$('listening'),chartMeasure,link,()=>scene.read().blocks)
let restoreChartFocus=false
function view(useSea,keepPlot=false){
  if(!useSea)scope.close()
  const active=document.activeElement
  const prior=active?.closest('#patrolDesk[data-page=Names]')?$('map'):active
  const switching=external!==useSea
  if(switching&&!desk.followsView())desk.close(false)
  if(!keepPlot)plotting=false
  if(!useSea){
    flightCamera=false
    render?.cancelOrbit()
    if(seaRequest?.opening)last=performance.now()
    seaRequest=null
    leaveStation()
  }
  if(useSea)endMeasure()
  external=useSea
  if(switching&&external)startWeaponView()
  scene.invalidate()
  map.setInset(useSea)
  const canvas=$('map')
  if(useSea)canvas.removeAttribute('tabindex')
  else canvas.tabIndex=0
  pairButton.hidden=true
  // Only an expanded legacy chart needs a sidebar. The folded patrol
  // keeps its controls in place across chart, exterior and inset changes.
  const sidebar=!external&&!$('game').classList.contains('folded')
  const host=!sidebar&&s.battle?$('stage'):$('damageMount')
  if($('battle').parentNode!==host)host.append($('battle'))
  const dock=$('hullDock')
  dock.hidden=!sidebar||!s.single
  if(!dock.hidden&&!dock.contains($('cutaway'))){
    dock.prepend(act('log'))
    act('inspectHullDamage').append($('faults'),$('cutaway'))
    dock.append($('repairEffect'),$('detailOrder'),$('repairOutlook'))
  }else if(dock.hidden&&dock.contains($('cutaway'))){
    $('history').before(act('log'))
    $('battle').querySelector('.stamp').after($('faults'),$('cutaway'),$('detailOrder'),$('repairEffect'))
  }
  $('game').classList.toggle('exterior',external)
  $('map').hidden=external&&!inset
  const wake=$('wakeRun')
  if(sidebar){
    if(wake.previousElementSibling!==act('fire'))act('fire').after(wake)
  }else if(wake.parentNode!==$('stage'))$('stage').append(wake)
  $('zoom').hidden=external
  $('plotTools').hidden=external||!s.single
  const historical=s.battle?.c.region!==undefined
  for(const key of ['coast','local','hulls','common'])act(key).hidden=!historical
  $('sea').hidden=!external
  $('viewTools').hidden=!external
  act('fold').hidden=!s.battle?.assigned
  act('fold').setAttribute('aria-expanded',!$('game').classList.contains('folded'))
  const wide=$('game').classList.contains('wide')
  act('wide').hidden=!external||!inset
  act('wide').textContent=wide?'Small chart':'Large chart'
  act('wide').setAttribute('aria-pressed',wide)
  act('inset').hidden=!external
  act('inset').textContent=inset?'Hide chart':'Show chart'
  act('chart').classList.toggle('active',!external)
  act('external').classList.toggle('active',external)
  act('chart').setAttribute('aria-pressed',String(!external))
  act('external').setAttribute('aria-pressed',String(external))
  // Borrow the Chart switch while the full canvas is hidden. If the
  // player moved to another control, leave focus on that control.
  if(switching&&useSea)restoreChartFocus=prior===canvas
  if(switching&&!panel.open&&restoreChartFocus&&(prior===canvas||prior===act('chart'))){
    const target=useSea?act('chart'):canvas
    target.focus({preventScroll:true})
  }else if(switching&&prior?.matches('button,[role=button],select,input')&&!panel.open){
    if(prior===act(external?'chart':'external')||!prior.getClientRects().length)act($('game').classList.contains('patrolShell')?(external?'chart':'external'):(external?'external':'chart')).focus({preventScroll:true})
    else if(document.activeElement!==prior)prior.focus()
  }
}
const patchSaved='Patch saved for a later breach'
const hintDetail=document.createElement('span')
hintDetail.className='hintDetail'
let seeking=false,stopReason=''
function cancelSeek(){
  if(seeking)rate=1
  seeking=false
  stopReason=''
}
const recentCourse=[]
let review=[],pilotCase=null,crewNotice
function start(state,restored=null){
  scope.reset()
  career.dismissPreview()
  quickPatrol=false
  clearCaption()
  restoreChartFocus=false
  endMeasure()
  ruler.restore(restored?.chartPoints)
  listening=false;listenFocus='mix'
  formation=false
  chartOrigin=formationOrigin=null
  closeFrame=priorCloseFrame=priorFixedFrame=undefined
  shipLabels=true
  inputs=restored?.inputs??[]
  pilotCase=pilotWatchSeed(state,inputs)
  manualJournal=restored?.raw
  filmDetails=false
  flightCamera=false
  wakeCamera=autoCamera()&&!!state.battle?.wake?.run
  replacement=null
  leaveStation()
  director=!prefs.reduceMotion
  act('common').setAttribute('aria-pressed','false')
  cancelSeek()
  recentCourse.length=0
  crewNotice=undefined
  review=restored?.review??(state.single?[reviewFrame(state)]:[])
  holdView(false)
  visual.reset();poses.align();render?.reset()
  breaches=restored?.breaches??breachHistory()
  if(!restored){
    breaches.sample(state)
    render?.sample(state)
  }
  else{
    for(const pose of restored.course){
      if(render)render.sample(pose)
      else recentCourse.push(pose)
    }
    stopReason=restored.recovered?'Recovered earlier battle save':'Battle restored'
  }
  desk.close(false)
  updateCell(patrolBrief,'Briefing')
  const shell=patrolLayout(state)&&patrolWidth.matches
  if(shell)inset=false
  $('game').classList.toggle('folded',!!state.single&&!!state.battle?.assigned&&(shell||prefs.foldedSidebar===true))
  $('game').classList.toggle('wide',!!state.single&&prefs.wideInset===true)
  setCompactHelm(!!state.single&&(shell||compactWidth.matches&&prefs.compactHelm===true))
  $('game').classList.toggle('single',!!state.single)
  const sealed=sealedHelm(state)
  const manual=manualOrders(state)
  $('game').classList.toggle('manualOrders',manual)
  $('game').classList.toggle('waypointPatrol',waypointControls(state))
  $('game').classList.toggle('regionalOrders',!!state.battle?.reports166)
  for(const name of ['course','guide','foldGuide','waypoint'])act(name).hidden=manual
  act('cuts').hidden=sealed
  $('game').classList.toggle('sealedHelm',sealed)
  $('readShip').value=''
  $('chartReading').hidden=true
  chartMember=null;focusId=null;selectedId=state.battle?.selected??null;s=state;paused=!!restored;rate=1;acc=0;meter.reset();adaptive.reset();last=performance.now()
  $('mission').textContent=s.single?regions[s.battle.relief164??2].name:missionName(s)
  document.title='Project Abyss — '+(s.battle?.career?'HMS Sable · 1984':missionName(s))
  document.querySelector('aside').scrollTo(0,0)
  $('trackBody').hidden=false
  $('home').hidden=true;$('game').hidden=false;panel.close()
  map.setInset(false);map.adjust(restored&&s.battle?.career?.war?'resume':'reset',s)
  if(s.battle?.duty&&!s.battle.secured)map.adjust('duty',s)
  view(false);sound.cue('start');refresh()
  if(restored&&s.single)act(shell?'external':'chart').focus({preventScroll:true})
  // A restored chart stays paused through the initial webfont load.
  if(restored)document.fonts.ready.then(()=>{
    if(s===state&&paused&&!panel.open)refresh()
  })
}

// Screen identity stays stable when the heading changes or is translated.
const cancelBack={label:'Cancel',focus:true},resumeBack={label:'Resume',focus:true}
const pageTitles={
  battleOrders:'Battle orders',
  theatres:'Theatres and ships',
  northLine:'North Line',
  breakwater:'Breakwater',
  soundPassage:'Sound Passage',
  reviewHeading:'Review heading',
  reviewCourse:'Review course',
  compareExits:'Compare exits',
  portWaits:'Port waits',
  campaignSeed:'Campaign seed',
  newOperation:'New operation',
  refitLoss:'Refit ends operation',
  glassTide:'Operation Glass Tide',
  records:'Standalone results',
  settings:'Settings',
}
function stylePanel(screen,paper){
  const warStation=s?.battle?.career?.war&&['battleOrders','compareExits','damageControl'].includes(screen)
  panel.classList.toggle('warStation',!!warStation)
  panel.dataset.screen=screen
  panel.classList.toggle('battleBrief',screen==='battleOrders')
  panel.classList.toggle('folioPage',screen==='theatres')
  panel.classList.toggle('war',screen==='northLine'||screen==='breakwater')
  panel.classList.toggle('dispatch-book',screen==='soundPassage')
  panel.classList.toggle('paper',!warStation&&(paper||!!s?.result))
}
function showPage(screen,html,back){
  const paper=screen!=='settings'&&screen!=='newOperation'
  show(pageTitles[screen],html,back,paper,screen)
}
function show(title,html,back='Close',paper=false,screen='message'){
  panel.onkeydown=null
  stylePanel(screen,paper)
  const patrolOrders=screen==='battleOrders'&&$('game').classList.contains('patrolShell')
  if(screen==='battleOrders'){
    const controls=patrolOrders?`<details id="patrolHelp">
      <summary>Helm and chart controls</summary>
      <p><b>Helm</b> · Select Heading or Depth and use the arrows. Enter sets the order. Escape cancels it. Select a speed bell to order it immediately.</p>
      <p><b>Chart</b> · Tab to the chart. Pan with arrows, zoom with + and − and return to Sable with Home. Press Enter to browse names with ↑ and ↓. Enter selects and Escape returns.${s.battle?.reports166?' In Measure, Enter marks the center and Shift+arrows pan in smaller steps.':''}</p>
      <p><b>Orders</b> · Select the task for Orders. Use Contacts for reports. Camera controls appear in Exterior and Chart tools on the chart. The O and H layout shortcuts have retired.</p>
    </details>`:''
    html='<div class="briefBody">'+html+controls+'</div>'
  }
  panel.innerHTML='<h2 id="panelTitle"></h2>'+html+(back?button('close',back.label??back):'')
  $('panelTitle').textContent=title
  if(patrolOrders){
    if(s.battle?.career?.war)panel.insertAdjacentHTML('beforeend',button('resumeBriefing','Resume at '+rate+'×'))
    const resume=panel.querySelector('[data-act=resumeBriefing]')
    if(resume)resume.hidden=!paused
    const help=$('patrolHelp')
    // Reveal the explanation as well as the focused summary on expansion.
    help.ontoggle=()=>{
      if(help.open&&panel.open)help.scrollIntoView({block:'nearest'})
    }
  }
  // Keep the separate withdrawal action reachable beside Back. The diversion
  // decision has its own paired choices inside the report.
  if(screen==='battleOrders'&&s?.battle?.kelda145){
    const leave=panel.querySelector('.briefBody > [data-act=askWithdraw]')
    if(leave)panel.lastElementChild.before(leave)
  }
  // Opening orders must never confirm a binding decision.
  const passage=panel.querySelector('#passageReview')
  const slots=panel.querySelector('#slotOffer')
  if(slots)slots.before(panel.lastElementChild)
  const heading=(passage||slots||patrolOrders||screen==='battleOrders'&&s?.battle?.kelda145)&&$('panelTitle')
  if(heading){
    heading.tabIndex=-1
    heading.autofocus=true
  }
  if(!panel.open){
    map.cancelDrag()
    render?.cancelOrbit()
    panel.showModal()
  }
  placeCaption()
  panel.scrollTop=0
  if(heading){
    if(passage)observeForecasts(panel)
    return heading.focus({preventScroll:true})
  }
  const neutral=back?.focus||panel.querySelector('#seaBrief')?'close':'keepOrders'
  panel.querySelector('[data-act='+neutral+']')?.focus()
  if(screen==='glassTide')panel.querySelector('#series')?.focus()
}
const distance=()=>Math.hypot(s.goal.x-s.x,s.goal.y-s.y)
function rescueOrders(){
  const r=s.rescue
  $('choice').hidden=!r||!!s.rescued
  if(!r||s.rescued)return
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const additional=range(s,r)+range(r,rendezvous)-range(s,rendezvous)
  const extra=Math.ceil(additional/(18*.514444)+r.total-r.seconds)
  act('divert').textContent=r.active?'Break off · Rendezvous':'Divert to rescue'
  $('estimate').textContent=r.active?
    (r.ready?'Wren on station · '+Math.floor(tugRange(s))+' m away':'Awaiting Wren')+' · '+r.seconds+' / 90 s transferred':
    'About +'+clock(extra)+' at 18 kn, plus turns and waiting. '+clock(s.deadline-s.time)+' remaining.'
}
// These log and convoy cells contain text only. Retain their text nodes
// so unchanged values cause no DOM writes and speed changes keep focus.
function updateCell(cell,value){
  const text=cell.firstChild
  if(!text)cell.textContent=value
  else if(text.data!==value)text.data=value
}
function rows(el,lines,limit=lines.length,times=lines===s.log?s.logTimes:null){
  const count=Math.min(lines.length,limit)
  while(el.childElementCount>count)el.lastElementChild.remove()
  for(let i=0;i<count;i++){
    const line=el.children[i]??el.appendChild(document.createElement('div'))
    // Keep archived log data intact when showing the original return order.
    const gate=s.single&&s.battle.traffic?.main
    const message=el===$('history')?helmEvent(impactLine(s.battle?.career,lines[i],times?.[i])):lines[i]
    if(s.single&&times){
      const stamp=clock(times[i])
      if(line.dataset.stamp!==stamp)line.dataset.stamp=stamp
    }else if(line.dataset.stamp)delete line.dataset.stamp
    updateCell(line,gate&&message.endsWith('. Then clear '+gate.name+'.')
      ?message.replace('. Then clear '+gate.name+'.','. Then hold '+gate.name+' for '+gate.hold+' s.')
      :message)
  }
}
const updateRecent=mountRecent($('history'),rows,time=>actions.log(time))
const groupWatch=$('groupWatch')
const tags=new Map([...$('formationLabels').querySelectorAll('[data-ship]')].map(el=>[el.dataset.ship,el]))
function placeRuler(scale){
  const el=$('seaRuler')
  el.hidden=!scale
  if(!scale)return
  el.style.transform='translate('+scale.x+'px,'+scale.y+'px) translateX(-50%)'
  el.lastElementChild.style.width=scale.pixels+'px'
  updateCell(el.firstElementChild,(scale.metres>=1000?scale.metres/1000+' km':scale.metres+' m')+' · N →')
}
function placeShip(ship,x,y,left,right,height){
  const tag=tags.get(ship.id)
  const cx=Math.max(left+44,Math.min(right-44,Math.round(x)))
  const above=y+86>height
  tag.classList.toggle('above',above)
  tag.style.setProperty('--leader',Math.round(x)-cx+'px')
  tag.style.transform='translate('+cx+'px,'+Math.round(y+(above?-24:24))+'px) translate(-50%,'+(above?'-100%':'0')+')'
}
const memberRows=groupWatch.querySelectorAll('[data-member]')
$('readShip').addEventListener('change',refresh)
$('openReading').onclick=()=>inspectGroup($('readShip').value)
$('dismissReading').onclick=()=>{
  $('readShip').value=''
  refresh()
}
function updateGroupWatch(convoy,visible){
  const reading=$('shipReading'),key=$('readShip').value
  const chart=$('chartReading')
  const report=convoy&&key&&(visible||!external)&&civilianReport(s,key)
  reading.hidden=!report||!visible
  chart.hidden=!report||external
  if(report){
    const last=recentActivity(s,key)[0]
    const impact=convoyImpact(s)
    const track=report.motion?' · Ground '+report.motion.track+' / '+report.motion.speed:''
    const stamp=report.name+' · '+clock(s.time)+' · '+(paused?'Paused':rate+'×')
    const job=report.job+(last?' since '+clock(last.time):'')
    if(!external){
      const cells=$('openReading').children
      updateCell(cells[0],'Report · '+stamp)
      updateCell(cells[1],job+track)
      updateCell(cells[2],impact.replaceAll('\n',' · '))
      cells[2].hidden=!impact
    }
    reading.children[3].hidden=!impact
    updateCell(reading.children[3],impact)
    updateCell(reading.children[0],stamp)
    updateCell(reading.children[1],report.kind+' · '+report.range)
    updateCell(reading.children[2],job+track)
  }
  if(visible)updateCell(groupWatch.querySelector('div>span'),convoy?.flow?'Over ground':'Speed')
  if(groupWatch.hidden===visible)groupWatch.hidden=!visible
  const notice=visible&&trafficNotice(convoy,s.time)
  const traffic=$('trafficNotice')
  traffic.hidden=!notice
  if(notice){
    traffic.dataset.report=notice.id
    traffic.classList.toggle('cleared',notice.end!==null)
    updateCell(traffic,notice.name+(notice.end===null?' · Yielding for '+clock(s.time-notice.start):' · Delay ended at '+clock(notice.end))+'  ›')
  }
  for(const row of memberRows){
    const active=!formation&&row.dataset.member===focusId
    row.classList.toggle('active',active)
    if(row.getAttribute('aria-pressed')!==String(active))row.setAttribute('aria-pressed',String(active))
    if(!visible)continue
    const member=convoy.members.find(v=>v.id===row.dataset.member)
    if(!member)continue
    if(formation){
      const tag=tags.get(member.id)
      updateCell(tag.firstElementChild,member.name)
      updateCell(tag.children[1],civilianSpeed(member.groundSpeed??member.speed,'Stopped'))
      updateCell(tag.lastElementChild,(Math.hypot(member.x-s.x,member.y-s.y)/1000).toFixed(2)+' km')
      const title='Follow '+member.name+' · '+tag.lastElementChild.textContent+' from Sable'
      if(tag.title!==title)tag.title=title
    }
    updateCell(row.children[0],member.name)
    updateCell(row.children[1],activity(member.job))
    updateCell(row.children[2],civilianSpeed(member.groundSpeed??member.speed))
  }
}
// The incident log keeps its original message for replay. The live badge
// and helm carry the current state even after this report ages.
function incidentText(text){
  const stamp=s?.battle?.career?.war?s.logTimes?.[s.log.indexOf(text)]:null
  return helmEvent(impactLine(s?.battle?.career,text,stamp))?.replace(/^(Sable hit\..*\.) Flooding\.$/,'$1')
}
document.addEventListener('openReports',()=>{
  if(!s?.battle?.reports166||panel.open)return
  show('Contact log','<section id="reportDesk"></section>','')
  mountReports($('reportDesk'),s)
})
document.addEventListener('surveyStation',e=>{
  if(!s?.battle?.survey164||panel.open||!order(s,'survey',e.detail))return
  // The request disables all station choices. Keep keyboard focus in Contacts.
  const stations=$('surveyStations')
  if($('deskBody').contains(stations)&&stations.contains(document.activeElement))$('deskClose').focus()
  refresh()
})
function canObserve(id){
  return !id||!s?.battle?.survey164||watchView(s).contacts.some(v=>v.id===id)||s.battle.convoy?.members.some(v=>v.id===id)
}
function cameraCue(label){
  const watch=$('watch')
  if(label)watch.dataset.camera=label
  else delete watch.dataset.camera
  watch.classList.remove('orbiting')
}
function holdView(on){
  const button=act('holdView')
  if((button.getAttribute('aria-pressed')==='true')===on)return
  render.holdView(on)
  cameraCue(on?'Held':null)
  button.setAttribute('aria-pressed',String(on))
  button.textContent=on?'Release view':'Hold view'
  button.title=on?'Turn with Sable again (Shift+G)':'Follow Sable without turning the view. Drag to change direction (Shift+G)'
}
let quickPatrol=false
const tips=quickHints(read('quickHints'),value=>write('quickHints',value))
const volunteer=document.createElement('button')
// A key aimed at a disappearing offer must not activate the next control.
const surveyStatus=document.createElement('strong')
surveyStatus.id='surveyStatus'
surveyStatus.tabIndex=0
surveyStatus.setAttribute('role','status')
surveyStatus.onkeydown=e=>{
  if(e.key==='Enter'||e.code==='Space')e.preventDefault()
}
const patrolBrief=$('game').querySelector('[data-act=brief]')
const desk=mountDesk($('game'),$,act,()=>{
  surveyStatus.remove()
  if(quickPatrol){
    tips.complete('orders')
    showQuickHint()
  }
},()=>{
  // A narrow viewport can move the same watch back to the legacy sidebar.
  if(!station||$('game').classList.contains('combat'))return
  leaveStation()
  refresh()
},()=>{
  listening=false
  listenFocus='mix'
  listenButton.setAttribute('aria-expanded','false')
  $('listening').hidden=true
})
function showQuickHint(){
  const box=$('quickHint'),dismiss=$('dismissTips')
  if(!quickPatrol&&box.hidden)return
  const free=quickPatrol&&!listening&&$('game').classList.contains('patrolShell')&&!$('hintText').textContent&&!crewCaption.textContent&&
    act('compareCrews').hidden&&act('incidentReport').hidden&&$('inspectConvoy').hidden
  const tip=free?tips.prompt({paused,external,task:$('patrolTaskNow').firstElementChild.textContent},keys):''
  if(!tip&&document.activeElement===dismiss)act('pause').focus({preventScroll:true})
  if(box.hidden!==!tip)box.hidden=dismiss.hidden=!tip
  updateCell($('quickTip'),tip)
}
$('dismissTips').onclick=()=>{
  tips.dismiss()
  showQuickHint()
}
function patrolShell(active,objective,inlineDamage,commandLine,projection){
  const game=$('game')
  if(active!==game.classList.contains('patrolShell')){
    if(active)$('top').querySelector('.timer').append(act('menu'))
    else $('top').prepend(act('menu'))
  }
  game.classList.toggle('patrolShell',active)
  if(!active){
    // Photo temporarily covers the station. Preserve its controls and scroll.
    if(!photo)desk.close(false)
    return
  }
  $('clock').textContent=clock(s.time)
  $('clock').setAttribute('aria-label','Elapsed '+clock(s.time))
  act('rate').title='Time controls ('+keys.rate+' cycles rate)'
  const values=patrolTask(s,objective,commandLine,projection)
  updateCell($('patrolTaskNow').firstElementChild,values.task)
  updateCell($('patrolTaskNow').lastElementChild,values.deadline)
  const details=$('orderDetails')
  const orders=s.battle.career?.war?
    `Commander ${career.commander} · HMS Sable\n${warInventory(s.battle,false,remainingPatrolTargets(s))}\n${patrolRemaining(s)}\n${values.orders}`:values.orders
  updateCell(details,orders)
  const offered=canTakeSupplies(s)?'takeSupplies':canTakeMail(s)?'takeMail':canVolunteer(s)?'volunteerSurvey':null
  if(offered&&volunteer.dataset.act!==offered){
    volunteer.dataset.act=offered
    volunteer.textContent=offered==='takeSupplies'?'Take pier supplies':offered==='takeMail'?'Take island mail':'Volunteer for weather survey'
  }
  const lostOffer=!offered&&document.activeElement===volunteer
  if(lostOffer)volunteer.replaceWith(surveyStatus)
  if(surveyStatus.isConnected){
    if(!details.closest('#patrolDesk')||offered&&document.activeElement!==surveyStatus)surveyStatus.remove()
    else if(pickupBlocker(s))updateCell(surveyStatus,'Too far to collect · Patrol continues')
    else updateCell(surveyStatus,volunteer.dataset.act==='takeSupplies'?
      (offered?'Supplies available · Tab to collect':s.battle.career?.freePier?
        (optionalSupplies(s)?'Outside 400 m · Return within range before the pier closes':'Pier closed · Free patrol continues'):
        s.battle.career?.survey?'Pickup unavailable · Survey credited':
        optionalSupplies(s)?'Outside transfer circle · Recorder aboard':'Pier closed · Recorder aboard'):
      volunteer.dataset.act==='takeMail'?
      (offered?'Mail available · Tab to collect':optionalMail(s)?'Outside 400 m · Return within range before mail closes':'Mail closed · Free patrol continues'):
      offered?'Survey available · Tab to volunteer':
      surveyWindowOpen(s)?'Survey out of reach · Free patrol continues':'Survey closed · Free patrol continues')
    if(lostOffer)surveyStatus.focus()
  }
  if(offered&&!volunteer.isConnected)details.append(volunteer)
  if(!offered&&volunteer.isConnected)volunteer.remove()
  updateCell($('nextChange'),values.next)
  const hint=$('hintText')
  hint.toggleAttribute('data-danger',values.floodDanger)
  hint.toggleAttribute('data-clock-prompt',!values.floodWarning&&
    (seeking||paused&&stopReason&&stopReason!=='Battle restored'&&!plotting&&!measuring))
  // Keep the current water state above transient instructions. The clock
  // already carries the pause state and rate.
  if(values.floodWarning){
    // Coast hides routine hints. Keep the alert visible there too.
    $('hint').classList.add('alarm')
    let detail=''
    if(paused&&stopReason&&stopReason!=='Battle restored'&&!plotting)
      detail=hint.textContent.replace(/^PAUSED · /,'')
    else if(seeking&&!paused)detail='Next event · N to stop'
    else if(plotting)detail=plotPrompt(true)
    else if(measuring)detail=measurePrompt(true)
    else if(inlineDamage)detail=inlineDamage
    if(detail){
      updateCell(hintDetail,detail)
      hint.replaceChildren(values.floodWarning,hintDetail)
      return
    }
  }
  if(!plotting&&!measuring&&!seeking&&!inlineDamage&&(!paused||!stopReason||stopReason==='Battle restored')){
    const lane=$(s.battle.traffic.diverted?'alternateLane':'mainLane')
    const route=lane.matches('.holdReset,.closed,.inbound')||lane.firstElementChild.id==='holdClock'||s.battle.plan?.seconds
      ?[lane.firstElementChild.textContent,lane.lastElementChild.textContent].join(' · '):''
    const warning=waypointControls(s)&&!$('plotNotice').hidden?$('plotNotice').textContent:''
    hint.textContent=values.exception||route||warning
  }
}
function canHoldView(){
  return external&&!flightCamera&&patrolLayout(s)&&!station&&!photo&&!s.result&&!focusId&&!formation&&!shot&&!inWake()
}
function cameraControls(){
  const available=canHoldView()
  const show=available&&$('game').classList.contains('patrolShell')
  for(const key of ['resetView','pinCamera','holdView'])act(key).hidden=!show
  if(!available&&!photo){
    // A chart visit keeps compass hold. A new patrol starts with a fresh camera.
    if(external||station||s.result)holdView(false)
    render?.releasePin()
  }
}
// The sheet can hold time while the patrol is set to resume on close.
function briefReturn(){
  const desk=$('patrolDesk')
  const back=!desk.hidden&&desk.dataset.page==='Orders'?'Back to Orders':'Close briefing'
  return back+' · '+clockReturn(paused,rate,seeking)
}
function damageReturn(){
  if(paused)return 'Back to helm · Paused'
  if(seeking)return 'Resume to next event'
  return rate===1?'Resume at helm':'Resume at helm · '+rate+'×'
}
let chartTool,chartPaused,weaponPlot,lastPlot=0
function refresh(){
  scope.update(s,keys)
  // A held chart press must never turn into a different command on release.
  const tool=measuring?'measure':plotting?'waypoint':'heading'
  if(tool!==chartTool||paused!==chartPaused){
    map.cancelDrag()
    chartTool=tool
    chartPaused=paused
  }
  if(s?.battle?.survey164)selectedId=s.battle.selected
  if(flightCamera&&(!canViewFlight(s)||station||focusId||formation||inWake())){flightCamera=false;render?.cut()}
  if(!canObserve(focusId)){focusId=null;render?.cut()}
  if(formation&&(station||photo||inWake()||!s.battle?.convoy?.members.some(v=>v.id===focusId)))formation=false
  retireFollowNotice(s,external&&!station&&!photo&&!formation&&!inWake()?focusId:null)
  // drawSea revalidates both fixed views against the current viewport on return.
  if(!formation)fixedFrame=undefined
  if(!formation||!external){
    rejoining=undefined
    clearTimeout(resumeNotice)
    resumeNotice=undefined
  }
  if(!external||station||inWake()||(!photo&&!s.battle?.convoy?.members.some(v=>v.id===focusId)))formationOrigin=null
  act('backFrame').hidden=!formationOrigin||!$('game').classList.contains('folded')
  if(closeFrame&&(closeFrame.id!==focusId||(external&&!canFixShip())))closeFrame=undefined
  act('common').hidden=formation||!!closeFrame||s.battle?.c.region===undefined
  act('lockFrame').hidden=!external||(!formation&&!canFixShip())
  act('lockFrame').setAttribute('aria-pressed',String(!!(fixedFrame||closeFrame)))
  act('lockFrame').textContent=formation?(fixedFrame?'Resume tracking':'Fix camera'):(closeFrame?'Resume orbit [G]':'Fix over ship [G]')
  $('formationLabels').hidden=!formation||!external||!shipLabels
  act('shipLabels').hidden=!formation||!external
  act('shipLabels').textContent=shipLabels?'Hide labels':'Show labels'
  act('formation').setAttribute('aria-pressed',String(formation))
  if(formationOrigin)act('formation').setAttribute('aria-keyshortcuts','R')
  else act('formation').removeAttribute('aria-keyshortcuts')
  act('formation').textContent=formationOrigin?'Back to fixed view [R]':formation?'View '+subjectName(s,focusId):'View formation'
  $('weather').textContent=s.single?s.battle.weather:s.battle?.weather?(s.battle.weather==='Gale'?'Gale · outer return':s.battle.weather==='Calm'?'Calm · near return':'Settled seas'):s.storm>.7?'Heavy seas':'Moderate seas'
  act('combat').hidden=!s.single||!!s.battle?.duty||!!s.battle?.career
  act('combat').setAttribute('aria-pressed',station)
  const job=s.battle?.watchJob
  act('combat').textContent=job&&job!=='hold'?'Combat · '+job:'Combat [C]'
  if(station&&!photo){
    direct()
    renderWatch(watchView(s),$,act,director,focusId,prefs.reduceMotion)
  }
  updateListening()
  act('watchHistory').hidden=!s.single||!(external||$('game').classList.contains('folded'))
  act('damage').hidden=!s.single
  const support=s.single&&supportReadout(s,review)
  act('supportDeck').hidden=$('mainStatus').hidden=!support
  if(support){
    const patch=s.battle.patch?.remaining
    const task=s.repairing?'Repair '+s.repairing+'s'+(s.battle.repairResume?' → 16 kn':''):patch?'Patch '+patch+'s':s.battle.pumping?'Pump · '+(['Drive','Helm','Trim'][s.battle.pumpFocus]??'Auto'):'Ready'
    $('mainStatus').textContent='Main · '+task
    $('supportTitle').textContent=support.title
    $('supportStatus').textContent=support.detail
    act('supportDeck').dataset.tone=support.tone
  }
  act('damage').classList.toggle('leaking',!!s.single&&condition(s.battle.own).flooding)
  const timer=$('clock')
  timer.textContent=s.battle?.career?clock(s.time):clock(s.time)+' / '+clock(s.deadline)
  timer.classList.toggle('campaignElapsed',!!s.battle?.career)
  timer.classList.toggle('patrolClock',!!s.battle?.patrol204)
  if(s.battle?.patrol204&&!s.battle.career){
    timer.title='Elapsed game time / Patrol limit'
    timer.setAttribute('aria-label','Elapsed '+clock(s.time)+', patrol limit '+clock(s.deadline))
  }else{
    timer.removeAttribute('title')
    timer.removeAttribute('aria-label')
  }
  if(panel.open&&s.single&&panel.dataset.screen==='battleOrders'){
    updateCell(panel.querySelector('[data-act=close]'),briefReturn())
    const resume=panel.querySelector('[data-act=resumeBriefing]')
    if(resume){
      resume.hidden=!paused
      updateCell(resume,'Resume at '+rate+'×')
    }
  }
  const damage=panel.open&&$('damageSheet')
  if(damage&&!damage.backToRoutes)updateCell(panel.querySelector('[data-act=close]'),damageReturn())
  const heldForReview=panel.open&&!!$('passageReview')
  const clockPaused=paused||heldForReview
  const icon=clockPaused?'play':'pause'
  if(act('pause').dataset.icon!==icon){
    act('pause').innerHTML='<i data-lucide="'+icon+'"></i>';act('pause').dataset.icon=icon;icons()
  }
  act('nextEvent').hidden=!s.battle?.assigned
  act('nextEvent').textContent=seeking?'Stop run':'Next event'
  act('nextEvent').classList.toggle('active',seeking)
  act('rate').textContent=rate+'×'
  for(const key of document.querySelectorAll('[data-rate]')){
    const active=+key.dataset.rate===rate
    key.classList.toggle('active',active)
    if(key.getAttribute('aria-pressed')!==String(active))key.setAttribute('aria-pressed',String(active))
  }
  act('pause').classList.toggle('active',clockPaused)
  const diverting=s.rescue?.active
  $('phase').textContent=diverting?'rescue':s.phase
  rescueOrders()
  const commandLine=commandWatch(s)
  const projection=commandLine?.projection??liveForecast(s)
  const {warning}=projection
  const notice=depthNotice(s,warning,clock)
  $('clearance').hidden=!notice
  $('clearance').textContent=notice
  const inlineDamage=notice?'':s.damage
  const remaining=distance()-s.goal.radius
  const eta=s.speed>0?Math.ceil(Math.max(0,remaining)/(s.speed*.514444)):null
  const arrival=eta==null?'—':clock(eta)
  $('schedule').hidden=!s.operation
  if(s.operation){
    const {text,urgent}=schedule(s,eta)
    $('schedule').textContent=text
    $('schedule').classList.toggle('late',urgent)
  }
  let instruction=s.objective
  if(s.phase==='survey'&&remaining>0)instruction='Proceed to Runa’s last reported position. Stay inside the circle for 35 seconds.'
  if(s.phase==='recover'&&distance()>1100)instruction='Set course for the recorder. Maintain transit speed until 1.1 km out.'
  if(diverting){
    if(remaining>0)instruction=Math.abs((s.heading-s.targetHeading+540)%360-180)>35?
      'Keep speed low through the turn, then set course again and accelerate.':
      'Approach submerged. Stop inside the circle before surfacing.'
    else if(!s.rescue.ready)instruction='Stop and stay submerged until Wren arrives.'
    else if(tugRange(s)<tugClearance)instruction='Too close to Wren. Keep submerged and move at least 150 m away.'
    else if(s.speed>4||s.targetSpeed>4)instruction='Stop here. Wren is ready for transfer.'
    else if(s.depth>0)instruction='Order depth 0 m. Keep at least 150 m from Wren.'
    else instruction='Hold at the surface for 90 s. Stay at or below 4 kn.'
  }
  if(s.rescued)instruction='Six aboard. Return to rendezvous. Keep 15–25 m across Black Ridge.'
  if(s.operation)instruction=gateOrders(s,remaining)
  // A wartime tracking cut changes the camera, not Sable's command layout.
  const compact=patrolWidth.matches&&patrolLayout(s)&&$('game').classList.contains('folded')
  const film=inWake()&&!station&&!(compact&&s.battle.career?.war)
  const shell=compact&&!film&&!photo&&!s.result
  let objective=instruction
  if(!shell)$('objective').textContent=instruction
  $('helmOrder').hidden=!s.single||!!s.battle.reports166
  $('eta').textContent=remaining>0?'ETA '+arrival:'On station'
  $('rangeGoal').textContent=s.single&&s.battle.bluewater?s.goal.name+' · ':''
  const exitRange=manualOrders(s)
  $('range').textContent=exitRange?exitDistance(remaining):(distance()/1000).toFixed(2)+' km'
  $('range').title=exitRange?'Straight-line distance to the edge of the exit':'Distance to centre'
  $('eta').title=exitRange?'Forecast with current orders. Entry time uses the battle clock.':''
  const stationStop=diverting&&remaining<=0&&s.targetSpeed>0
  act('course').textContent=buoyApproach()?'Set 10 kn · 20 m':stationStop?'Order stop':'Steer '+degrees(bearing(s.goal))+'  ·  '+s.goal.name
  $('progress').value=s.progress
  $('progress').hidden=s.phase==='escape'&&!diverting||s.progress===0&&remaining>0
  $('count').textContent=s.operation?s.operation.leg+' / 2 marked':s.phase==='escape'?'Recorder aboard':'Rival claim '+Math.floor(s.pressure)+'%'
  act('course').classList.remove('nextLeg')
  act('course').disabled=false
  $('watch').hidden=!s.battle||!external
  $('battle').hidden=!s.battle
  if(s.battle){
    const b=s.battle, list=modules(b.own)
    const water=waterReadout(b.own,s.repairing,b.pumping)
    if(shell&&b.career?.war){
      const systems=$('ownSystems'),status=systemsStatus(s,water)
      const description=status?'Sable · '+status:null
      if(systems.getAttribute('aria-description')!==description){
        if(description)systems.setAttribute('aria-description',description)
        else systems.removeAttribute('aria-description')
      }
    }
    const dryDamage=water.summary==='All clear'&&s.hull<100
    const soundLabel=b.career?.war?'Hull sound':'All clear'
    const boatStatus=water.summary==='All clear'?(dryDamage?hullState(s):soundLabel):water.summary
    if(external){
      const watching=$('watch')
      const member=b.convoy?.members.find(v=>v.id===focusId)
      const ownWatch=!focusId&&s.single?leakWatch(s,water,breaches.closed):null
      const watchState=member?activity(member.job,true)+' · '+(member.kind==='liner'?'Cargo liner':'Tug'):focusId&&b.assigned?contactStatus(s,s.contacts.find(v=>v.id===focusId)):focusId?(b.sunk?'Sinking':condition(b.foe).flooding?'Flooding':b.foe.water?'Draining':'Under way'):ownWatch??boatStatus
      const range=member?' · '+(Math.hypot(member.x-s.x,member.y-s.y)/1000).toFixed(2)+' km from Sable':''
      watching.firstElementChild.textContent=focusId?(b.career?.war?'Observing · ':'Observing AI · ')+subjectName(s,focusId)+range:'Your boat · Sable'
      const unit=vesselFor(b.c,focusId??'Sable')
      watching.lastElementChild.textContent=watchState+(focusId&&unit&&unit.kind!=='site'?' · Length '+unit.length+' m':'')
      if(!focusId&&watchState===soundLabel&&s.single)watching.lastElementChild.textContent=''
      if(flightCamera){
        watching.firstElementChild.textContent='Observing · Helicopter'
        watching.lastElementChild.textContent=''
      }
      if(closeFrame)watching.lastElementChild.textContent="Camera fixed · North →"
      if(formation){
        const {pair,span,direction}=formationGuide(b.convoy.members,s,fixedFrame)
        watching.firstElementChild.textContent=(b.career?.war?'Observing · ':'Observing AI · ')+'Convoy formation · '+pair+' '+(span/1000).toFixed(2)+' km'
        const mode=fixedFrame?'Camera fixed':resumeNotice?'Tracking resumed · edge':shipLabels?'Ranges to Sable':'Labels off'
        watching.lastElementChild.textContent='North → · Sable '+direction+' · '+mode
      }
      watching.classList.toggle('urgent',(!focusId&&water.urgent)||watchState.startsWith('Flooding')||['Sinking','Damaged','Critical','Lost','Confirmed sunk','Offline'].includes(watchState))
    }
    if(!shell)$('objective').textContent=b.ended?'Secure the gold sector before time runs out.':
      'Contest '+s.goal.name+' and keep Sable afloat. Hold the sector when '+b.rival+' goes down.'
    updateCell($('report'),incidentText(b.report)??'')
    const line=$('race')
    line.hidden=!b.race||b.sunk
    if(!line.hidden){
      const rival=b.race, mark=b.plan.stops[rival.leg]
      const left=raceHold(rival,mark)-rival.seconds
      const final=rival.leg===b.plan.stops.length-1
      const track=s.contacts[0]
      const km=Math.hypot(track.x-mark.x,track.y-mark.y)/1000
      line.firstElementChild.textContent=b.rival
      line.lastElementChild.textContent=rival.seconds?
        (final?'Finishes in ':mark.name+' · ')+clock(left):km.toFixed(1)+' km to '+mark.name
      line.classList.toggle('closing',final&&rival.seconds>0)
    }
    $('wet').textContent=water.label
    if(s.single){
      $('hullState').textContent=water.label
      $('hullDock').classList.toggle('leaking',water.urgent)
    }
    $('battle').classList.toggle('clearSea',!!b.bluewater&&list[3].status==='Dry')
    $('battle').classList.toggle('leaking',water.urgent)
    const ownStatus=commandLine&&!water.urgent&&s.repairing?
      'Repair '+s.repairing+'s · '+(b.repairResume?'16 kn queued':'Stay stopped'):boatStatus
    $('faults').classList.toggle('sound',ownStatus===soundLabel)
    const docked=s.single&&b.reports166&&!external
    const nextRepair=repairPlan(b.own,b.priority)
    // Expiry can hide both decisions during a live tick. Capture focus
    // before the browser drops it, without interrupting another station.
    const choice=$('crewCall').contains(document.activeElement)?document.activeElement:null
    // A newer incident owns this line, even if it arrived in the same frame.
    if(crewNotice&&(!shell||crewNotice.incident!==b.lastOwn))crewNotice=undefined
    const receipt=s.single&&shell&&(crewNotice?.text||recentPatchNotice(s,review))
    const prompt=s.single?updateCrew(s,projection,$,act,receipt,shell&&clockPaused):null
    if(flightCamera)act('viewFlight').hidden=true
    if(exitShortcut()!=='Compare exits')act('huntExits').hidden=true
    if(choice&&(choice.hidden||choice.disabled||$('crewCall').hidden)){
      // A committed defensive order removes its button. Return Space to
      // the clock. Expiry and repair decisions keep their usual fallback.
      const committed=choice===act('evade')&&b.incoming?.evaded===s.time||
        choice===act('breakOff')&&(b.response?.withdrawn===s.time||b.flight?.withdrawn===s.time)
      const fallback=!shell||committed?act('pause'):$('patrolDesk').hidden?$('ownSystems'):$('deskClose')
      fallback.focus()
    }
    const repeated=prompt&&prompt.key===nextRepair?.key&&prompt.benefit===nextRepair.effect
    // Keep the outcome when priority matters or a repair can only stabilize.
    const damagedCount=list.slice(0,3).filter(x=>x.bad).length
    const singleFix=docked&&s.repairing&&nextRepair&&b.own[nextRepair.key]===1&&damagedCount===1
    $('repairEffect').hidden=!!singleFix||!!repeated||!!b.patch?.remaining||!nextRepair||(!s.repairs&&!s.repairing)
    if(nextRepair)$('repairEffect').textContent=nextRepair.name+' · '+nextRepair.effect
    const outlook=$('repairOutlook')
    const estimate=s.single&&!external&&!$('game').classList.contains('folded')&&repairOutlook(s)
    outlook.hidden=!estimate
    if(estimate){
      const [pump,repair]=outlook.children
      pump.lastElementChild.textContent=estimate.pump
      repair.lastElementChild.textContent=estimate.repair
      pump.classList.toggle('danger',estimate.pumpLost)
      repair.classList.toggle('danger',estimate.repairLost||estimate.late)
    }
    const priority=$('priority')
    $('detailOrder').hidden=!!b.patch?.remaining||(!s.repairs&&!s.repairing)||damagedCount<2
    priority.disabled=!!s.repairing
    for(let i=0;i<3;i++)priority.options[i+1].disabled=!list[i].bad
    priority.value=String(b.priority??-1)
    const key=JSON.stringify(list)+b.own.water
    if(register!==key){$('cutaway').innerHTML=diagram(list,waterLevel(b.own));register=key}
    $('count').textContent=b.rival+' · '+(b.sunk?'Sunk':condition(b.foe).flooding?'Flooding':b.race?.seconds?'On station':'Under way')
    $('progress').hidden=true
    act('course').textContent=inside(s)?'Battle orders':'Steer for '+s.goal.name
    act('fire').hidden=!!b.duty
    act('fire').disabled=!!b.pending||!b.ammo||!!b.ended
    act('fire').textContent=b.ended?b.rival+' lost · '+b.ammo+' left':b.pending?'Torpedo in water':b.ammo?'Fire torpedo · '+b.ammo+' left':'No torpedoes left'
    // A chase can retain a ship to return to without currently showing it.
    const chasing=inWake()
    const cameraId=chasing?null:focusId
    act('foeCam').disabled=false
    act('foeCam').textContent=b.rival
    act('foeCam').classList.toggle('active',!!cameraId)
    act('ownCam').classList.toggle('active',!focusId&&!flightCamera&&!chasing)
    const watched=b.convoy?.members.find(v=>v.id===chartSubject())
    const observing=!!watched
    pairButton.hidden=!watched||!b.bluewater
    if(watched){
      const title=chartOrigin?'Restore chart before framing '+watched.name+' (R)':'Keep Sable and '+watched.name+' in view. Press again for the patrol chart.'
      if(chartOrigin)pairButton.setAttribute('aria-keyshortcuts','R')
      else pairButton.removeAttribute('aria-keyshortcuts')
      if(pairButton.title!==title){
        pairButton.title=title
        pairButton.textContent=chartOrigin?'Back to chart [R] · '+watched.name:'Frame Sable + '+watched.name
      }
    }
    const hullTitle='Follow '+(watched?.name??'Sable')+' at close range'
    if(act('hulls').title!==hullTitle)act('hulls').title=hullTitle
    act('convoy').hidden=!b.convoy
    act('convoy').classList.toggle('active',observing&&!chasing)
    updateGroupWatch(b.convoy,!!observing&&external)
    const effect=docked?chartFaults(b.own,s.hull):ownStatus
    $('faults').textContent=(external&&(observing||b.reports166)?'Sable · ':'')+effect
    $('relay').hidden=s.goal.level===undefined
    if(!$('relay').hidden)relayDepth()
    $('liveLeg').hidden=!b.plan||!external
    if(b.plan&&(!shell||waypointControls(s)))routeOrders(b,projection)
    $('traffic').hidden=!b.traffic
    $('unitList').hidden=!b.assigned
    if(b.assigned){
      objective=renderUnits(s,cameraId,$,act,!shell,shell?contactCamera:null)
      desk.filterNames()
      if(s.single&&!shell){
        const order=$('helmOrder')
        order.firstElementChild.textContent=helmMode(s)
        order.lastElementChild.textContent=b.repairResume?'16 kn queued':s.targetSpeed+' kn set'
      }
      if(!shell){
        const strip=$('dispatch')
        strip.firstElementChild.textContent=b.expiredAt?'Free patrol':b.withdrawnAt!=null?'Withdrawal':b.secured?'Return':s.single?(b.guided?'Auto helm':'Manual helm'):'Day '+b.c.turn+' / 5'
        const warning=counterstrikeTask(s)
        strip.classList.toggle('counterstrike',!!warning)
        strip.children[1].textContent=warning?warning.task+' · '+warning.deadline:objective
        strip.lastElementChild.textContent='Sable · '+ownStatus
        strip.classList.toggle('urgent',list.some(m=>m.bad))
      }
    }
    for(const button of $('cameras').children){
      if(button.classList.contains('active')){
        if(!button.hasAttribute('aria-current'))button.setAttribute('aria-current','true')
      }else button.removeAttribute('aria-current')
    }
  }
  const registerPanel=act('roster').parentElement
  registerPanel.hidden=!!s.battle?.assigned
  if(!registerPanel.hidden)updateContacts()
  const recorded=updateRecent(s)
  $('hintText').textContent=(paused?'PAUSED · '+keys.pause+' to resume'+(inlineDamage?' · ':''):'')+(inlineDamage||
    (paused?'':external?'Drag to orbit   ·   Scroll to zoom':'Click to steer   ·   Drag to pan   ·   Scroll to zoom'))
  if(s.single&&paused&&!external&&!inlineDamage)$('hintText').textContent='Paused · Click to preview heading · '+keys.pause+' to resume'
  if(external&&paused&&!inlineDamage)$('hintText').textContent=s.battle?'PAUSED · '+keys.pause+' to resume':'PAUSED · '+instruction+'  ['+keys.view+'] Chart'
  if(seeking)$('hintText').textContent=rate+'× · Running to next event · N to stop'
  if(paused&&stopReason){
    $('hintText').textContent=stopReason==='Drive heat'
      ?'AUTO-PAUSED · '+rate+'× · '+heatMessage(s,projection.trip)
      :'PAUSED · '+incidentText(stopReason).replace('{pause}',keys.pause)
    const restored=stopReason==='Battle restored'||stopReason==='Recovered earlier battle save'
    if(restored&&s.battle?.observation){
      $('hintText').textContent+=' · Report in '+(s.battle.observation.until-s.time)+'s · '+keys.pause+' to resume'
    }
    if(restored&&s.single&&s.battle.convoy?.members.some(v=>v.id===focusId)){
      $('hintText').textContent+=external?' · Orders to Sable':' · '+keys.view+' to watch '+subjectName(s,focusId)
    }
  }
  if(measuring&&!inlineDamage&&!seeking&&(!paused||!stopReason||stopReason==='Battle restored')){
    $('hintText').textContent=(paused&&!shell?'Paused · ':'')+measurePrompt()
  }
  // Compact and exterior views have no sidebar history. Keep their incident strip.
  const inSidebar=s.single&&!external&&!$('game').classList.contains('folded')&&innerHeight>=700
  $('report').hidden=(inSidebar&&recorded)||!!(s.battle?.report==='Patrol started.')||!!(s.single&&!external&&paused&&stopReason&&!plotting&&
    $('report').textContent===incidentText(stopReason))
  const incident=!plotting&&convoyStop()
  act('incidentReport').hidden=!incident||external
  if(incident)$('inspectConvoy').textContent='Follow '+s.battle.convoy.members.find(v=>v.id===incidentMember()).name
  $('inspectConvoy').hidden=!incident||external&&focusId===incidentMember()
  act('compareCrews').hidden=!(paused&&!plotting&&!panel.open&&s.single&&
    s.battle.lastOwn===s.time&&!s.repairing&&!s.battle.patch?.remaining&&
    (support?.tone==='available'||support?.tone==='busy')&&condition(s.battle.own).flooding)
  $('hint').classList.toggle('alarm',!!inlineDamage||paused&&!!stopReason)
  if(s.single){
    const via=!!s.battle.waypoint
    act('waypoint').textContent=plotting?'Cancel · Esc':via?'Move W1':'Add waypoint'
    act('waypoint').setAttribute('aria-pressed',String(plotting))
    act('direct').hidden=manualOrders(s)||!via||plotting
    const t=s.battle.traffic
    const closure=transitConflict(s,projection.arrival)
    const warnings=[]
    if(projection.wideBy)warnings.push((s.battle.waypoint?.stop?'Brake starts ':'Turn passes ')+projection.wideBy+' m from W1')
    if(closure)warnings.push(closure+' · clears '+clock(t.opens))
    $('plotNotice').hidden=plotting||(!via&&!s.battle.bluewater)||!warnings.length
    act('convoyReport').hidden=!s.battle.convoy||plotting||incident||!$('plotNotice').hidden
    $('plotNotice').textContent=warnings.join(' / ')
    if(plotting)$('hintText').textContent=plotPrompt()
    updateWatchLine(watchView(s),$,act,autoCamera(),projection,commandLine,recentHoldLoss(s,review))
    if(s.battle.kelda145)updateCell(patrolBrief,battleBriefLabel(s))
    const routeButton=act('changeLane')
    const preview=needsPassageReview(s)&&!isPilot(s.battle.duty)
    routeButton.textContent=preview?(plotting||s.repairing?'Compare exits':'Compare exits [Q]'):'Switch exit'
    routeButton.title=preview?s.repairing?'Comparison unavailable during repair':'Pause to compare traffic and arrival times':'Switch return route and start helm assistance'
    routeButton.disabled=!!s.repairing
    const shortcut=exitShortcut()
    if(shortcut)routeButton.setAttribute('aria-keyshortcuts','Q')
    else routeButton.removeAttribute('aria-keyshortcuts')
    if(s.repairing&&exitOffer(s)){
      routeButton.disabled=false
      routeButton.textContent=shortcut?'Port waits [Q]':'Port waits'
      routeButton.title='Review fixed waits during repair'

    }
    if(isPilot(s.battle.duty)){
      for(const id of ['changeLane','switchLane']){
        const el=act(id)
        el.textContent=bookingDue(s)&&s.time===120?'Review pilot':s.battle.duty.permit?'Pilot booked':s.time===60?'Choose pilot':'Booking 01:00'
        el.disabled=!bookingDue(s)
        el.title=bookingDue(s)?'Review the port schedule':
          s.battle.duty.mode==='exchange'&&s.battle.secured&&s.time<120?'Review East at 02:00':s.battle.duty.permit?'Exit locked for this patrol':'Choose an exit at 01:00'
      }
    }
    if(!paused&&!seeking&&!s.damage&&s.followNotice&&rate===1&&s.time<s.followNotice.until)
      $('hintText').textContent='1× · '+s.followNotice.text
  }
  if(!film)filmDetails=false
  const priorFocus=document.activeElement
  $('game').classList.toggle('film',film&&!filmDetails)
  if(film&&paused&&!$('hint').classList.contains('alarm'))$('hintText').textContent='Paused · '+keys.pause+' to resume'
  const fold=act('fold')
  fold.textContent=film?'Details':'Sidebar'
  fold.title=film?'Toggle event details (O)':'Toggle sidebar (O)'
  fold.setAttribute('aria-expanded',String(film?filmDetails:!$('game').classList.contains('folded')))
  if(film&&!filmDetails&&priorFocus?.matches('button,select,input')&&!priorFocus.getClientRects().length)
    fold.focus({preventScroll:true})
  // Home can change the HUD before the next paused render.
  if(!inWake())$('chaseHull').hidden=true
  updateWake(s,$,act,paused,inWake(),scope.returnZoom,!external&&seaRequest?.track&&wakeCamera&&!seaRequest.returnBoat)
  updateBoatCommand(shell&&!!s.battle?.career?.war)
  const launchView=!external?'chart':flightCamera?'flight':
    !photo&&(!station||director)&&followLaunch()?'follow':'keep'
  updateLaunch(s,$,act,paused,inWake(),scope.active,keys.scope,launchView)
  if(shell&&$('boatCommand').hidden){
    const note=$('weaponDuty')
    note.hidden=!act('fire').hidden
    if(!note.hidden)updateCell(note,s.battle.duty?'Weapons unavailable on this assignment.':'Select a target in Contacts.')
  }
  // Report expiry can retire a button while the crew is still on watch.
  if(shell&&(priorFocus===act('submitSighting')||priorFocus===act('updateContact'))&&(priorFocus.hidden||priorFocus.disabled))
    $('deskClose').focus({preventScroll:true})
  if(shell&&$('weaponDrawer').contains(priorFocus)&&(priorFocus.hidden||priorFocus.disabled))
    $('weaponTarget').focus()
  const canAdvance=paused&&!seeking&&!s.result&&!!s.battle?.assigned
  updateOwnership(!!s.battle,external,!!s.battle&&(!!chartSubject()||flightCamera||inWake()||formation),inWake(),s,inSidebar,canAdvance)
  desk.cameraTitle()
  // When a camera action retires, keep keyboard focus on camera controls.
  if(shell&&(priorFocus===act('trackWeapon')||priorFocus.dataset?.act==='returnSable'||priorFocus===$('centerSable'))&&
    !priorFocus.getClientRects().length)
    $(scope.active?'scopeExit':external?'cameraToggle':'ownSystems').focus({preventScroll:true})
  updateHelm(s,projection)
  updateAhead(s,photo)
  patrolShell(shell,objective,inlineDamage,commandLine,projection)
  showQuickHint()
  cameraControls()
  weaponPlot=null
  if(!$('map').hidden&&(!film||filmDetails)){
    const draft=panel.open&&($('detourPreview')||$('passageReview'))?.draft
    if(draft&&!(external&&draft.goal)){
      // The folded helm's review panel covers the normal chart hint.
      const span=draft.statement?'Until statement':'Next 6 min'
      const legend=draft.guidedTrack
        ? 'Gold manual · Dashed '+draft.goal.name.replace(' exit','')+' Auto · Dotted current'
        : draft.sameCourse?'Course unchanged':'Gold proposed · Dotted current'
      $('hintText').textContent=panel.querySelector('.headingKey')?'':draft.goal?span+' · '+legend:'PREVIEW · Gold proposal · Dotted current track'
      $('plotNotice').hidden=true
    }
    const chartProjection=draft?.statement&&!external?draft.current:commandLine?.station?{...projection,check:commandLine.fix}:projection
    const args=[watchView(s),selectedId,chartProjection,chartSubject(),external&&draft?.goal?null:draft,!external&&(!!chartMember||chartSubject()!==focusId)]
    if(weaponTrack(s)?.visible&&!draft)weaponPlot=args
    map.draw(...args,acc)
  }else link.frame(null)
}
function relayDepth(){
  const g=s.goal,ok=inBand(g,s.depth),locked=!!s.battle.own.trim
  const ordered=inBand(g,s.targetDepth)
  $('band').textContent='Hold '+s.battle.plan.seconds+'/'+g.hold+' s'
  $('bandStatus').textContent=ok?'In range':locked?'Trim locked':s.depth<g.level?'Too shallow':'Too deep'
  $('relay').classList.toggle('outside',!ok)
  const scale=Math.max(120,s.depth+10)
  $('sounding').style.setProperty('--zone',(g.level-5)*100/scale+'%')
  $('sounding').style.setProperty('--span',1000/scale+'%')
  $('sounding').style.setProperty('--boat',s.depth*100/scale+'%')
  const button=act('level')
  button.hidden=ordered||locked
  button.textContent='Set depth · '+g.level+' m'
}
function routeOrders(b,projection){
  const p=b.plan, g=s.goal
  const onStation=inside(s)
  const stopped=!s.targetSpeed&&!s.repairing
  const title=p.type+(p.stops.length>1?' · '+(p.leg+1)+'/'+p.stops.length:'')
  const offDepth=!inBand(g,s.depth)
  const next=p.leg>0&&!b.guided&&!onStation
  const note=s.repairing?'Engines locked for repairs.':!onStation&&stopped?'Engines stopped.':p.leg===0&&p.stops.length>1?'Then '+p.stops[1].name+'.':''
  let detail
  if(g.level!==undefined){
    $('phase').textContent=p.leg+' of '+p.stops.length+' clear'
    let cue=note
    if(offDepth&&b.own.trim){
      const fix=s.repairing?'Crew working.':!s.repairs?'No kits left.':'Repair Trim first.'
      cue='Locked at '+Math.round(s.depth)+' m. '+fix
    }else if(offDepth&&onStation)cue='Timer waits for depth.'
    detail='Hold '+g.name+' at '+band(g)+' for '+g.hold+' s. '+cue
  }else{
    $('phase').textContent=title
    const task=g.hold===1?'Cross '+g.name+'.':onStation?
      'Stay inside '+g.name+' for '+(g.hold-p.seconds)+' s.':
      'Stay inside '+(p.type==='hold'?'the gold circle':g.name)+' for '+g.hold+' s.'
    detail=(next?'West clear. ':'')+task+' '+note
  }
  $('objective').textContent=detail
  $('liveLeg').querySelector('p').textContent=detail
  $('eta').textContent=arrivalStatus(s,projection,onStation,offDepth)
  if(b.waypoint?.stop&&projection.stoppedAt&&!onStation){
    $('rangeGoal').textContent=''
    $('range').title='Forecast stopping position relative to W1'
    $('range').textContent=projection.stopDistance+' m '+projection.stopSide+' of W1'
  }
  $('progress').hidden=g.level!==undefined
  if(manualOrders(s))return
  const text=s.repairing?'Repairing · '+s.repairing+' s':
    onStation?stopped?(offDepth?'Holding position':'On station'):'Order stop':
    stopped&&!b.secured&&(b.duty?.mode==='berth'||b.duty?.permit==='outer')&&s.time>=60?
      (b.guided?'Resume':'Auto')+' 16 kn · Watch at risk':
    b.guided&&b.waypoint?(stopped?'Resume to W1 · 16 kn':'Manual helm · Clear W1'):
    b.guided&&!stopped?'Switch to manual helm':(s.single&&!unlocked(b)?'Head early to ':'Run to ')+g.name+' · '+(b.drive?.cooldown?'Cooling':Math.max(s.targetSpeed,16)+' kn')
  for(const button of [act('course'),act('guide'),act('foldGuide')]){
    button.classList.toggle('nextLeg',next)
    button.textContent=text
    button.disabled=!!s.repairing||onStation&&stopped
    button.dataset.leg=p.leg
    button.title=''
  }
}
function guideOrder(){
  if(manualOrders(s))return
  if(inside(s))order(s,'speed',0)
  else if(s.battle.guided&&!s.targetSpeed)order(s,'speed',16)
  else order(s,'guide')
  refresh()
}
function buoyApproach(){
  return s.operation&&s.operation.leg<2&&distance()<=1100&&
    (s.targetSpeed<8||s.targetSpeed>12||s.targetDepth<15||s.targetDepth>25)
}
function updateContacts(){
  const tracks=$('tracks')
  const selected=s.contacts.find(v=>v.id===selectedId)
  if(!selected)selectedId=null
  const current=[...tracks.children]
  if(current.map(b=>b.dataset.id).join()!==s.contacts.map(v=>v.id).join()){
    tracks.replaceChildren(...s.contacts.map(v=>{
      const row=document.createElement('button')
      row.className='columns'
      row.dataset.id=v.id
      row.onclick=()=>selectTrack(v.id)
      row.innerHTML='<span></span>'.repeat(4)
      return row
    }))
  }
  for(let i=0;i<s.contacts.length;i++){
    const v=s.contacts[i],row=tracks.children[i]
    const fields=[v.id,v.name.split(' · ').at(-1),(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(1),Math.round(v.confidence*100)+'%']
    fields.forEach((value,j)=>row.children[j].textContent=value)
    row.classList.toggle('selected',v.id===selectedId)
    row.title='Inspect '+v.name
  }
  $('detail').hidden=!selected
  if(selected)$('detail').textContent=selected.name+' / Bearing '+degrees(bearing(selected))
}
function records(){
  const history=read('history')
  showPage('records','<label>Last ten standalone operations</label><div id="entries"></div>')
  if(!Array.isArray(history)||!history.length){
    $('entries').textContent='No standalone results yet. Finish a standalone operation to see its report here.'
    return
  }
  for(const entry of history){
    if(!entry||!Number.isFinite(entry.time))continue
    const row=document.createElement('p')
    const name=entry.assignment?'Breakwater · '+roster[entry.sector]?.name:sectors[entry.sector]|| (entry.passage?'Sound Passage':'Glass Tide')
    const report=Number.isInteger(entry.sector)?(entry.win?'Victory':'Defeat'):entry.passage?(entry.win?'Ferry escorted':'Passage lost'):(entry.win?'Delivered':'Failed')
    row.textContent=name+' · '+clock(entry.time)+' · '+report+' · '+(entry.condition||hullState(entry))+(entry.people?' · Six '+(entry.win?'returned':'aboard'):'')
    if(Number.isInteger(entry.seed)){
      const note=document.createElement('small')
      note.textContent='Series '+entry.seed+(entry.passage?(entry.yard?' · Refit':' · Immediate sailing'):'')
      row.append(note)
      if(typeof entry.outcome==='string'){
        const outcome=document.createElement('small')
        outcome.textContent=entry.outcome
        row.append(outcome)
      }
    }
    $('entries').append(row)
  }
}
// Replaying a leg preserves the operation seed and the cost of the departure choice.
function replay(){
  if(s.single){
    const offshore=s.battle.c.transit??(s.battle.survey164?regionalMode(s.battle):s.battle.convoy?.flow?'ocean160':s.battle.strain?'ocean159':s.battle.current?'ocean158':s.battle.cargo?.revisions?'kelda155':s.battle.cargo?.ferry?'kelda151':s.battle.cargo?'kelda147':s.battle.kelda145?'kelda145':s.battle.ocean112?'ocean112':s.battle.ocean111?'ocean111':s.battle.ocean110?'ocean110':s.battle.civilianCrossing?(s.battle.convoy.front!==undefined?'crossing':s.battle.variableConvoy?'crossing80':'crossing75'):s.battle.legacyOcean?'ocean41':s.battle.bluewater?'ocean':!!s.battle.offshore),planned=offshore||inputs[0]?.[1]==='plan'
    const code=planned?inputs[0][2]:0
    return actions.single(s.battle.c.seed,!!(code%2),Math.floor(code/2),planned,s.battle.ocean112?offshore:s.battle.duty?.mode||offshore,planned?inputs[0][3]:undefined)
  }
  start(s.battle?sortie(s.battle.c,s.battle.index):s.operation?nextPatrol({...s.operation.prior,result:'win'},s.operation.refit):create(s.seed))
}
function takePilotWatch(seed){
  const lesson=pilotDrill(seed)
  if(!lesson)return show('Watch unavailable','<p>The pilot transfer could not be reconstructed.</p>')
  inset=true
  start(lesson.state,lesson)
  $('readShip').value='G1'
  stopReason='Pilot moved to West · Compare exits [Q]'
  refresh()
}
function departureButtons(){
  return button('shuffleBattle',s.battle.patrol204?'New long patrol':'Standard battle')+button('newKelda','Broken convoy')+button('nextWatch','Sealed watch')
}
// Reroll the assignment while keeping the original departure orders, even
// when the boat changed passages or reassigned crew during the last patrol.
function newDeparture(sealed,mode=sealed?'ocean112':(s.battle.patrol204?'ocean207-':'ocean199-')+(s.battle.relief164??2)){
  const [,,code,helm]=inputs[0]
  const seed=drawDeparture(sealed,s.battle.c.seed)
  actions.single(seed,!!(code%2),Math.floor(code/2),true,mode,helm)
}
panel.addEventListener('change',event=>{
  if(!event.target.matches('.soundPort input[name=service]'))return
  const confirm=$('confirmService')
  confirm.dataset.act=event.target.value
  confirm.textContent=event.target.value==='yard'?'Refit and sail':'Sail now'
})
function dock(){
  pending=s?.operation?{...s.operation.prior,result:'win'}:port
  if(!pending)return home()
  const body=dockOrders(nextPatrol(pending,'rush'),nextPatrol(pending,'yard'))
  showPage('soundPassage',body+(s?.result?button('home','Title screen'):''),s?.result?'':'Close')
  focusBoard()
}
function timeSheet(b){
  if(!b.times)return ''
  const stamp=t=>t==null?'—':clock(t)
  return `<table class="timeSheet"><caption>Station times · relief at ${clock(s.deadline)}</caption>
    <thead><tr><th>Station</th><th>Sable</th><th>${b.rival}</th></tr></thead>
    <tbody>${b.plan.stops.map((g,i)=>`<tr><td>${g.name}</td><td>${stamp(b.times.own[i])}</td><td>${stamp(b.times.other[i])}</td></tr>`).join('')}</tbody>
    </table>`
}
function departure(state=s,journal=inputs){
  const planned=state.battle.offshore||journal[0]?.[1]==='plan'
  const code=planned?journal[0][2]:0
  const prefix=!planned&&state.battle.c.seed!==1987?'Classic timing · ':''
  const helm=planned&&journal[0][3]
  if(state.battle.reports166)return (state.battle.patrol204?'Long patrol · ':'Open ocean · ')+(code%2?'West exit':'East exit')+' · '+watches[Math.floor(code/2)].name+(helm?' · '+helm+' helm':'')
  if(state.battle.duty)return (state.battle.ocean112?'Open ocean · ':'')+state.battle.rival+' · '+(code%2?'West exit':'East exit')+' · '+watches[Math.floor(code/2)].name
  return prefix+(state.battle.kelda145?'Broken convoy · Kelda · ':state.battle.ocean110?'Open ocean · ':state.battle.civilianCrossing?(state.battle.variableConvoy?'Convoy crossing · ':'Convoy crossing (classic) · '):state.battle.bluewater?'Open ocean · ':'')+(code%2?'West exit':'East exit')+' · '+watches[Math.floor(code/2)].name+(helm?' · '+helm+' helm':'')
}
function summary(){
  if(s.battle?.career)return career.result(s,inputs)
  const won=s.result==='win'
  if(s.single){
    const b=s.battle
    const next=pilotCase?button('retryPilot','Retry 10:43')+button('otherPilot','Other watch'):
      b.ocean112?departureButtons():button('shuffleBattle','New conditions')
    const choices=button('replay','Restart from 00:00')+next+button('home','Title screen')
    const watch=pilotCase&&pilotWatches.find(w=>w.seed===pilotCase).name
    const hint=watch?'The other watch begins with the same pilot message and a different heading.':
      b.cargo?.revisions?(b.cargo.watchAt!=null?'Review '+clock(b.cargo.watchAt)+' to retry before accepting Arrival watch.':'Retry before 06:00 to reconsider the assignment. Arrival watch opens at 03:00.'):
      b.reports166?'New battle keeps your original exit, helm and crew settings.':
      b.ocean112?'Keep starting exit, helm and repair detail. Battle starts live. Watch starts paused. Orders at 01:00 set your 03:00 position.':''
    const route=b.reports166?(b.patrol204?'Long patrol · ':'Open ocean · ')+s.goal.name:departure()
    show(singleTitle(s),reviewMarkup(s,review,route,choices,hint,watch),'',true,'singleResult')
    $('reason').textContent=outcomeLine(s,review)
    focusBoard()
    setupReview(panel,review,frame=>{
      const restored=retryAt(s,inputs,frame)
      if(!restored){
        $('retryNote').textContent='Could not reconstruct this moment. Select another time or retry from the start.'
        return
      }
      start(restored.state,restored)
      // Reuse the civilian pair view when retrying a closed crossing.
      if(frame.alternate&&frame.trafficClosed&&frame.outerTraffic){
        chartMember=s.battle.convoy.members.find(v=>v.name===frame.outerTraffic)?.id
        if(chartMember)map.adjust('frame',s)
      }
      stopReason='Retry from '+clock(frame.time)+' · {pause} to resume'
      refresh()
    })
    return
  }
  const history=read('history')
  const entry={assignment:s.battle?.assigned,condition:hullState(s),sector:s.battle?.index,time:s.time,win:won,people:s.rescued,hull:s.hull,seed:s.battle?.c.seed??s.seed,passage:!!s.operation,yard:s.operation?.refit==='yard'}
  if(s.battle)entry.outcome=s.reason
  write('history',[entry,...(Array.isArray(history)?history:[])].slice(0,10))
  if(s.battle){
    const b=s.battle
    if(b.assigned)theatre=nextDay(b.c,s)
    else front=advance(b.c,b.index,{win:won,hull:s.hull,ammo:b.ammo,repairs:s.repairs,systems:b.own})
    const after=b.assigned?theatre:front
    const saved=b.assigned?recordBoard():line.save(front)
    const label=saved===null?'Reload board':after.result?'Campaign result':b.assigned?'Campaign chart':'Next deployment'
    const next=button(b.assigned?'theatre':'returnLine',label)
    const restart=saved!==null&&after.result?(b.assigned?button('resetTheatre','New operation…'):button('newWar','New campaign…')):''
    const warning=saved===null?'The campaign changed in another tab. This result was not saved.':
      saved?'':'Progress is temporary. Storage unavailable.'
    show(won?'Patrol successful':'Patrol failed',
      campaignResult(s,after,saved)+
      '<p id="resultWarning" role="status">'+warning+'</p>'+
      '<div class="resultActions">'+next+restart+button('home','Title screen')+'</div>'+
      '<details><summary>Review · Patrol record</summary>'+timeSheet(b)+
      '<p>At patrol end</p><div id="patrolNotes"></div>'+
      '<p>Observations and orders · Newest first</p><div id="passageLog"></div></details>',
      '',true,'campaignResult')
    $('reason').textContent=s.reason
    rows($('patrolNotes'),patrolNotes(s,after,saved))
    rows($('passageLog'),s.log.filter(line=>line!==s.reason))
    focusBoard()
    return
  }
  const slot=won?null:patrolSnapshot()
  const restore=previousPassage(s,slot?.state)
  let next='',warning=''
  if(!s.operation&&won){
    port=s
    if(!write(dockKey,s))warning='Port orders are available only until this page closes.'
    next=button('debriefDock','Next orders · Sound Passage')
  }
  if(s.operation&&!won)next=button('dock','Reconsider departure')
  const replayAction=button('replay','Replay from 00:00')
  const resumeAction=restore?button('resumePassage',(slot.recovered?'Backup':'Previous save')+' · '+clock(slot.state.time)+' · Paused'):''
  // A final-tick checkpoint is useful for inspection but may repeat defeat immediately.
  next+=restore&&s.time-slot.state.time===1?replayAction+resumeAction:resumeAction+replayAction
  show(won?(s.operation?'Operation complete':'Patrol complete'):'Patrol failed',
    passageResult(s,hullState(s))+
    '<p id="resultWarning" role="status">'+warning+'</p>'+
    '<div class="resultActions">'+next+button('home','Title screen')+'</div>'+
    '<details><summary>Review · Recent watch reports</summary><p>Observations and orders · Newest first</p><div id="passageLog"></div></details>',
    '',true,'passageResult')
  $('reason').textContent=s.reason
  rows($('passageLog'),s.log.filter(line=>line!==s.reason))
  focusBoard()
  if(restore)panel.querySelector('[data-act=resumePassage]').onclick=e=>{
    e.stopPropagation()
    if(!unchangedPatrol(slot)){
      $('resultWarning').textContent='Save changed or unavailable. Return to the title screen to check the latest save.'
      e.currentTarget.disabled=true
      panel.querySelector('[data-act=home]').focus()
      return
    }
    start(slot.state)
    paused=true
    stopReason='Previous save · {pause} to resume'
    refresh()
    act('pause').focus({preventScroll:true})
  }
}
panel.addEventListener('close',()=>{
  if(panel.open)return
  placeCaption()
  releaseModel()
  const review=$('detourPreview')||$('passageReview')
  if(review?.draft||$('passageReview')){
    delete review.draft
    if(s)refresh()
  }
})
function periods(restore){
  if(s)home()
  else releaseModel()
  showPage('theatres',registerSheet(period,slot,board(period),regions.map((_,i)=>!!board(i).voyage)),'')
  if(typeof restore==='string')panel.querySelector(restore)?.focus()
}
async function inspectHull(){
  const host=$('plateView')
  if(!host)return
  if(cleanupModel)return periods('[data-act=inspectHull]')
  try{
    const {drydock}=await import('./viewer.js')
    if(!host.isConnected||cleanupModel)return
    host.classList.add('drydock')
    host.replaceChildren()
    cleanupModel=drydock(host,fleets[period][slot],regions[period].year)
    act('inspectHull').textContent='Return to profile'
  }catch(err){console.error(err);host.textContent='3D inspection requires WebGL2.'}
}
function boardConflict(slot){
  const name=slot===line?'North Line':'Breakwater'
  show(name+' save changed','<p>Another tab changed this campaign. Reload the saved board to review the latest turn. Your action was not applied.</p>'+
    button('reloadBoard','Reload board')+button('home','Title screen'),'')
  const reload=panel.querySelector('[data-act=reloadBoard]')
  reload.onclick=e=>{
    e.stopPropagation()
    if(slot===line)campaign()
    else showTheatre()
  }
  reload.focus()
}
function staleBoard(slot){
  if(!slot.changed())return false
  boardConflict(slot)
  return true
}
function updateTheatre(next){
  const slot=fleetSlot(theatre.region)
  if(slot.save(next)===null)return boardConflict(slot)
  showTheatre()
}
function updateLine(next){
  if(line.save(next)===null)return boardConflict(line)
  campaign()
}
function showTheatre(){
  if(s)home()
  else releaseModel()
  const {turn,saved}=fleetSlot(theatre.region).open()
  theatre=turn
  if(theatre.voyage){
    showPage('breakwater','','')
    return openVoyage(theatre,panel,recordBoard,job=>{
      if(staleBoard(fleetSlot(theatre.region)))return
      sound??=createSound()
      start(sortie(theatre,job))
    },()=>{
      const {voyage,...remaining}=theatre
      updateTheatre(remaining)
    },home,()=>{
      sound??=createSound()
      if(!prefs.muted&&prefs.volume)sound.cue('dispatch')
    },()=>boardConflict(fleetSlot(theatre.region)))
  }
  showPage('breakwater',theatreSheet(theatre,saved),'')
  focusBoard()
}
function campaign(){
  if(s)home()
  const {turn,saved,recovered}=line.open()
  front=turn
  showPage('northLine',command(front,saved,recovered),'')
  focusBoard()
}
panel.addEventListener('change',event=>{
  if(!event.target.matches('.routes input'))return
  const selected=panel.querySelector('[data-pick][aria-pressed=true]')
  $('departure').innerHTML=regionalDeparture(theatre,+selected.dataset.pick,$('sailRoute').checked)
})
function selectAssignment(button,sail=$('sailRoute')?.checked){
  for(const marker of panel.querySelectorAll('[data-pick]')){
    marker.tabIndex=marker===button?0:-1
    marker.setAttribute('aria-pressed',String(marker===button))
  }
  const i=+button.dataset.pick
  $('lineBrief').innerHTML=panel.dataset.screen==='northLine'?lineBrief(front,i):
    theatre.region===undefined?operationBrief(theatre,i):regionBrief(theatre,i,sail)
  panel.querySelectorAll('.met tbody tr').forEach((row,j)=>row.classList.toggle('chosen',j===i))
  button.focus()
}
function focusBoard(){
  const heading=$('panelTitle')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
}
// Cancel restores the board the player was reading without touching storage.
// A subsequent edit must still match the stored turn.
function boardPrompt(screen,opener,keep,html){
  const board=panel.dataset.screen
  const nodes=[...panel.children]
  const scroll=panel.scrollTop
  showPage(screen,html,'')
  const cancel=panel.querySelector('[data-act='+keep+']')
  cancel.dataset.keepBoard=''
  cancel.onclick=e=>{
    e.stopPropagation()
    stylePanel(board,true)
    panel.replaceChildren(...nodes)
    panel.scrollTop=scroll
    panel.querySelector('[data-act='+opener+']').focus()
  }
  cancel.focus()
}
function setPhoto(on,keep=false){
  if(on===photo||!external)return
  if(on&&scope.active)scope.close()
  if(on)photoOpener=document.activeElement
  if(on&&shot)render.adoptMotion()
  if(!on&&station&&director)shot=null
  if(keep)manualCamera(true)
  render.photo(on,keep)
  if(keep)holdView(false)
  photo=on
  if(on){
    priorFlight=flightCamera
    priorSubject=focusId
    priorFormation=formation
    priorCloseFrame=closeFrame
    priorFixedFrame=fixedFrame
    wasPaused=paused
    paused=true
  }else{
    if(!keep){
      flightCamera=priorFlight
      focusId=priorSubject
      formation=priorFormation
      closeFrame=priorCloseFrame
      fixedFrame=priorFixedFrame
    }
    priorCloseFrame=priorFixedFrame=undefined
    paused=wasPaused
  }
  $('game').classList.toggle('photo',on)
  $('photoTools').hidden=!on
  $('viewTools').hidden=on
  act('switchBoat').hidden=!s.battle
  $('subject').textContent=flightCamera?'Helicopter':subjectName(s,focusId)
  $('orbit').value='free'
  act('capture').textContent='Save PNG'
  refresh()
  if(on)act('leavePhoto').focus({preventScroll:true})
  else{
    // A resize can retire the source station while Photo is open.
    const fallback=$('game').classList.contains('patrolShell')?$('ownSystems'):act('photo')
    const target=photoOpener!==document.body&&photoOpener?.getClientRects().length&&!photoOpener.disabled
      ?photoOpener:fallback
    photoOpener=null
    target.focus({preventScroll:true})
    // The station may now be shorter than when the player entered Photo.
    if($('patrolDesk').contains(target))target.scrollIntoView({block:'nearest'})
  }
}
$('priority').onchange=e=>{order(s,'priority',Number(e.target.value));refresh()}
function photoAngle(){
  render.preset($('orbit').value,!flightCamera&&!focusId&&s.battle?.bluewater&&s.depth>=30)
}
$('orbit').onchange=photoAngle
function drawSea(wall,force=false){
  const {sidebar,chart,free,height}=scene.read().sea
  if(scope.active)render.scope.stabilize=!!prefs.reduceMotion
  render.formation=formation?placeShip:null
  render.seaRuler=placeRuler
  render.nativeWater=prefs.quality==='high'
  render.motionWidth=prefs.quality==='adaptive'&&!photo?adaptive.width:Infinity
  const {pose,poseFraction}=poses.read(s,acc)
  if(fixedFrame&&!fitsFormation(fixedFrame,pose.battle.convoy.members,free,height)){
    rejoining={frame:fixedFrame,wall}
    fixedFrame=undefined
    resumeNotice=setTimeout(()=>{
      resumeNotice=undefined
      if(s&&formation)refresh()
    },3500)
    refresh()
  }
  if(closeFrame){
    const ship=pose.battle.convoy.members.find(v=>v.id===closeFrame.id)
    if(!ship||!fitsFormation(closeFrame,[ship],free,height)){
      closeFrame=undefined
      render.cut()
      refresh()
    }
  }
  render.closeFrame=closeFrame
  render.flightCamera=flightCamera
  render.followBoat=external&&!flightCamera&&!photo&&!shot&&!formation&&!closeFrame&&!inWake()
  render.bridgeInset=0
  render.fixedFrame=fixedFrame
  if(rejoining){
    render.fixedFrame=resumeFormation(rejoining.frame,pose.battle.convoy.members,free,height,wall-rejoining.wall)
    if(!render.fixedFrame)rejoining=undefined
  }
  render(watchView(pose),visual.time,prefs.quality==='economy'&&!photo,focusId,sidebar,wall,force,paused,chart,breaches,acc,cinematicMotion(photo?null:shot?.title,shotElapsed(s,shot,acc)),inWake(),poseFraction)
  scope.reading(pose.heading)
  const tag=$('chaseHull'),hull=render.chaseHull
  tag.hidden=!hull||!inWake()||!patrolLayout(s)
  if(!tag.hidden){
    const name=chaseCaption(s)
    if(tag.textContent!==name)tag.textContent=name
    tag.style.transform='translate('+Math.round(hull.x)+'px,'+Math.round(hull.y)+'px) translate(-50%,-100%)'
  }
  const mark=$('incomingMark'),point=render.incomingMark
  mark.hidden=!point||station||photo||!patrolLayout(s)
  if(!mark.hidden){
    mark.classList.toggle('left',point.left)
    mark.classList.toggle('missed',point.missed)
    const label=point.missed?'Missed Sable':'Incoming'
    if(mark.firstElementChild.textContent!==label)mark.firstElementChild.textContent=label
    mark.style.transform='translate('+Math.round(point.x)+'px,'+Math.round(point.y)+'px)'
  }
  showAngle($('lookDirection'),station||photo||formation||closeFrame?null:render.viewAngle)
}
function capture(){
  const name=$('subject').textContent+'-'+s.time+'s.png'
  // Read on the drawing frame, before WebGL discards the buffer.
  drawSea(performance.now()/1000,true)
  $('sea').toBlob(blob=>{
    if(!blob){act('capture').textContent='Retry PNG';return}
    const url=URL.createObjectURL(blob)
    const a=document.createElement('a')
    a.href=url;a.download='Abyss-'+name;a.click()
    setTimeout(()=>URL.revokeObjectURL(url),15000)
  },'image/png')
}
function watchOffer(state){
  const b=state.battle,c=b.cargo
  if(!c?.revisions||c.watchAt!=null||!canWithdraw(state)||!['Inbound','Waiting','Resumed'].includes(c.state))return ''
  const t=b.traffic,hasPilot=t.main.hold!==t.alternate.hold
  if(state.time<watchStart)return '<p>Arrival watch opens at 03:00. '+(hasPilot?'Accept before 04:00 to reserve a pilot. ':'')+'Orders close at 06:00.</p>'
  if(state.time>=watchEnd)return ''
  const issue=watchIssue(state),book=!bookingIssue(state)
  const offer=book?'Accept watch + pilot':'Accept watch'
  const holdChange=(now,after)=>now===after?after+' s fixed':now+' → '+after+' s'
  const pilot=book?`<div class="crewForecast"><span>East hold <b>${holdChange(t.main.hold,t.diverted?210:12)}</b></span>
    <span>West hold <b>${holdChange(t.alternate.hold,t.diverted?12:210)}</b></span></div>
    <small>Booking fixes the pilot at ${state.goal.name}. Otherwise Fjord’s solo arrival can swap holds. Traffic can still interrupt either hold.</small>`:''

  return `<section class="diversion">
    <div class="crewLine"><strong>${book?'Pilot booking · '+clock(bookingEnd-state.time)+' left':'Revised orders · Decide before 06:00'}</strong><span>${b.support.left} s crew</span></div>
    <h3>Kelda · ${c.state}${c.priority?' for '+c.priority:''}</h3>
    ${pilot}
    <div class="crewChoices">
      <div><b>Original assignment</b><span>Prevent delivery. If Kelda diverts, file for ${recordCost} s of crew time. ${book?'After booking closes at 04:00, you can still accept the watch until 06:00.':'You can reconsider until 06:00.'}</span>${button('keepOrders',book?'Wait for reports':'Keep current orders')}</div>
      <div><b>Arrival watch</b><span>Fleet needs proof East Quay is operating. Record Kelda’s delivery instead. No credit for diversion. This change is final.</span>
        ${issue?'<strong>'+issue+'</strong>':button(book?'bookWatch':'arrivalWatch',offer+' · '+recordCost+' s now · '+(b.support.left-recordCost)+' s left')}</div>
    </div>
  </section>`
}
function cargoBrief(state){
  const b=state.battle,c=b.cargo
  if(!c)return ''
  let detail=''
  if(c.watchAt!=null)detail='Arrival watch accepted at '+clock(c.watchAt)+'. '+b.support.left+' s of support left.'
  else if(c.filedAt)detail='Filed at '+clock(c.filedAt)+'.'
  else if(c.state==='Diverted'&&canWithdraw(state))return diversionBrief(state)
  else if(!unlocked(b)&&c.state!=='Delivered'&&!(c.revisions&&state.time>=watchStart&&state.time<watchEnd)){
    detail=(c.state==='Waiting'?'':'Bergen has priority during engine trouble. ')+'If Kelda diverts, reserve '+recordCost+' s of support to file a report.'
  }
  if(c.revisions&&c.watchAt==null&&canWithdraw(state)&&state.time>=watchStart&&state.time<watchEnd&&['Waiting','Resumed','Inbound'].includes(c.state))return ''
  if(c.reservedLane)detail+=' Pilot reserved at '+b.traffic[c.reservedLane].name+' · '+pilotTimes(b.traffic)+'.'
  return '<p><strong>'+clock(c.at)+' · '+c.message+'</strong> '+detail+'</p>'
}
function exitShortcut(){
  if(plotting||!needsPassageReview(s)||isPilot(s.battle.duty))return ''
  return !s.repairing?'Compare exits':exitOffer(s)?'Port waits':''
}
function battleBriefLabel(state){
  return eventReadout(state).cargo?'Kelda orders [W]':'Kelda orders'
}
function answerBriefing(action){
  if(document.hidden||!panel.open||panel.dataset.screen!=='battleOrders'||!s?.battle?.career?.war||s.result)return
  if(act(action).hidden||battleAdvice(s).alert?.action!==action)return
  actions[action]()
  // The briefing holds time at every speed. Return focus to the heading
  // so repeated Enter cannot issue another order or restart the clock.
  actions.brief()
}
function singleOrders(){
  if(s.battle.career){
    if(s.battle.career.war){
      const b=s.battle
      const {alert,lines}=battleAdvice(s,scope.active,keys.scope)
      const direct=patrolLayout(s)&&alert?.action
      const response=direct?button(direct+'Briefing',act(direct).textContent):
        alert?.reviewBreach&&patrolLayout(s)?button('reviewBreach','Review breach · Time paused'):''
      return `${alert?`<div class="battleAlert ${alert.tone}"><span><strong>${alert.title}</strong> · ${direct?alert.prompt:alert.detail}</span>${response}</div>`:''}
      <div class="warBrief">
        ${career.record(s)}
        <strong>${patrolRemaining(s)}</strong>
      </div>
      <dl class="warInstructions">
        <dt>Objective</dt><dd>${briefingObjective(s,direct)}</dd>
        <dt>Weapons</dt><dd>${warInventory(b,false,remainingPatrolTargets(s))}</dd>
        <dt>Return</dt><dd>Stay inside the ${s.goal.name} circle for ${s.goal.hold} s without interruption. Traffic resets the hold.${exitShortcut()==='Compare exits'?' <button data-act="briefExits" aria-keyshortcuts="Q">Compare exits [Q]</button>':''}</dd>
      </dl>
      ${lines.map(line=>'<p>'+line+'</p>').join('')}`
    }
    const {ferry:f,pickup:p,survey}=s.battle.career
    const task=survey&&s.battle.career.suppliesAt?'Survey credited. Return the West Pier supplies to Faslane for one assist.':
      survey&&optionalSupplies(s)?'Weather report sent to Morrow. Optional · Take supplies in Orders within 400 m of West Pier by 06:20 UTC. Delivery to Faslane earns one West Pier assist.':
      survey?(survey.at?'Weather report sent to Morrow.':s.time>=survey.due?'Survey expired. No weather report sent.':
      'Linden Roads · Stay within 500 m at 4 kn or less for 60 continuous seconds by 06:20 UTC. Leaving or speeding up resets the count. The report goes to Morrow automatically.'):
      s.battle.career.suppliesAt?'Weather recorder and pier supplies aboard. Return to port to deliver both.':
      s.battle.career.freePier&&optionalSupplies(s)?'Optional · Take supplies in Orders within 400 m of West Pier by 06:20 UTC. Deliver to Faslane for one free patrol assist or sail on.':
      optionalSupplies(s)?'Weather recorder aboard. West Pier requests a pickup. Take supplies in Orders within 400 m by 06:20 UTC or return directly. Delivery to Faslane earns one West Pier assist.':
      optionalMail(s)?'Optional · Within 400 m of Lark, take island mail in Orders by 06:15 UTC and deliver in port, or sail on.':
      canVolunteer(s)?'Morrow needs weather at Linden Roads. Volunteer in Orders or continue free patrol. Start by 06:19 UTC. Remain within 500 m at 4 kn or less for 60 continuous seconds. The report goes out automatically and earns one assist. Morrow then sails at 06:25 and West closes 06:37–06:39 UTC.':
      surveyWindowOpen(s)?surveyBlocker(s)+' Continue free patrol or return to port.':
      !f?(!p?'Explore '+(s.battle.career.linden?'Linden Roads':'West Sound')+'. North Haven remains closed by the storm.':
      p.maxSpeed?(p.at?'Weather recorder aboard. Return to port for delivery.':s.time>=p.due?'Recorder signal lost. Continue patrol or return to port.':
      'Recover the weather recorder by 06:18 UTC. Slow to 2 kn or less within 300 m of the marker, then return to port.'):
      p.at?p.cargo+' aboard. Return to port for delivery.':s.time>=p.due?'Transfer missed. Continue at sea or return to port.':
      (p.name==='Lark'?'Lark sailed on time. Meet her moving east for island mail by 06:15 UTC.':'Collect supplies at West Pier by 06:20 UTC.')+' Enter the marked 400 m circle.'):
      f.responder==='Sable'?'Passengers aboard.':f.responder==='Lark'?'Lark covered the ferry.':f.responder?'No relief available.':(s.battle.career.mission==='free'?'Optional · ':'')+'Morrow needs help at Linden Roads. Enter the marked 400 m circle by 06:15 UTC. '+(s.battle.career.reliefAvailable?'Otherwise Lark may cover the ferry.':'Lark is unavailable. No relief vessel can take over.')
    const blocked=pickupBlocker(s)
    return career.record(s)+'<p>'+task+'</p>'+(blocked?'<p>'+blocked+'</p>':'')+'<p>Continue exploring or return by holding inside the circle at '+s.goal.name+' for '+s.goal.hold+' uninterrupted seconds. Traffic resets the hold.</p>'+(exitShortcut()?'<p>Press Q to compare exits. Changing exits leaves the helm orders unchanged.</p>':'')
  }
  if(s.battle.reports166){
    const b=s.battle,offer=exitOffer(s),shortcut=exitShortcut()
    const terms=b.exitBooking?b.traffic[b.exitBooking.lane].name+' booked · '+pilotTimes(b.traffic)+'.':
      offer?'Before '+clock(offer.until)+' or Fjord’s arrival, whichever comes first, you can book the selected exit. This fixes its hold at 90 s and the other at 210 s. Arrival time can still change.':''
    return `<div class="briefLead">Sable · ${regions[b.relief164].name} · 1987 <span>${clock(s.time)} / ${clock(s.deadline)}</span></div>
      <p><strong>${b.expiredAt?'Assignment expired. Continue or return via '+s.goal.name+'.':unlocked(b)?'Return to the '+s.goal.name:openingOrders(s)}</strong></p>
      ${b.patrol204?'<p>Long patrol · Assignment ends at '+clock(b.assignmentDue)+'. After expiry either exit is available without assignment credit. Patrol ends at 120:00. No scheduled damage.</p>':''}
      ${b.convoy?.shuttle207?'<p>One crew serves the north berth in arrival order. Open Convoy (I) to check the queue and Puffin’s sailing times.</p>':''}
      <p>Choose a watch station to request a report. It takes 12 game seconds. The chart shows a contact for three minutes. The contact log keeps the original position and time.</p>
      <p>${b.patrol204?'To return after completion or expiry,':'After the objective,'} stay inside the gold circle for ${s.goal.hold} uninterrupted seconds. Traffic or switching exits restarts the timer.${shortcut?' Press Q to '+(shortcut==='Port waits'?'open Port waits.':'compare exits.'):''}</p>
      ${terms?'<p>'+terms+'</p>':''}
      <p>Home returns the camera to Sable. ${keys.view} changes view. ${keys.pause} pauses or resumes.</p>
      <small>Modern GEBCO 2026 terrain via Seafloor Atlas · Generalized for play</small>`
  }
  const hold='Stay inside the gold circle at '+s.goal.name+' for '+s.goal.hold+' seconds while open.'
  const c=s.battle.cargo
  const failedWatch=c?.watchAt!=null&&['Stopped','Diverted'].includes(c.state)
  const cargoTask=failedWatch?'Arrival watch failed. Withdraw to bring Sable home.':c?.watchAt!=null?'Arrival watch · Record Kelda’s delivery at East Quay by '+clock(closing)+'.':c?.state==='Diverted'?'Choose whether to claim mission credit.':c?.state==='Delivered'?'Delivery complete. Withdraw to bring Sable home.':c?'Prevent delivery to East Quay by '+clock(closing)+'.':null
  const task=s.battle.withdrawnAt!=null?'Kelda assignment abandoned. '+hold:s.battle.duty?dutyText(s):s.battle.secured?hold:cargoTask||'Complete the '+s.battle.rival+' objective.'
  const next=unlocked(s.battle)?'Exit · '+returnState(s):'Then · '+hold
  if(s.battle.duty?.mode==='exchange'&&s.battle.secured){
    const d=s.battle.duty
    const note=d.confirmed?'Booking final.':d.revision?'Review pilot before resuming.':'East booked. Check the new schedule at 02:00.'
    return `<div class="briefLead">Pilot exchange · Norwegian Sea <span>${clock(s.time)} / ${clock(s.deadline)}</span></div>
      <p><strong>${note}</strong> Shore keeps the watch. No stop for Bergen.</p>
      <p>${hold} Finish by ${clock(s.deadline)}.</p>`
  }
  if(isPilot(s.battle.duty))return `<div class="briefLead">${s.battle.rival} · Norwegian Sea <span>${clock(s.time)} / ${clock(s.deadline)}</span></div>
    <p><strong>${task}</strong></p><p>At 01:00 choose one pilot. East gives shore relief immediately. West requires Sable within 900 m of the start at 03:00. If Bergen is late, remain there until she crosses or shore takes over at 04:00.</p>
    <p>${s.battle.duty.mode==='exchange'?'East bookings receive a schedule revision at 02:00. West bookings are final.':'Booking sets direct Auto helm and gives up the other exit.'} Set speed to resume after relief. Complete the ${s.goal.hold} s hold by the booked time.</p>`
  if(s.battle.duty)return `<div class="briefLead">${s.battle.rival} · Norwegian Sea <span>${clock(s.time)} / ${clock(s.deadline)}</span></div>
    <p><strong>${task}</strong></p><p>${s.battle.duty.line!=null&&!s.battle.secured?'Remote watch. Bergen must cross the chart line 500 m north of her departure. If port holds her at 01:00, be beyond 900 m from your own start at 03:00. Otherwise be within 900 m then. If she runs late, stay inside until she crosses or shore relief arrives at 04:00.':s.battle.duty.handedAt?'Assignment forfeited. Shore covers the watch.':s.battle.ocean112&&!s.battle.secured?'At 01:00 the port sets your station order. Press W to review the 03:00 check or give up mission credit for shore relief.':s.time<60?'Be within 900 m of the start at 03:00 for handover. Check for revised orders at 01:00.':s.battle.secured?'Station duty complete.':'The ring is centred on your departure position. Your position at exactly 03:00 decides the outcome.'}</p>
    <p>${next} You may switch exits.</p>
    ${s.battle.ocean112?'<p>Return holds · '+pilotTimes(s.battle.traffic)+'. '+(s.battle.duty.handedAt?'Shore duty prevents pilot transfers.':s.battle.transfer?'Fjord arrived alone. The pilot has moved.':s.battle.missedPilot?'Fjord missed the appointment. Holds unchanged.':s.battle.convoy.arrivedAt?'Pilot assignments final.':'Fjord must arrive alone by '+clock(s.battle.convoy.pilotAt)+' to swap holds. A hold in progress is protected.')+' Traffic resets a hold. Compare exits before switching.</p>':''}
    <p>${sealedHelm(s)?'Set heading, speed and depth at the helm. Q compares exits without changing orders.':'Auto helm heads straight for the exit. Set speed to zero to wait. Restore speed to leave.'} N advances to the next report. ${keys.view} changes view.</p>`
  const fleetRegion=s.battle.c.region??2
  return `<div class="briefLead">Sable · ${regions[s.battle.relief164??fleetRegion].name} · ${regions[fleetRegion].year} <span>Clock held · ${clock(s.time)} / ${clock(s.deadline)}</span></div>
<p><strong>Now · ${task}</strong><br>${next}</p>
${s.battle.career?.war?'<p><strong>Sable · Periscope</strong> Order scope depth. At 14 m or shallower, raise the mast ('+keys.mast+'). Allow four game seconds. Enter or leave the lens with '+keys.scope+'. Right-drag or use the arrows to pan. Zoom with the wheel or −/+. A dive below 14 m lowers the mast.</p>':''}
${s.battle.survey164?'<p><strong>Sable · Watch</strong> Choose '+(s.battle.career?.war?'Sonar, Radar or Visual':s.battle.reports166?'Sonar, Radar, Periscope or Visual':'Sonar, Periscope or Visual')+' for a 12-second crew report. Each report adds one track for three game minutes. Home returns the camera to Sable. Civilian traffic stays public.</p><p>Modern GEBCO 2026 terrain via Seafloor Atlas · Generalized relief for play only.</p>':''}
${seaBrief(s)}
${watchOffer(s)}
${c?.ferry?'<p><strong>'+(c.ferry.at?'Port · '+clock(c.ferry.at):'Timetable')+'</strong> '+ferryReport(c.ferry)+'</p>':''}
${cargoBrief(s)}
${canWithdraw(s)&&(failedWatch||c?.state!=='Diverted')?button('askWithdraw','Withdraw from Kelda…'):''}
<p>You command Sable. Switching views keeps your orders. ${keys.view} changes view. ${keys.pause} pauses or resumes.</p>
<details><summary>Routes and timing</summary>
${s.battle.civilianCrossing?'<p>'+(s.battle.ocean110?'Open ocean · Fjord may leave a delayed convoy to meet its pilot at '+clock(s.battle.convoy.pilotAt)+'. Bergen and Puffin then travel together. ':'Convoy crossing · ')+(s.battle.traffic.main.hold!==s.battle.traffic.alternate.hold?'Return holds · '+pilotTimes(s.battle.traffic)+'. '+(c?.reservedLane?'Your pilot stays at the booked exit. ':s.battle.transfer?'Fjord arrived alone. Sable’s pilot has changed exits. ':s.battle.convoy.arrivedAt?'Pilot assignments final. ':'If Fjord arrives alone, Sable’s pilot switches exits. A hold in progress is protected. '):'West exit needs 12 uninterrupted seconds. ')+'Civilian traffic at West exit resets its timer. Next event pauses when Bergen comes within 1.8 km of the circle and when a nearby traffic delay ends. Press I for convoy updates. Crossing times are uncertain while the convoy waits.</p>':''}
${s.battle.civilianCrossing?'<p>Compare exits pauses the clock. Press Esc to keep your orders. Switching exits resets the timer.</p>':
  '<p>Switch exit starts Auto helm immediately and clears W1. During a hold, Compare exits pauses the clock first. Switching resets the hold.</p>'}
${!s.battle.bluewater?`
<p>On the chart, Add waypoint sets W1 immediately and orders at least 16 kn. Direct clears W1 and keeps Auto helm on. ETA shows projected entry at the selected exit.</p>
<p>Click open water to steer. While paused, Enter confirms the preview and Escape cancels. Steering releases Auto helm and clears W1.</p>`:`
${s.battle.relief164===undefined?'':'<p>Press Y for the depth forecast. Hover along the profile to see the matching position on the chart. Hover over the forecast line to read the depth and clearance there. The arrow keys step one second when the profile has focus.</p>'}
<p>Click an empty spot on the local chart to steer. While paused, the click previews a heading. Enter confirms it and Escape cancels. Click the regional overview to return to the local chart. The helm instruments always issue orders directly.</p>
${s.battle.reports166?'<p>On the local chart, Measure shows the distance between two points and how long that distance takes at your current speed over ground. Click A and move the pointer to preview B. The steady speed estimate ignores turns and obstacles. The second line shows how close the forecast track brings Sable to B during the time shown. Click to fix B. Click again to start a new line. Done or Esc returns to steering and keeps the last complete line. Clear removes it. Save battle keeps the last completed line.</p><p>Selecting an exit changes the objective. Heading, speed and depth stay as ordered.</p>':'<p>On Chart, Add waypoint plots W1 before your return exit. In Open ocean, choose a speed row to preview the turn, exit timer and first cooldown. Confirm to order the route and speed together. Escape keeps your orders. New waypoints default to at least 16 kn. Choose Brake at W1 to release Auto helm and slow to rest on arrival or after passing wide. The preview shows your predicted stop time and distance from W1. Order speed again to resume. The helm turns for the exit when close to W1 or after a missed turn. W1 shows time until the turn. ETA gives projected circle entry on the battle clock under current conditions. Direct skips W1. Manual heading or switching exits clears it.</p>'}`}
<p>Tern can move to hold one return circle. An amber ring marks its approach. A red cross resets your hold. Exit times use the battle clock. The diamond marks your selected route.</p>
</details>
<details><summary>Camera controls</summary>
<p>W watches the current event. Auto camera switches the exterior view and slows time to 1×. Turn it off to keep your framing. In Convoy, choose a Report to read about a ship without moving the camera or pausing.</p>
<p>In Open ocean, click a civilian convoy on the chart or inset, or press I for reports. Select the traffic notice to review a ship’s delay. Its timer includes time spent slowing down. Frame places both ships on the chart. Press R to restore your previous chart after inspection. Patrol clears that choice. Follow changes the exterior camera. Choose View formation to see the entire convoy. The horizontal ruler measures the sea at its own row. Labels show speed and distance from Sable. L hides the labels and ruler. The banner names the widest pair and points toward Sable from the center. Each ship shows its distance to Sable. G widens the view once and fixes the camera. Press G again to resume tracking. Tracking also resumes when a ship nears the edge, a panel leaves too little room or you leave the view. Click a ship label or roster row to inspect its orbit. Press G there to hold a close overhead view as the ship moves through it. Press G again to orbit. From a fixed formation, R returns to the saved view if the ships still fit. In Open ocean, Hold view (Shift+G) follows Sable without rotating through a turn. Drag to change the held direction. Fix camera (G) stays in one place. Drag to orbit, scroll to zoom. ${keys.view} switches to the chart. ${keys.pause} pauses.</p>
</details>
<details><summary>Crew and damage</summary>
<p>Press C for Combat watch. Choose Manual, Pumps or Patch for the next breach. The order applies once and remains queued outside the station. Drag the camera to take over, or turn Cinematic back on.</p>
<p>D opens Damage control. Press D again to switch decks, or Shift+D to open Support directly. After the first breach, the support crew can work for the time allotted at departure. A section at 50% water suspends its support job. The main crew can work at the same time.</p>
<p>Compare water levels and assign a repair to a specific compartment. Once per battle, press J within 18 seconds of a breach to patch one level of damage for one kit. The crew needs 30 seconds at reduced speed with pumps off. Skip this breach closes the offer and keeps the kit for a later breach. Entry times use the encounter clock and exclude future events.</p>
<p>Press B to run the pumps after a breach. Open Damage (D) while pumping to choose which compartment drains first. Auto draws from the fullest. Support rooms reopen below 50% water. Stopping resets the choice. They limit speed to 4 kn and leave the leak open. Repair stops the pumps and engines for one minute and uses one kit. Set speed again afterwards.</p>
</details>
<details><summary>Saving and returning</summary>
<p>Press Esc to save this battle separately from patrols and campaigns. Continue from the title to resume paused on the chart.</p>
</details>
`
}
function restoreManual(slot,inspection){
  inset=true
  titleExpected=null
  const {id:member,points}=restoredChart(slot,inspection)
  start(slot.state,{...slot,chartPoints:points})
  if(member){
    manualCamera()
    focusId=member
    refresh()
  }
}
function pausePage(title,html,back='Cancel'){
  show(title,html+button('menu',back),'')
  panel.querySelector('[data-act=menu]').focus({preventScroll:true})
}
function patrolDetail(state){
  return 'Sable · '+missionName(state)+' · '+clock(state.time)+' elapsed<br>Orders · '+
    Math.round(state.targetHeading)%360+'° · Speed '+state.targetSpeed+' kn · Depth '+state.targetDepth+' m'
}
function battleComparison(current,inspection,failed){
  const old=current.state
  function battleDetail(state,journal){
    const heading=boatLocation(state)+' · '+clock(state.time)+' elapsed<br>Scenario ID '+state.battle.c.seed+' · '
    const brief=replacementBrief(state)
    if(!brief)return heading+departure(state,journal)
    const crew=watches[Math.floor(journal[0][2]/2)].name
    return heading+brief.mode+' · '+crew+'<br>'+brief.status+'<br>'+brief.orders.replace(/ (kn|m)\b/g,'&nbsp;$1')
  }
  const mark=(state,label)=>state.battle.reports166?' · '+(label?'Ruler '+label:'No ruler line'):''
  const completed=measureTool()
  completed.restore(ruler.completed)
  const label=old?battleDetail(old,current.inputs)+mark(old,restoredChart(current,inspection).label):'Unreadable battle save · '+rejectedJournal(failed)
  return {label,live:battleDetail(s,inputs)+mark(s,completed.label)}
}
function saveDesk(){
  const snapshot=s.single?battleSnapshot(undefined,true):null
  const slot=snapshot?.slot??patrolSnapshot()
  const source=slot.recovered?'Backup':'Manual save'
  let note='No checkpoint yet.'
  if(slot.unavailable)note='Browser storage unavailable.'
  else if(slot.state)note=source+' · '+clock(slot.state.time)+' elapsed'+(slot.state.result?' · Finished':'')
  else if(slot.current!=null||slot.prior!=null)note='No readable patrol checkpoint.'
  if(slot.invalid||slot.recovered&&s.single){
    const {current,prior}=snapshot.expected
    note='Manual save · '+rejectedJournal(current)+'<br>'+(slot.invalid?'Backup · '+rejectedJournal(prior):note)
  }
  const load=slot.state&&!slot.state.result?button('loadBattle','Load '+source.toLowerCase()):''
  pausePage('Save / Load','<p>'+note+'</p>'+button(s.single?'saveBattle':'save',s.single?'Save battle':'Save patrol')+load,'Back')
}
function checkpointChanged(){
  pausePage('Save changed','<p>Review the checkpoint again. Your current patrol is still open.</p>','Back')
}
function previewLoad(){
  if(!s.single)return patrolDecision('load')
  const {slot,expected}=battleSnapshot()
  if(!slot.state)return saveDesk()
  const inspection=inspectionSnapshot()
  const {label,live}=battleComparison(slot,inspection)
  const source=slot.recovered?'Backup':'Manual save'
  const reason=slot.recovered?'<p>Manual save · '+rejectedJournal(expected.current)+'</p>':''
  pausePage('Load '+source.toLowerCase()+'?',reason+'<div class="checkpointPair"><p><strong>'+source+'</strong><br>'+label+
    '</p><p><strong>Current battle</strong><br>'+live+'</p></div><p>Unsaved progress will be lost.</p>'+button('confirmLoad','Load and replace current battle'))
  panel.querySelector('[data-act=confirmLoad]').onclick=e=>{
    e.stopPropagation()
    if(!panel.open)return
    if(!unchangedBattle(expected)||inspectionSnapshot()!==inspection)return checkpointChanged()
    restoreManual(slot,inspection)
  }
}
function patrolDecision(action){
  const slot=patrolSnapshot()
  const load=action==='load'
  if(slot.unavailable)return pausePage('Storage unavailable','<p>The patrol is still open.</p>','Back')
  if(load&&(!slot.state||slot.state.result))return saveDesk()
  const review=load&&reviewBoard(slot.state.battle)
  const apply=()=>{
    if(!unchangedPatrol(slot)||(review&&!review.adopt()))return checkpointChanged()
    if(load)return start(slot.state)
    if(!savePatrol(s))return pausePage('Patrol not saved','<p>The patrol is still open.</p>','Back')
    sound.cue('save')
    if(action==='leave')return home()
    show('Patrol saved','<p>Continue from the title screen or load from the pause menu.</p>',resumeBack)
  }
  if(slot.current===null&&slot.prior===null)return apply()
  const label=slot.state?patrolDetail(slot.state):'Unreadable patrol save'
  const warning=load?'Unsaved progress will be lost.'+(review?.older?
    ' Finishing this older patrol will replace the current campaign.':''):'Replace the manual patrol save?'
  pausePage(load?'Load patrol?':'Replace patrol save?','<div class="checkpointPair"><p><strong>'+(slot.recovered?'Backup':'Manual save')+'</strong><br>'+label+
    '</p><p><strong>Current patrol</strong><br>'+patrolDetail(s)+'</p></div><p>'+warning+'</p>'+
    button(load?'confirmLoad':'confirmPatrol',load?'Load patrol':'Replace save'+(action==='leave'?' and leave':'')))
  panel.querySelector('[data-act^=confirm]').onclick=e=>{
    e.stopPropagation()
    if(panel.open)apply()
  }
}
function requestBattleSave(leave){
  if(!s?.single||s.result)return
  const {slot:current,expected}=battleSnapshot(undefined,true)
  if(current.unavailable)return show('Battle not saved','<p>Browser storage is unavailable. Your battle is still open.</p>',resumeBack)
  expected.inspection=inspectionSnapshot()
  if(!current.state&&!current.invalid)return finishBattleSave(leave,expected)
  replacement={leave,expected}
  const {label,live}=battleComparison(current,expected.inspection,expected.current??expected.prior)
  const source=current.recovered?'Backup':'Saved battle'
  show('Replace battle save?','<div class="checkpointPair"><p><strong>'+source+'</strong><br>'+label+'</p><p><strong>Current battle</strong><br>'+live+'</p></div>'+button('replaceBattle','Replace save'),cancelBack)
  panel.querySelector('[data-act=close]').focus()
}
let saving=false
async function finishBattleSave(leave,expected){
  if(!s?.single||s.result||saving)return
  saving=true
  show('Saving battle','<p role="status">Checking the checkpoint…</p>','')
  const inspected=canFixShip()?focusId:!external?chartSubject():null
  let chartSaved=false
  const ok=await guardedSave(()=>{
    // The journal can remain identical when only the ruler changes in another tab.
    if(inspectionSnapshot()!==expected.inspection)return false
    if(!saveBattle(s,inputs,expected))return false
    chartSaved=rememberInspection(s,inspected,undefined,ruler.completed)
    return true
  })
  saving=false
  if(!ok)return pausePage('Battle not saved','<p>Keep this tab open. Another tab may be saving, the checkpoint may have changed, or storage could not be verified. Check the existing save before trying again.</p>'+button('close','Resume'),'Back to pause')
  sound.cue('save')
  if(!chartSaved){
    const exit=leave?button('home','Leave without chart changes'):''
    return show('Battle saved','<p>Chart changes could not be saved. Continuing later may show an older line or no line.</p>'+exit,resumeBack)
  }
  if(leave)return home()
  show('Battle saved','<p>'+boatLocation(s)+' · '+clock(s.time)+'. Load from the pause menu or title screen to return to the paused chart.</p>',resumeBack)
}
// The patrol uses the three reading bank. Other modes still offer the
// wider optional compact helm from helm.css.
const compactWidth=matchMedia('(min-width:1100px)')
// Crossings and coastal drills use the same layout with the original Auto and waypoint orders.
function patrolLayout(state){
  return state?.single&&(manualOrders(state)||waypointControls(state))
}
const patrolWidth=matchMedia('(min-width:760px)')
compactWidth.addEventListener('change',()=>{
  if(!s?.single||patrolLayout(s))return
  setCompactHelm(compactWidth.matches&&prefs.compactHelm===true)
  refresh()
})
patrolWidth.addEventListener('change',()=>{
  if(!patrolLayout(s))return
  const prior=document.activeElement
  if(station){
    previousFold=patrolWidth.matches
    placeStation()
  }else $('game').classList.toggle('folded',patrolWidth.matches)
  view(external,true)
  setCompactHelm(patrolWidth.matches)
  refresh()
  if(!panel.open&&!photo&&prior!==document.body&&!prior.getClientRects().length){
    act(external?'chart':'external').focus({preventScroll:true})
  }
})
// Only explicit layout commands persist. Station changes temporarily reveal the sidebar.
function rememberLayout(key,value){
  if(!s?.single)return
  prefs[key]=value
  write('options',prefs)
}
function setCompactHelm(compact){
  $('helm').classList.toggle('compact',compact)
  const toggle=act('helmSize')
  toggle.setAttribute('aria-expanded',String(!compact))
  toggle.textContent=compact?'Full helm · H':'Compact · H'
}
function offerPilot(){
  cancelSeek()
  paused=true
  acc=0
  stopReason='Choose pilot · Book before resuming'
  show(s.time===120?'Revised sailing times':'Pilot booking',offerMarkup(s),'Inspect scene · Esc',true)
}
function acceptPilot(key){
  if(!bookingDue(s)||!order(s,key))return
  plotting=false
  stopReason=s.battle.report
  panel.close()
  if(document.activeElement===act('changeLane')&&!$('patrolDesk').hidden)$('deskClose').focus()
  refresh()
}
function acceptPatrolOffer(key){
  if(!s||panel.open||$('patrolDesk').hidden||!order(s,key))return
  desk.close()
  refresh()
}
const actions={
  takeSupplies:()=>acceptPatrolOffer('takeSupplies'),
  takeMail:()=>acceptPatrolOffer('takeMail'),
  volunteerSurvey:()=>acceptPatrolOffer('volunteerSurvey'),
  newCareer:()=>career.create(),
  continueCareer:()=>career.resume(),
  saveCaptain:()=>career.save(s,inputs,false),
  saveCaptainExit:()=>career.save(s,inputs,true),
  leaveCareer:()=>pausePage('Leave patrol?','<p>Continue campaign will load your last save.</p>'+button('saveCaptainExit','Save and leave')+button('home','Leave without saving')),
  listen:()=>toggleListening(!listening),
  northSlot:()=>acceptPilot('northSlot'),
  outerSlot:()=>acceptPilot('outerSlot'),
  helmSize:()=>{
    if(!s?.single||!act('helmSize').getClientRects().length)return
    const compact=!$('helm').classList.contains('compact')
    setCompactHelm(compact)
    rememberLayout('compactHelm',compact)
    act('helmSize').focus({preventScroll:true})
    refresh()
  },
  foldGuide:guideOrder,
  pilotDesk:()=>pilotDesk(show),
  pilotFirst:()=>selectPilotWatch(pilotWatches[0],takePilotWatch),
  pilotSecond:()=>selectPilotWatch(pilotWatches[1],takePilotWatch),
  retryPilot:()=>takePilotWatch(pilotCase),
  otherPilot:()=>takePilotWatch(pilotWatches.find(w=>w.seed!==pilotCase).seed),
  dispatchDrill:()=>dispatchDesk(show,lesson=>{
    inset=true
    start(lesson.state,lesson)
    stopReason=dutyText(s)
    refresh()
  }),
  stormDrill:()=>actions.holdDrill(true),
  holdDrill:(storm=false)=>{
    const lesson=storm?stormDrill():holdDrill()
    if(!lesson)return show('Repair run unavailable','<p>The approach could not be reconstructed.</p>')
    inset=true
    start(lesson.state,lesson)
    stopReason='Storm damage · Choose when to stop for repairs'
    refresh()
    actions.damage()
  },
  crewDrill:()=>{
    const lesson=crewDrill()
    if(!lesson)return show('Crew drill unavailable','<p>The incident could not be reconstructed.</p>')
    inset=true
    start(lesson.state,lesson)
    stopReason='Drive flooding · Reopen Workshop or reassign support'
    refresh()
    actions.supportDeck()
  },
  resumeTab:()=>{
    if(!consumeTab(tabSlot)){
      tabSlot=readTab()
      resumeButtons()
      restoreHint()
      return show('Tab recovery changed','<p>Check the title screen for the available saves.</p>')
    }
    const {replay}=tabSlot
    tabSlot=null
    resumeButtons()
    inset=true
    start(replay.state,replay)
  },
  continueBattle:()=>{
    const snapshot=unchangedBattle(titleExpected)?{slot:titleSlot}:battleSnapshot()
    const slot=snapshot.slot
    if(slot.raw!==titleSlot.raw||slot.recovered!==titleSlot.recovered){
      refreshBattleSlot(snapshot)
      return show('Battle save changed','<p>Review the updated title screen before continuing.</p>')
    }
    if(!slot.state){
      const files=titleExpected
      return show('Battle save unavailable','<p>Manual save · '+rejectedJournal(files?.current)+
        '</p><p>Backup · '+rejectedJournal(files?.prior)+'</p><p>Both slots remain unchanged.</p>')
    }
    restoreManual(slot,inspectionSnapshot())
  },
  saveBattle:()=>requestBattleSave(false),
  leaveBattle:()=>requestBattleSave(true),
  replaceBattle:()=>{
    if(!replacement)return
    const {leave,expected}=replacement
    replacement=null
    finishBattleSave(leave,expected)
  },
  photo:()=>setPhoto(true),leavePhoto:()=>setPhoto(false),keepPhoto:()=>setPhoto(false,true),capture,
  switchBoat:()=>{
    const subjects=[null,...watchView(s).contacts.map(v=>v.id),...(s.battle.convoy?.members.map(v=>v.id)??[])]
    focusId=flightCamera?null:subjects[(subjects.indexOf(focusId)+1)%subjects.length]
    flightCamera=false
    $('subject').textContent=subjectName(s,focusId)
    photoAngle()
    refresh()
  },
  campaign,returnLine:campaign,periods,inspectHull,
  quickCrossing:()=>{
    const seed=crypto.getRandomValues(new Uint32Array(1))[0]%1000000
    actions.single(seed,true,0,true,'crossing',undefined,true)
  },
  ocean:()=>{
    const opening=actions.single(...quickStart)
    quickPatrol=true
    if(external)showQuickHint()
    return opening
  },
  nextWatch:()=>newDeparture(true),
  newKelda:()=>newDeparture(false,'kelda155'),
  shuffleBattle:()=>s.battle.ocean112?newDeparture(false):actions.single(crypto.getRandomValues(new Uint32Array(1))[0],false,0,true,s.battle.ocean111?'ocean111':s.battle.ocean110?'ocean110':s.battle.duty?.mode||(s.battle.civilianCrossing?'crossing':s.battle.bluewater?'ocean':s.battle.c.transit||true)),
  planner:()=>chooseEncounter(show,actions.single),
  single:(seed=1987,outer=false,watch=0,planned=true,offshore=true,helm,chartStart=false)=>{
    if(/^ocean(?:166|172|197|199|204|207)-/.test(offshore)||isWatch(seed)&&/^ocean(?:112|158|159|160|16[45]-[0-3])$/.test(offshore))helm='manual'
    const state=startEncounter(seed,outer,watch,planned,offshore,helm)
    if(state.battle.wake)state.battle.wake.automatic=true
    inset=true
    start(state)
    if(state.battle.c.transit)inputs.push([0,state.battle.c.transit,watch*2+Number(outer)])
    else if(offshore)inputs.push([0,state.battle.survey164?regionalMode(state.battle):state.battle.convoy?.flow?'ocean160':state.battle.strain?'ocean159':state.battle.current?'ocean158':state.battle.cargo?.revisions?'kelda155':state.battle.cargo?.ferry?'kelda151':state.battle.cargo?'kelda147':state.battle.kelda145?'kelda145':state.battle.ocean112?'ocean112':state.battle.ocean111?'ocean111':state.battle.ocean110?'ocean110':state.battle.duty?.mode||(state.battle.civilianCrossing?'crossing':state.battle.bluewater?'ocean':'offshore'),watch*2+Number(outer)])
    else if(planned&&(seed!==1987||outer||watch||helm))inputs.push([0,'plan',watch*2+Number(outer)])
    if(helm)inputs[0].push(helm)
    if(state.battle.duty){
      paused=true
      stopReason=state.battle.ocean112?dutyText(state):state.battle.duty.line!=null?state.battle.report:state.battle.rival+' · Within 900 m at 03:00 · Orders at 01:00'
      refresh()
      return
    }
    if(chartStart){
      paused=true
      stopReason='Crossing #'+seed+' · {pause} to start'
      refresh()
      return
    }
    return actions.external(true)
  },
  enterPeriod:()=>{theatre=board(period);showTheatre()},
  theatre:()=>{theatre=s?.battle?.assigned?board(s.battle.c.region):!s&&!panel.open?board():theatre;period=theatre.region??period;showTheatre()},
  refitTheatre:()=>{
    const after=nextDay(theatre,null)
    if(after.result==='loss')return boardPrompt('refitLoss','refitTheatre','theatre',
      '<p>'+after.reason+'</p>'+button('theatre','Return to orders')+button('endTheatre','Refit and accept defeat'))
    const selected=panel.querySelector('[data-pick][aria-pressed=true]')?.dataset.pick
    const sail=$('sailRoute')?.checked
    updateTheatre(after)
    if(selected!==undefined){
      const marker=panel.querySelector('[data-pick="'+selected+'"]:enabled')
      if(marker)selectAssignment(marker,sail)
    }
  },
  endTheatre:()=>updateTheatre(nextDay(theatre,null)),
  resetTheatre:()=>boardPrompt('newOperation','resetTheatre','theatre','<p>Replace Breakwater progress? North Line and the manual patrol save are separate.</p>'+button('replaceTheatre','Begin new operation')+button('theatre','Keep current operation')),
  replaceTheatre:()=>updateTheatre(newTheatre(crypto.getRandomValues(new Uint32Array(1))[0],theatre.region)),
  refit:()=>updateLine(advance(front,0,null)),
  cover:()=>{if(!front.reserveUsed)updateLine(advance(front,null,null,true))},
  newWar:()=>boardPrompt('campaignSeed','newWar','returnLine','<p>Replace the current campaign with a new front. The manual patrol save is separate.</p><div class="seed"><label for="series">Series</label><input id="series" type="number" required min="0" max="4294967295" value="'+crypto.getRandomValues(new Uint32Array(1))[0]+'">'+button('shuffle','Randomize')+'</div>'+button('replace','Begin campaign')+button('returnLine','Keep current campaign')),
  replace:()=>{if($('series').reportValidity())updateLine(newFront($('series').valueAsNumber))},
  dock,debriefDock:dock,replay,
  rush:()=>start(nextPatrol(pending,'rush')),
  yard:()=>start(nextPatrol(pending,'yard')),
  shuffle:()=>{$('series').value=crypto.getRandomValues(new Uint32Array(1))[0]},
  launch:()=>{
    const input=$('series')
    if(input.reportValidity())start(create(input.valueAsNumber))
  },
  records,
  watchHistory:()=>actions.log(),
  log:time=>{
    if(listening&&$('patrolDesk').contains($('listening')))desk.close()
    if(s.single){
      const marks=s.battle?.career?.war&&!external&&!scope.active?map.watchMarks(watchView(s)):null
      const crew=$('crewCall')
      const decision=s.battle?.career?.war&&$('game').classList.contains('patrolShell')&&
        !crew.hidden&&['evade','breakOff','declinePatch'].some(name=>!act(name).hidden)
      return watchHistory(show,rows,s,review,paused,rate,seeking,time,decision?{...marks,crew}:marks)
    }
    show('Watch log','<div id="allLog"></div>');rows($('allLog'),s.log)},
  roster:()=>{$('trackBody').hidden=!$('trackBody').hidden},
  common:()=>{
    const on=act('common').getAttribute('aria-pressed')!=='true'
    act('common').setAttribute('aria-pressed',String(on))
    manualCamera()
    render.common(on)
    refresh()
  },
  coast:()=>{map.adjust('coast',s);refresh()},
  local:()=>{chartOrigin=null;chartMember=null;map.adjust('reset',s);refresh()},
  pair:()=>{
    if(chartOrigin){
      const follow=chartOrigin.restore()
      const {member,camera}=chartOrigin
      chartMember=member
      if(!member&&camera!==focusId&&(follow==='pair'||follow==='watched')&&s.battle.convoy.members.some(v=>v.id===camera))chartMember=camera
      chartOrigin=null
    }else map.adjust('pair',s,chartSubject())
    refresh()
  },
  hulls:()=>{map.adjust('hulls',s,chartSubject());refresh()},
  combat:async()=>{
    if(s?.battle?.duty||s?.battle?.career)return
    if(!s?.single)return
    if(desk.inCombat()){desk.close();return}
    if(station){leaveStation();view(true);refresh();return}
    if(!external)await actions.external()
    if(!external||!s?.single)return
    if(act('common').getAttribute('aria-pressed')==='true')actions.common()
    station=true
    previousFold=$('game').classList.contains('folded')
    placeStation()
    view(true);refresh()
  },
  standhold:()=>stand('hold'),
  standpump:()=>stand('pump'),
  standpatch:()=>stand('patch'),
  director:()=>{
    if(!station||prefs.reduceMotion)return
    if(director)return manualCamera()
    if(act('common').getAttribute('aria-pressed')==='true')actions.common()
    director=true;refresh()
  },
  fold:()=>{
    if(inWake()&&!station){filmDetails=!filmDetails;refresh();return}
    if(station)leaveStation()
    if(!s.battle?.assigned)return
    const prior=document.activeElement
    rememberLayout('foldedSidebar',$('game').classList.toggle('folded'))
    view(external,true);refresh()
    if(prior?.matches('button,[role=button],select,input')&&!prior.getClientRects().length)
      act('fold').focus({preventScroll:true})
  },
  wide:()=>{
    if(!external||$('game').classList.contains('film'))return
    if(inset)rememberLayout('wideInset',$('game').classList.toggle('wide'))
    inset=true;view(true);refresh()
  },
  inset:()=>{inset=!inset;view(true);refresh()},
  start:()=>start(create()),resume:()=>{
    const slot=patrolSnapshot()
    const {state,recovered}=slot
    const review=reviewBoard(state?.battle)
    if(review?.older){
      show('Older campaign','Finishing this saved patrol will replace the current '+(state.battle.assigned?'Breakwater':'North Line')+' campaign.'+button('restoreWar','Resume older campaign'),cancelBack)
      panel.querySelector('[data-act=restoreWar]').onclick=e=>{
        e.stopPropagation()
        if(!unchangedPatrol(slot)||!review.adopt())return show('Save changed','<p>Review the campaign again before resuming.</p>')
        start(state)
      }
      return
    }
    if(review&&!review.adopt())return show('Save changed','<p>Review the campaign again before resuming.</p>')
    if(!state||state.result)return show('Save unavailable','A playable snapshot could not be found.')
    start(state)
    if(recovered)show('Previous save restored','The newest save could not be read. Resuming from '+clock(s.time)+'.','Continue')
  },
  mute:()=>{
    if(!prefs.volume){actions.settings();$('volume').focus();return}
    prefs.muted=!prefs.muted
    options()
  },
  full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{show('Fullscreen unavailable','Try opening the game in a separate browser window.')} },
  brief:()=>s?.battle?showPage('battleOrders',s.single?singleOrders():s.battle.assigned?theatreOrders:doctrine(keys),s.single?briefReturn():'Close'):s?.operation?showPage('soundPassage',passageBrief(s)):showPage('glassTide',`<label>North Atlantic · 17 October 1987</label>
  <p>The survey ship Runa has gone silent. Take Sable to her last report, retrieve the recorder before Kestrel claims it, then return within 45 minutes.</p>
  <p><strong>Recovery.</strong> Stay in the marked circle for 35 seconds. At the recorder, hold 30–60 m and slow to 6 kn or less for 90 seconds. Start slowing about 1 km out.</p>
  <p><strong>Optional rescue.</strong> Return directly or divert for six survivors. Stop inside the rescue circle, wait for Wren and surface for 90 seconds. Heavy seas can still damage Sable.</p>
  <p><strong>Navigation.</strong> The green line projects six minutes of current orders. Dots mark one minute each. The chart marks maximum safe depths. In heavy seas stay at least 15 m down. Repairs lock propulsion for 60 seconds. Wider contact circles mean lower confidence.</p>
  <p><strong>Controls.</strong> ${keys.pause} pauses for orders. ${keys.rate} cycles time speed up to 32×. ${keys.view} switches views. Esc opens the patrol menu.</p>`+(s?'':'<p>Bring the recorder home to unlock the next patrol, Sound Passage.</p><div class="seed"><label for="series">Series</label><input id="series" type="number" min="0" max="4294967295" required value="1987">'+button('shuffle','Randomize')+'</div>'+button('launch','Begin patrol'))),
  settings:()=>{
    const fromPause=panel.open&&panel.dataset.screen==='pause'
    showPage('settings',settingsPage(!!s?.battle?.career),fromPause?'Back to pause':'Close')
    if(fromPause)panel.querySelector('[data-act=close]').dataset.act='menu'
    bindSettings(panel,prefs,options,()=>adaptive.reset(),()=>{
      displayKeys()
      if(s)refresh()
      else {describeSaves();restoreHint()}
      return write('options',prefs)
    })
    $('replayTips').onclick=()=>{
      const saved=tips.replay()
      if(s&&quickPatrol)showQuickHint()
      $('tipStatus').textContent=(s&&quickPatrol?'Tips will resume in this patrol.':'Tips will appear on your next Quick patrol.')+
        (saved?'':' Browser storage unavailable. This tab only.')
      $('tipStatus').scrollIntoView({block:'nearest'})
    }
  },
  menu:()=>{
    const fromSettings=panel.open&&panel.dataset.screen==='settings'
    if(s.battle?.career)career.pause(s)
    else{
      const detail=s.single?boatLocation(s)+' · '+clock(s.time)+' elapsed<br>Scenario ID '+s.battle.c.seed+' · '+departure():patrolDetail(s)
      show(s.single?'Single battle paused':'Patrol paused','<p>'+detail+'</p>'+button('close','Resume')+
        button('saveLoad','Save / Load')+button('settings','Settings')+button('quit','Leave'),'',false,'pause')
    }
    panel.querySelector(fromSettings?'[data-act=settings]':'[data-act=close]').focus()
  },
  saveLoad:saveDesk,loadBattle:previewLoad,
  close:()=>{if(settleSheet()&&!returnFromCrew())panel.close()},
  save:()=>patrolDecision('save'),
  newBattle:()=>s.battle.ocean112?show('Leave this battle?', (s.battle.reports166?'<p>New battle keeps your original exit, helm and crew settings. Unsaved progress will be lost.</p>':'<p>Keep the starting exit, repair detail and helm settings. A new battle starts live. A sealed watch starts paused with orders at 01:00. Unsaved progress will be lost.</p>')+departureButtons(),cancelBack):show('Change conditions?',button('shuffleBattle','Leave this battle and start another'),cancelBack),
  restart:()=>show(s.single?'Restart battle?':'Restart patrol?',button('replay','Discard current run and restart'),cancelBack),
  quit:()=>pausePage(s.single?'Leave battle?':'Leave patrol?',
    '<p>Leaving without saving discards unsaved progress.</p>'+button(s.single?'leaveBattle':'saveHome','Save and leave')+
    button('home','Leave without saving')+button('restart',s.single?'Restart battle…':'Restart patrol…')+
    (s.single?button('newBattle','New battle…')+(canWithdraw(s)?button('askWithdraw','Withdraw from Kelda…'):''):'')),
  home,saveHome:()=>patrolDecision('leave'),
  nextEvent:()=>{
    if(!s.battle?.assigned)return
    if(seeking){cancelSeek();paused=true}
    else{seeking=true;stopReason='';rate=32;paused=false;last=performance.now()}
    // Seeking changes speed, not the portion of the current tick already seen.
    refresh()
  },
  briefExits:()=>{
    if(document.hidden||!panel.open||!panel.querySelector('[data-act=briefExits]')||s.result||exitShortcut()!=='Compare exits')return
    actions.switchLane(true)
  },
  reviewBreach:()=>{
    if(document.hidden||!panel.open||panel.dataset.screen!=='battleOrders'||!s?.battle?.career?.war||s.result)return
    if(act('declinePatch').hidden||!battleAdvice(s).alert?.reviewBreach)return
    cancelSeek()
    paused=true
    panel.close()
    desk.close(false)
    refresh()
    // Focus the comparison, never a binding choice. Tab skips a blocked patch.
    $('crewCall').focus({preventScroll:true})
  },
  evadeBriefing:()=>answerBriefing('evade'),
  breakOffBriefing:()=>answerBriefing('breakOff'),
  resumeBriefing:()=>{
    if(!paused||document.hidden||!panel.open||panel.dataset.screen!=='battleOrders'||!s?.battle?.career?.war||s.result)return
    panel.close()
    desk.close(false)
    actions.pause()
    act('pause').focus({preventScroll:true})
  },
  pause:()=>{
    cancelSeek()
    paused=!paused
    if(quickPatrol&&paused)tips.complete('pause')
    refresh()
  },
  rate:()=>{cancelSeek();rate=rate===32?1:rate*2;refresh()},
  convoyReport:()=>{
    const members=s.battle.convoy.members
    const subject=chartSubject()
    inspectGroup(convoyStop()?incidentMember():(members.find(v=>v.id===subject)??members[0]).id)
  },
  incidentReport:()=>inspectGroup(incidentMember()),
  inspectConvoy:()=>observeMember(incidentMember()),
  resetView:()=>{
    if(act('resetView').hidden)return
    manualCamera()
    holdView(false)
    act('common').setAttribute('aria-pressed','false')
    render.common(false)
    render.cut()
    desk.close()
    refresh()
  },
  holdView:()=>{
    if(canHoldView())holdView(act('holdView').getAttribute('aria-pressed')!=='true')
  },
  pinCamera:()=>{
    holdView(false)
    if(canHoldView())render.togglePin()
  },
  lockFrame:()=>{
    if(canFixShip()){
      const {free,height}=scene.read().sea
      const ship=poses.read(s,acc).pose.battle.convoy.members.find(v=>v.id===focusId)
      closeFrame=closeFrame?undefined:{...fixedFormation([ship],free,height),id:focusId}
      render.cut()
      refresh()
      return
    }
    if(!formation||!external)return
    clearTimeout(resumeNotice)
    resumeNotice=undefined
    if(fixedFrame){
      rejoining={frame:fixedFrame,wall:performance.now()/1000}
      fixedFrame=undefined
    }else{
      rejoining=undefined
      const {free,height}=scene.read().sea
      fixedFrame=fixedFormation(poses.read(s,acc).pose.battle.convoy.members,free,height)
    }
    refresh()
  },
  shipLabels:()=>{
    shipLabels=!shipLabels
    refresh()
  },
  backFrame:restoreFormation,
  formation:()=>{
    if(formationOrigin)return restoreFormation()
    const enable=!formation
    manualCamera()
    formation=enable
    render.cut()
    refresh()
  },
  convoy:()=>observeMember(s.battle.convoy.members.find(v=>v.id===focusId)?.id??s.battle.convoy.members[0].id),
  returnSable:returnToSable,
  center:()=>{if(s.battle)returnToSable();else{map.adjust('center');refresh()}},
  ownCam:returnToSable,
  foeCam:()=>{
    const id=s.battle.selected||'C04'
    if(!canObserve(id))return
    if(s.battle.career?.war)return observeMember(id)
    manualCamera();focusId=id;render?.cut();refresh()
  },
  loadout:()=>{
    if(s.battle.wake&&!s.battle.pending)show('Torpedo loadout',wakePanel(s.battle.wake),'Back')
  },
  submitSighting:()=>{
    if(!order(s,'submitSighting',s.battle.selected))return
    crewSound('crewAck','Kelda sighting accepted')
    refresh()
  },
  updateContact:()=>{
    if(!order(s,'updateContact',s.battle.selected))return
    crewSound('crewAck','Tracking '+s.contacts.find(v=>v.id===s.battle.selected).name)
    refresh()
    if(!$('patrolDesk').hidden)$('deskClose').focus()
  },
  preparedContact:()=>{
    const id=s.battle.prepared?.id
    if(id&&s.battle.seen164[id]&&selectReportedTrack(id)){
      refresh()
      desk.contacts()
      // A second activation must not cancel or launch the original order.
      $('weaponTarget').focus()
    }
  },
  prepareVls:()=>!scope.active&&prepareTube('vls'),
  trackWeapon:async()=>{
    if(inWake())return returnToSable()
    if(!weaponTrack(s)?.visible||s.result||photo)return
    // While the first exterior loads, further toggles change that request's
    // destination. Continue can arm wakeCamera without requesting a view.
    if(!external&&seaRequest?.track&&wakeCamera){
      seaRequest.returnBoat=!seaRequest.returnBoat
      refresh()
      return
    }
    if(scope.active)scope.follow()
    else manualCamera()
    const fromDesk=$('patrolDesk').contains(document.activeElement)
    const drawer=$('weaponDrawer')
    if(!drawer.hidden){
      // W retires the focused launch controls. Hand off before loading the
      // ocean so a later Tab wins, and keep native camera clicks on camera.
      const active=document.activeElement
      const resume=paused&&s.battle.committed&&!scope.following&&drawer.contains(active)
      const camera=active===act('trackWeapon')
      setWeapons(false,resume?act('pause'):camera?active:$('ownWeapons'))
    }
    desk.close(fromDesk)
    wakeCamera=true
    // Transfer focus from Orders only if the player left it there.
    // Tabbing away and back during the ocean import is a new selection.
    const orders=$('patrolTaskNow')
    let fromOrders=document.activeElement===orders
    if(!external){
      const moved=()=>{fromOrders=false}
      if(fromOrders)orders.addEventListener('blur',moved,{once:true})
      try{if(!await actions.external(false,undefined,true))return}
      finally{orders.removeEventListener('blur',moved)}
    }else {
      startWeaponView()
      refresh()
    }
    if(inWake()&&!panel.open&&(scope.following||fromOrders&&document.activeElement===orders))
      act('trackWeapon').focus({preventScroll:true})
  },
  prepareSingle:()=>prepareTube('single'),
  prepareHeavy:()=>prepareTube('heavy'),
  standDown:()=>prepareTube('cancel'),
  fire:()=>{
    if(scope.active&&s.battle.prepared?.kind==='vls')return
    if(order(s,'fire')){
      sound.cue(s.battle.committedKind==='vls'?'verticalLaunch':'departure')
      if(s.battle.wake?.run){
        wakeCamera=followLaunch()
        cancelSeek()
        startWeaponView()
      }
    }
    refresh()
  },
  reviewCrew:(deck='main')=>{
    if(!panel.open||!$('passageReview')||!needsPassageReview(s))return
    const scroll=panel.scrollTop
    const fromBrief=!!$('passageReview').backToOrders
    const back=()=>{
      actions.switchLane(fromBrief)
      panel.scrollTop=scroll
      const button=act('reviewCrew')||panel.querySelector('[data-act=close]')
      button.focus({preventScroll:true})
      button.scrollIntoView({block:'nearest'})
    }
    actions.damage(deck,back)
    refresh()
  },
  sheetStep:()=>{
    const sheet=$('damageSheet')
    if(!sheet?.querySelector('.sheetStep')||sheet.backToRoutes||sheet.dataset.live==='true'||s.result)return
    cancelSeek()
    paused=true
    rate=1
    acc=0
    visual.advance(1000,false)
    tick()
    poses.align()
    if(s.result||!sheet.isConnected)return
    refreshSheet(sheet,s,false)
    sheet.animateWater?.(s.time)
    refresh()
  },
  sheetClock:()=>{
    const sheet=$('damageSheet')
    if(!sheet?.animateWater||sheet.backToRoutes)return
    cancelSeek()
    const stopping=sheet.dataset.live==='true'
    if(stopping&&!settleSheet())return
    paused=stopping
    rate=1
    last=performance.now()
    refreshSheet(sheet,s,!paused)
    refresh()
  },
  compareCrews:()=>actions.damage(),
  inspectHullDamage:()=>actions.damage(),
  supportDeck:()=>actions.damage('support'),
  damage:(deck='main',backToRoutes)=>{
    if(!s.single)return
    show('Damage control',damageSheet(s,false,deck),backToRoutes?'Back to comparison':damageReturn(),false,'damageControl')
    panel.querySelector('[data-act=close]').focus({preventScroll:true})
    const sheet=$('damageSheet')
    if(backToRoutes){
      sheet.backToRoutes=backToRoutes
      sheet.querySelector('.sheetClock').hidden=true
      sheet.querySelector('.sheetStep')?.remove()
    }
    sheet.onchange=e=>{
      if(e.target.id!=='pairSupport')return
      refreshSheet(sheet,s,false,Number(e.target.value))
      $('pairSupport')?.focus({preventScroll:true})
    }
    sheet.deckChanged=()=>refreshSheet(sheet,s,sheet.dataset.live==='true')
    import('./interior.js').then(({inspect})=>inspect(sheet,s)).catch(()=>{
      if(sheet.isConnected&&sheet.closest('dialog[open]'))planView(sheet,s)
    })
  },
  patch:()=>{if(order(s,'patch')){stopReason='';crewSound('crewStart');processCrew()}refresh()},
  viewFlight:async()=>{
    if(flightCamera)return returnToSable()
    if(!canViewFlight(s)||photo)return
    manualCamera()
    focusId=null
    render?.cut()
    flightCamera=true
    if(!external)await actions.external()
    else refresh()
    if(flightCamera)act('returnSable').focus()
  },
  viewIncoming:async()=>{
    if(s.battle?.incoming?.phase!=='confirmed')return
    returnToSable()
    if(!external)await actions.external()
    if(external&&patrolLayout(s))$('cameraToggle').focus({preventScroll:true})
  },
  evade:()=>{
    if(!order(s,'evade'))return
    crewSound('crewAck','Evading · Launches suspended')
    refresh()
  },
  huntExits:()=>{
    // Never let a stale review button fall through to an immediate divert.
    if(!panel.open&&!act('huntExits').hidden&&exitShortcut()==='Compare exits')actions.switchLane()
  },
  breakOff:()=>{
    if(!order(s,'breakOff'))return
    crewSound('crewAck','Break off · Hold fire')
    refresh()
  },
  declinePatch:()=>{
    if(order(s,'declinePatch')){
      const skip=s.battle.patchSkips?.at(-1)
      if(skip)crewNotice={text:skip.line,incident:skip.incident,left:2000}
      else stopReason=patchSaved
    }
    refresh()
  },
  pump:()=>{order(s,'pump');refresh()},
  repair:()=>{
    if(s.battle&&floodRisk(s)){
      return show('Flooding warning','<p>The crew must leave the pumps for one minute. At the current leak rate, Sable will flood before repairs finish.</p>'+button('acceptRepair','Start repairs anyway'),cancelBack)
    }
    actions.acceptRepair()
  },
  acceptRepair:()=>{
    panel.close()
    const busy=s.repairing
    order(s,'repair')
    if(!busy&&s.repairing){
      if(s.single)crewSound('crewStart')
      processCrew()
    }
    refresh()
  },
  level:()=>{if(s.goal.level!==undefined&&!s.battle.own.trim)order(s,'depth',s.goal.level);refresh()},
  changeLane:()=>actions.switchLane(),
  cuts:()=>{
    prefs.followHits=!prefs.followHits
    wakeCamera=!scope.active&&!flightCamera&&autoCamera()&&!!s.battle.wake?.run
    startWeaponView()
    options()
    refresh()
  },
  watchEvent:async()=>{
    if(!s?.single)return
    if(weaponTrack(s)?.visible)return actions.trackWeapon()
    const review=stationReview(s)
    if(review){
      show('Station orders',review.html,'',true,'stationOrders')
      focusBoard()
      return
    }
    if(eventReadout(s).cargo)return actions.brief()
    const id=eventReadout(s).id
    if(!id||!canObserve(id))return
    manualCamera()
    wakeCamera=!!s.battle.wake?.run
    focusId=id
    if(!external)await actions.external()
    render?.cut();refresh()
  },
  stationSpeed:()=>{
    if(!panel.open||!$('stationReview'))return
    const review=stationReview(s)
    if(!review?.change)return
    cancelSeek()
    order(s,'speed',review.speed)
    panel.close()
    refresh()
  },
  briefStores:()=>actions.briefCrew(2),
  briefPauseCrew:()=>actions.briefCrew(-1),
  briefCrew:job=>{
    if(!panel.open||!panel.querySelector('.diversion')||!canWithdraw(s))return
    if(job===-1?s.battle.support.active<0:job!==2||!canAssignStores(s))return
    if(!order(s,'support',job))return
    cancelSeek()
    paused=true
    rate=1
    acc=0
    stopReason=job===-1?'Support paused':'Stores assigned · Work starts on resume'
    refresh()
    actions.brief()
    panel.querySelector('[data-act=close]').focus({preventScroll:true})
    panel.querySelector('.briefBody').scrollTop=0
  },
  shallowLayer:()=>actions.setLayer(38),
  deepLayer:()=>actions.setLayer(150),
  setLayer:depth=>{
    if(!panel.open||!panel.querySelector('#seaBrief')||!s.battle?.current||s.battle.own.trim)return
    order(s,'depth',depth)
    cancelSeek()
    paused=true
    rate=1
    acc=0
    stopReason='Depth ordered · '+depth+' m · {pause} to resume'
    panel.close()
    refresh()
  },
  keepOrders:()=>actions.close(),
  arrivalWatch:()=>actions.commitWatch('arrivalWatch'),
  bookWatch:()=>actions.commitWatch('bookWatch'),
  commitWatch:key=>{
    if(!panel.open||!panel.querySelector('[data-act='+key+']')||!order(s,key))return
    cancelSeek()
    paused=true
    rate=1
    acc=0
    stopReason=s.battle.report
    panel.close()
    refresh()
  },
  fileDiversion:()=>{
    if(!panel.open||!panel.querySelector('[data-act=fileDiversion]')||!order(s,'fileDiversion'))return
    cancelSeek()
    paused=true
    rate=1
    acc=0
    stopReason=s.battle.report
    panel.close()
    refresh()
  },
  askWithdraw:()=>{
    if(!canWithdraw(s))return
    const origin=panel.dataset.screen==='battleOrders'?'brief':'menu'
    show('Abandon the Kelda assignment?',returnCheck(s)+button('confirmWithdraw','Abandon assignment'),'Keep assignment')
    panel.querySelector('[data-act=confirmWithdraw]').backToOrders=()=>{
      actions[origin]()
      panel.querySelector('[data-act=askWithdraw]')?.focus()
    }
    panel.querySelector('[data-act=close]').focus()
  },
  confirmWithdraw:()=>{
    if(!panel.open||!panel.querySelector('[data-act=confirmWithdraw]')||!order(s,'withdraw'))return
    cancelSeek()
    paused=true
    rate=1
    acc=0
    stopReason=s.battle.report
    panel.close()
    refresh()
  },
  takePilot:()=>actions.stationChoice('takePilot'),
  handover:()=>actions.stationChoice('handover'),
  stationChoice:key=>{
    if(!panel.open||!$('stationReview')||!order(s,key))return
    cancelSeek()
    paused=true
    acc=0
    stopReason=s.battle.report
    panel.close()
    refresh()
  },
  bookExit:()=>{
    if(!panel.open||!$('passageReview')||!order(s,'bookExit'))return
    panel.close()
    // A reservation disables Port waits during repair. Keep keyboard focus
    // on the receipt when the opener can no longer receive it.
    const opener=document.activeElement
    refresh()
    if(!opener.disabled&&opener!==document.body&&opener.getClientRects().length)return
    if($('game').classList.contains('patrolShell')){
      // The task carries the booking and opens the updated terms on Enter.
      desk.close(false)
      $('patrolTaskNow').focus({preventScroll:true})
      return
    }
    const receipt=document.querySelector('#watchLine .booked')
    if(receipt){
      receipt.tabIndex=-1
      receipt.focus({preventScroll:true})
    }
  },
  switchLane:(fromBrief=false)=>{
    if(isPilot(s.battle?.duty)){
      if(bookingDue(s))offerPilot()
      return
    }
    if(s.repairing&&exitOffer(s)){
      showPage('portWaits',`<section id="passageReview">
        <div class="routeReadings">
          <header>${reviewTime(s)} · Repair ${s.repairing} s</header>
          ${portTerms(s)}
          <p>Booking leaves helm orders unchanged.</p>
        </div>
        <footer><button data-act="close">Keep waits</button>${bookingButton(s)}</footer>
      </section>`,'')
      refresh()
      return
    }
    if(!needsPassageReview(s)){order(s,manualOrders(s)?'selectExit':'divert');refresh();return}
    const comparison=comparePassages(s)
    if(!comparison)return
    showPage('compareExits',passageMarkup(s,comparison,{fromBrief,paused,seeking,rate,reset:recentHoldLoss(s,review)}),'')
    if(fromBrief)$('passageReview').backToOrders=()=>{
      actions.brief()
      panel.querySelector('[data-act=briefExits]')?.focus()
    }
    $('passageReview').draft={statement:comparison.statement,guidedTrack:comparison.guidedTrack,sameCourse:manualOrders(s)&&!s.battle.guided,goal:comparison.goal,current:comparison.current.projection,waypoint:null,proposed:comparison.alternate.projection}
    refresh()
    const confirm=act('confirmPassage')
    confirm.onclick=e=>{
      e.stopPropagation()
      if(!panel.open||!panel.contains(confirm)||confirm.disabled)return
      confirm.disabled=true
      cancelSeek()
      order(s,manualOrders(s)?'selectExit':'divert')
      panel.close()
      refresh()
    }
  },
  guideReturn:()=>{
    if(!panel.open||!panel.querySelector('#passageReview [data-act=guideReturn]')||!guideReturn(s,order))return
    cancelSeek()
    panel.close()
    refresh()
  },
  guide:guideOrder,
  course:()=>{
    if(s.battle?.plan)return guideOrder()
    if(s.battle&&inside(s))return actions.brief()
    if(buoyApproach()){
      order(s,'speed',10);order(s,'depth',20);refresh()
    }else if(s.rescue?.active&&distance()<=s.goal.radius&&s.targetSpeed>0){
      order(s,'speed',0);refresh()
    }else steer(s.goal)
  },
  divert:()=>{
    order(s,'divert')
    steer(s.goal)
    paused=true
    refresh()
  },
  measure:()=>{
    if(measuring)endMeasure()
    else if(!external&&s.battle?.reports166&&!$('map').classList.contains('overview')){
      measuring=true
      ruler.start()
      $('map').focus({preventScroll:true})
    }
    refresh()
  },
  clearMeasure:()=>{
    endMeasure()
    ruler.clear()
    $('map').focus({preventScroll:true})
    refresh()
  },
  waypoint:()=>{
    if(manualOrders(s))return
    if($('map').classList.contains('overview'))map.adjust('reset',s)
    plotting=!plotting
    plotError=''
    refresh()
  },
  direct:()=>{if(manualOrders(s))return;if(s.battle.bluewater)return proposeDetour(null);order(s,'waypoint',null);refresh()},
  chart:()=>{
    if(quickPatrol)tips.complete('chart')
    if(s?.battle?.weapon)wakeCamera=false
    view(false)
    refresh()
  },
  external:async(opening=false,activateLens,track=false)=>{
    leaveStation()
    const request=seaRequest={opening:opening||!render||seaRequest?.opening,track}
    if(track&&!render)refresh()
    try{
      if(!render){
        const ocean=await import('./ocean.js')
        if(request!==seaRequest)return
        render=ocean.createOcean($('sea'))
        render.onOrbit=wheel=>{
          if(photo){$('orbit').value='free';return}
          manualCamera(true)
          if(!wheel)$('watch').classList.add('orbiting')
        }
        render.onOrbitEnd=()=>$('watch').classList.remove('orbiting')
        render.onPin=held=>{
          cameraCue(held?'Fixed':null)
          const button=act('pinCamera')
          button.setAttribute('aria-pressed',String(held))
          button.textContent=held?'Follow Sable':'Fix camera'
          button.title=held?'Resume following Sable (G)':'Hold the camera in place for up to 500 m (G)'
        }
      }
      for(const pose of recentCourse)render.sample(pose)
      recentCourse.length=0
      render.sample(s)
      // Continue can arm a chase before the exterior is open. An explicit
      // lens request has priority over that pending camera choice.
      if(activateLens){
        wakeCamera=false
        focusId=null
      }
      view(true)
      if(request.returnBoat&&inWake())returnToSable()
      // Install the lens before the first submission. An exterior frame
      // behind the reticle would briefly show Sable through her own mast.
      if(activateLens)activateLens()
      refresh()
      // Charge neither the import nor the initial scene submission to the player.
      if(request.opening&&external){
        drawSea(performance.now()/1000,true)
        last=performance.now()
      }
      seaRequest=null
      return true
    }catch(err){
      if(request!==seaRequest)return
      console.error(err)
      if(request.opening)paused=true
      view(false)
      refresh()
      show('Exterior view unavailable','A WebGL2 graphics context is required. The chart remains available.')
    }
  }
}
// Settle an open, running sheet up to the user action. Never apply a new
// assignment to elapsed time, or to a breach that arrived during a slow frame.
function settleSheet(action){
  const sheet=panel.open&&$('damageSheet')
  if(!sheet||sheet.dataset.live!=='true'||paused)return true
  const now=performance.now(),incident=s.battle.lastOwn
  const advanced=advanceClock(Math.max(0,now-last),true)
  last=now
  if(s.result)return false
  if(advanced){
    refresh()
    refreshSheet(sheet,s,!paused)
    if(action!==undefined&&(incident!==s.battle.lastOwn||
      ![...sheet.querySelectorAll('[data-detail]:enabled')].some(el=>el.dataset.detail===action)))return false
  }
  if(action===undefined)sheet.animateWater(s.time+acc)
  return true
}
// Keep nested navigation on the current dialog content. Replacing the
// sheet also drops its return path, including when a repair is accepted.
function returnFromCrew(){
  const back=panel.querySelector('[data-act=confirmWithdraw]')?.backToOrders||$('passageReview')?.backToOrders||$('damageSheet')?.backToRoutes||panel.querySelector('[data-confirm-bay]')?.backToCrew
  if(!back)return false
  back()
  return true
}
document.onclick=e=>{
  const target=e.target.closest('button')
  if(target?.dataset.nextBreach&&panel.open&&s?.single){
    const sheet=$('damageSheet'),incident=s.battle.lastOwn
    if(!sheet||!sheet.contains(target)||!settleSheet()||incident!==s.battle.lastOwn)return
    if(target.disabled||target.getAttribute('aria-pressed')==='true')return
    const draft=sheet.querySelector('#pairSupport')?.value
    stand(target.dataset.nextBreach)
    refreshSheet(sheet,s,sheet.dataset.live==='true',draft==null?undefined:Number(draft))
    return
  }
  if(target?.dataset.focusPump!==undefined&&panel.open&&s?.single){
    const sheet=$('damageSheet')
    if(!sheet||!settleSheet()||!order(s,'pumpFocus',Number(target.dataset.focusPump)))return
    const job=$('pairSupport')?.value
    refreshSheet(sheet,s,sheet.dataset.live==='true',job==null?undefined:Number(job))
    refresh()
    return
  }
  if(target?.dataset.report)return inspectGroup(target.dataset.report)
  if(target?.dataset.ship)return observeMember(target.dataset.ship)
  if(target?.dataset.member){sound?.cue('click');return selectTrack(target.dataset.member)}
  if(target?.dataset.card!==undefined&&panel.open&&$('wakePanel')){
    if(order(s,'card',Number(target.dataset.card))){panel.close();refresh()}
    return
  }
  if(target?.dataset.support!==undefined&&s?.single&&panel.open){
    const sheet=$('damageSheet'),job=Number(target.dataset.support)
    if(!sheet||sheet.dataset.deck!=='support'||!settleSheet())return
    if(order(s,'support',job)){
      crewSound(job<0?'crewCancel':'crewAck')
      refreshSheet(sheet,s,sheet.dataset.live==='true')
      refresh()
    }
    return
  }
  if(target?.dataset.detail!==undefined&&s?.single&&panel.open){
    const key=target.dataset.detail
    const pumping=target.dataset.running
    if(!settleSheet(key))return
    if(key==='pump'&&pumping!==undefined){
      const sheet=$('damageSheet')
      if(sheet?.dataset.deck!=='support'||String(!!s.battle.pumping)!==pumping||target.disabled)return
      if(order(s,'pump')){
        refreshSheet(sheet,s,sheet.dataset.live==='true')
        refresh()
      }
      return
    }
    if(key==='hull')return actions.repair()
    if(key==='cancelResume'){
      if(order(s,'cancelResume')){
        refreshSheet($('damageSheet'),s,!paused&&$('damageSheet').dataset.live==='true')
        refresh()
      }
      return
    }
    const job=$('pairSupport')?Number($('pairSupport').value):undefined
    const plan=withSupport(s,job)
    const paired=plan!==s
    if(key==='only'&&!paired)return
    if(key==='patch'||key==='pump'||key==='only'){
      if(paired&&!order(s,'support',job))return
      const back=$('damageSheet').backToRoutes
      if(!back)panel.close()
      if(key==='only'){crewSound(job<0?'crewCancel':'crewAck');refresh()}
      else actions[key]()
      back?.()
    }else{
      if(!/^\d+$/.test(key))return
      const priority=Number(key)
      if(floodRisk(plan)){
        const back=$('damageSheet').backToRoutes
        const support=paired?' data-job-id="'+job+'"':''
        show('Flooding warning','<p>The crew will be overwhelmed before this repair finishes.</p><button data-confirm-bay="'+priority+'"'+support+'>Start repairs anyway</button>',cancelBack)
        if(back){
          panel.querySelector('[data-confirm-bay]').backToCrew=()=>{
            actions.damage('main',back)
            const sheet=$('damageSheet')
            if(paired)refreshSheet(sheet,s,false,job)
            sheet.querySelector('[data-detail="'+key+'"]')?.focus()
          }
          panel.querySelector('[data-act=close]').focus()
        }
        return
      }
      if(paired&&!order(s,'support',job))return
      order(s,'priority',priority)
      actions.acceptRepair()
    }
    return
  }
  if(target?.dataset.confirmBay!==undefined&&s?.single&&panel.open){
    if(target.dataset.jobId!==undefined&&!order(s,'support',Number(target.dataset.jobId)))return
    order(s,'priority',Number(target.dataset.confirmBay))
    actions.acceptRepair()
    return
  }
  if(target?.dataset.region!==undefined){period=+target.dataset.region;slot=3;periods('[data-region="'+period+'"]');return}
  if(target?.dataset.slot!==undefined){slot=+target.dataset.slot;periods('[data-slot="'+slot+'"]');return}
  if(target?.dataset.unit){selectTrack(target.dataset.unit);return}
  if(target?.dataset.voyage!==undefined){
    return updateTheatre({...theatre,voyage:{job:+target.dataset.voyage,route:null,elapsed:0}})
  }
  if(target?.dataset.job!==undefined){
    if(staleBoard(fleetSlot(theatre.region)))return
    sound??=createSound()
    start(sortie(theatre,+target.dataset.job))
    return
  }
  if(target?.dataset.pick!==undefined)return selectAssignment(target)
  if(target?.dataset.sector!==undefined){
    if(staleBoard(line))return
    sound??=createSound()
    start(sortie(front,+target.dataset.sector))
    return
  }
  if(target?.dataset.rate){
    cancelSeek()
    rate=+target.dataset.rate
    refresh()
    // After committing a patrol rate, Space still controls the clock.
    // Cancelling the chooser instead leaves focus on its opener.
    if($('game').classList.contains('patrolShell'))act('pause').focus({preventScroll:true})
    sound?.cue('click')
    return
  }
  const a=target?.dataset.act
  if(!a)return
  if(target===patrolBrief)target.focus({preventScroll:true})
  if(a==='coast')plotting=false
  sound??=createSound();sound.cue('click')
  if(Object.hasOwn(actions,a))actions[a]();else{map.adjust(a);refresh()}
}
// Clicking an inert chart control behind the heading review must not
// move focus to the dialog itself and strand the keyboard choice.
panel.addEventListener('mousedown',e=>{
  if(e.target===panel&&panel.dataset.screen==='reviewHeading')e.preventDefault()
})

// One press can back out of a nested choice. Its repeats must not reach
// the parent screen or trigger the dialog's native cancel and resume play.
panel.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing)return
  if(e.repeat){
    e.preventDefault()
    e.stopPropagation()
  }else if(!e.defaultPrevented)backWithinPause(e)
},true)
// Chromium can make successive native dialog cancels non-cancelable.
// Handle nested screens before that default action can resume the patrol.
function backWithinPause(e){
  const lossBack=panel.querySelector('#lossBack')
  if(lossBack){e.preventDefault();lossBack.click();return true}
  if(saving){e.preventDefault();return true}
  if($('keyConflict')&&!$('keyConflict').hidden){
    e.preventDefault()
    $('cancelKeys').click()
    return true
  }
  if(s&&!s.result&&panel.querySelector('[data-act=menu]')){
    e.preventDefault()
    actions.menu()
    return true
  }
  return false
}
panel.oncancel=e=>{
  const review=panel.querySelector('#singleReview[open]')
  if(review){
    e.preventDefault()
    review.open=false
    review.querySelector('summary').focus()
    return
  }
  const keep=panel.querySelector('[data-keep-board]')
  if(keep){e.preventDefault();keep.click();return}
  if(backWithinPause(e))return
  if(s?.result||!settleSheet()||returnFromCrew())e.preventDefault()
}
document.onkeydown=e=>{
  if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.repeat&&['Enter','NumpadEnter','Space'].includes(e.code)&&
     (e.target===document.body||e.target===$('map')||e.target.closest('button'))){
    e.preventDefault()
    return
  }
  if(e.target.dataset?.pick!==undefined&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
    e.preventDefault()
    const choices=[...panel.querySelectorAll('[data-pick]:enabled')]
    const step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
    const index=e.key==='Home'?0:e.key==='End'?choices.length-1:(choices.indexOf(e.target)+step+choices.length)%choices.length
    return selectAssignment(choices[index])
  }
  // Native typeahead includes D (Drive), H (Helm) and T (Trim).
  if((e.target===$('priority')||e.target===$('readShip')||e.target===$('sightLink'))&&e.code!=='Escape')return
  if(panel.open&&e.code==='KeyQ'&&!e.shiftKey&&panel.querySelector('[data-act=briefExits]')){
    e.preventDefault()
    if(!e.repeat)actions.briefExits()
    return
  }
  if(s?.single&&e.code==='KeyD'&&!e.repeat){
    if(panel.open&&$('passageReview')&&act('reviewCrew')){
      e.preventDefault()
      actions.reviewCrew(e.shiftKey?'support':'main')
      return
    }
    const sheet=panel.open&&$('damageSheet')
    if(sheet){
      e.preventDefault()
      const deck=e.shiftKey||sheet.dataset.deck==='main'?'support':'main'
      sheet.querySelector('button[data-deck='+deck+']').click()
      return
    }
    if(e.shiftKey&&!panel.open&&!s.result&&!photo){e.preventDefault();actions.supportDeck();return}
  }
  if(!s&&!panel.open){
    const current=document.activeElement===document.body?menu.querySelector('.preferred'):document.activeElement
    if(e.code==='ArrowDown'||e.code==='ArrowUp'){
      e.preventDefault()
      const items=titleItems(),i=items.indexOf(current)
      items[i<0?0:(i+(e.code==='ArrowDown'?1:-1)+items.length)%items.length].focus()
    }else if(['Escape','ArrowLeft'].includes(e.code)&&titlePage!=='mainChoices'){
      e.preventDefault()
      if(!e.repeat)titleBack()
    }else if((e.code==='ArrowRight'&&current?.dataset.open)||(e.code==='Enter'&&document.activeElement===document.body)){
      e.preventDefault()
      if(!e.repeat)current?.click()
    }
    return
  }
  if(!s||panel.open||s.result)return
  if(e.code==='Escape'&&!scope.active&&!$('sightBook').hidden&&$('weaponDrawer').hidden&&$('patrolDesk').hidden){
    e.preventDefault()
    if(!e.repeat)$('closeSights').click()
    return
  }
  // The lens button stays visible during order review. Its binding must
  // work there too, without taking Escape or arrows from an open drawer.
  const deskClear=$('patrolDesk').hidden
  const lensKey=e.code===prefs.keys.scope&&(deskClear||$('patrolDesk').dataset.page==='Contacts')
  if(!photo&&!station&&!listening&&(lensKey||deskClear&&$('weaponDrawer').hidden)&&scope.key(e,prefs.keys)){
    e.preventDefault()
    return
  }
  if(e.target===$('map')&&!external&&!seaRequest&&map.navigate(e.key,e.shiftKey)){
    e.preventDefault()
    return
  }
  if(e.repeat)return
  if(photo){
    if(['Escape','KeyP'].includes(e.code)){e.preventDefault();setPhoto(false)}
    return
  }
  if(e.code==='Space'&&e.target.closest('#crewCall button'))return
  if($('game').classList.contains('patrolShell')){
    if(e.target===$('map')&&e.key==='Enter'&&!external&&!seaRequest&&!measuring&&!plotting&&$('patrolDesk').hidden){
      e.preventDefault()
      map.cancelDrag()
      const members=s.battle.convoy?.members??[]
      // Match the order of the public roster followed by civilian reports.
      const roster=[...watchView(s).contacts,...members]
      const groups=map.groups().map(ids=>({
        ids,names:roster.filter(v=>ids.includes(v.id)).map(v=>subjectName(s,v.id))
      }))
      desk.names(members,null,groups)
      return
    }
    if(e.code==='Escape'&&!$('weaponDrawer').hidden&&(e.target.closest('#boatCommand')||$('patrolDesk').hidden)){
      e.preventDefault()
      setWeapons(false)
      return
    }
    if(e.code==='Escape'&&!$('patrolDesk').hidden){e.preventDefault();desk.back();return}
    if(e.code==='KeyH'||e.code==='KeyO'){e.preventDefault();return}
    if(e.code==='Escape'&&e.target.closest('#depthAhead')){
      e.preventDefault()
      $('toggleAhead').click()
      return
    }
    if(e.code==='Space'&&e.target.closest('#top .timer button, #top button[data-act=watchHistory], #sightBook button, #mastBank button, #opticalControls button, #dismissTips, #patrolDesk, #boatCommand, [data-act=trackWeapon], [data-act=returnSable], #ownWeapons, button[aria-controls="patrolDesk"], #helm button, #helm input, #depthAhead button'))return
  }
  if(measuring&&e.code==='Escape'){e.preventDefault();endMeasure();refresh();return}
  if(e.code==='KeyY'&&!$('toggleAhead').hidden&&!e.target.closest('input,textarea,select,[contenteditable]')){
    e.preventDefault()
    // Closing the graph can leave focus on the pressed chart.
    map.cancelDrag()
    $('toggleAhead').click()
    return
  }
  if(e.code==='Home'&&s.battle&&!e.shiftKey&&!e.target.closest('select,input,textarea,[contenteditable]')){
    e.preventDefault()
    returnToSable()
    return
  }
  if((e.code==='KeyU'&&!listenButton.hidden)||(listening&&e.code==='Escape')){
    e.preventDefault()
    actions.listen()
    return
  }
  // Never let a read-only shortcut fall through to an immediate divert or booking.
  if(e.code==='KeyQ'&&!e.shiftKey&&s.single&&exitShortcut()){
    if(e.target.closest('select,textarea,input,[contenteditable],#helm[data-editor] .control-line')&&
       !e.target.matches('#helm input[type=range]'))return
    e.preventDefault()
    actions.switchLane()
    return
  }
  if(e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!plotting&&(external?formationOrigin:chartOrigin)){
    e.preventDefault()
    if(external)restoreFormation()
    else actions.pair()
    return
  }
  if(e.code==='KeyG'&&scope.active){e.preventDefault();return}
  if(e.code==='KeyG'&&canHoldView()){
    e.preventDefault()
    if(e.shiftKey)actions.holdView()
    else actions.pinCamera()
    return
  }
  if(e.shiftKey&&e.code==='KeyG')return
  if((external&&formation&&(e.code==='KeyL'||e.code==='KeyG'))||(e.code==='KeyG'&&canFixShip())){
    e.preventDefault()
    if(e.code==='KeyG')actions.lockFrame()
    else actions.shipLabels()
    return
  }
  if(e.code===prefs.keys.log){
    e.preventDefault()
    actions.log()
    return
  }
  if(e.code==='KeyH'&&s.single){
    e.preventDefault()
    actions.helmSize()
    return
  }
  if(e.code==='KeyI'&&!plotting&&s.single&&s.battle.convoy){
    e.preventDefault()
    actions.convoyReport()
    return
  }
  if(plotting&&e.code==='Escape'){e.preventDefault();actions.waypoint();return}
  if(external&&e.code==='KeyP'){e.preventDefault();setPhoto(true);return}
  const a=e.code===prefs.keys.pause?'pause':e.code===prefs.keys.view?(external?'chart':'external'):
    e.code===prefs.keys.rate?'rate':{KeyW:'watchEvent',KeyC:'combat',KeyD:'damage',KeyJ:'patch',KeyB:'pump',KeyO:'fold',KeyM:'wide',KeyN:'nextEvent',Escape:'menu'}[e.code]
  if(a){e.preventDefault();actions[a]()}
}
// A container query can hide the focused speed button before resize fires.
// Transfer focus only when the other selector actually replaced it.
$('top').addEventListener('focusout',({target,relatedTarget})=>{
  if(relatedTarget||!target.matches('[data-rate],[data-act=rate]')||target.getClientRects().length)return
  const next=target.hasAttribute('data-rate')?act('rate'):$('top').querySelector('[data-rate].active')
  if(next?.getClientRects().length)next.focus({preventScroll:true})
})
window.onresize=()=>{scene.invalidate();if(s)refresh()}
window.addEventListener('pagehide',event=>{
  // A cached page already retains the live simulation.
  if(!event.persisted)checkpointTab(s,inputs,undefined,{manualJournal,pending:tabSlot?.value})
})
document.onvisibilitychange=()=>{
  meter.reset()
  adaptive.sample(performance.now(),false)
  if(!document.hidden)return
  map.cancelDrag()
  render?.cancelOrbit()
  // The browser may stop animation frames before the next mix update.
  sound?.update(watchView(s),true,0)
  if(s&&!s.result){
    cancelSeek()
    if(photo)wasPaused=true
    paused=true
    // Hiding the tab changes the exit mode even during a historical review.
    if(panel.open&&$('watchHistory'))panel.querySelector('[data-act=close]').textContent=watchBack(paused,rate,seeking)
    refresh()
  }
}
function tick(){
  if(bookingDue(s))return offerPilot()
  const archivedDue=seeking&&archivedReportDue(s)
  const heatBefore=s.battle?.drive?.heat
  const coasting=seeking&&s.battle?.bluewater&&!s.battle.guided&&!s.repairing&&!s.targetSpeed&&s.speed>0
  const brakeMark=seeking&&s.battle?.waypoint?.stop&&s.battle.waypoint
  const outside=seeking&&!bergenNear(s)
  const yielding=seeking&&yieldNearOuter(s)
  const phase=s.phase,danger=s.damage,d=distance(),entry=s.log[0]
  const held=suspended(s)
  const priorJob=s.battle?.support?.active
  const budgetBefore=seeking&&priorJob>=0?s.battle.support.left:undefined
  const focus=seeking&&priorJob===-1?s.battle.pumpFocus:undefined
  const waiting=focus!=null&&supportState(s,focus).blocked
  const finishing=s.repairing===1||s.battle?.patch?.remaining===1
  const active=s.rescue?.active,ready=s.rescue?.ready
  poses.sample(s)
  if(!render){
    const {x,y,heading,depth,speed,time}=s
    recentCourse.push({x,y,heading,depth,speed,time})
    if(recentCourse.length>38)recentCourse.shift()
  }
  const patchExpiry=closingPatch(s)
  // Capture live events before a batch of ticks can pass the Watch display window.
  if(patchExpiry&&!panel.open)crewNotice={text:patchExpiry,incident:s.battle.lastOwn,left:2000}
  step(s)
  const crewCue=processCrew()
  if(s.single)review.push(reviewFrame(s,patchExpiry))
  render?.sample(s)
  breaches.sample(s)
  if(s.battle?.cue)sound.cue(s.battle.cue)
  const threat=threatCue(s)
  if(threat){
    const [cue,label]=threat
    if(s.battle.cue!==cue)sound.cue(cue)
    showCrewCaption(crewCue?label+' · '+s.battle.watchNote:label)
  }
  if(inWake()&&s.battle.weapon?.end===s.time&&rate>1){cancelSeek();rate=1;acc=0}
  if(s.single&&!s.battle.career?.war&&s.battle.secured===s.time)sound.cue('secured')
  if(s.result){
    updateListening()
    if(!s.battle?.career?.war||s.result!=='win')sound.cue(s.result)
    summary()
    return
  }
  if(s.battle){
    const latest=s.log[0]
    const preparing=s.battle.career?.war&&(s.battle.prepared||s.battle.pending)
    const report=(!prefs.convoyStops||preparing)&&latest===convoyEvent(s.battle.convoy,s.time)?s.log[1]:latest
    const approach=outside&&bergenNear(s)
    const arrived=d>s.goal.radius&&inside(s)
    const resumed=resumedOutlook(s,yielding)
    const braking=brakeMark&&!s.battle.waypoint&&!s.targetSpeed
    const rested=coasting&&!s.speed
    const reopened=waiting&&supportState(s,focus).available
    const margin=budgetBefore!==undefined&&(s.battle.support.left<budgetBefore||s.deadline-s.time<=budgetBefore)&&
      s.battle.support.active===priorJob?crewMargin(s,priorJob):null
    const lastChance=margin?.spare===0
    const crewReport=seeking&&reportEvent(s,archivedDue)
    if(seeking&&(lastChance||braking||rested||reopened||entry!==report||arrived||approach||resumed||crewReport)){
      cancelSeek()
      if(braking){
        const wide=Math.hypot(s.x-brakeMark.x,s.y-brakeMark.y)>waypointRadius
        stopReason=(wide?'W1 passed wide':'W1 reached')+' · braking to a stop.'
      }else if(entry!==report)stopReason=report
      else if(lastChance)stopReason=margin.jobs.join(' or ')+(s.deadline-s.time<=s.battle.support.left?
        ' · Last chance before deadline · Shift+D':' · Pause support to reserve crew time · Shift+D')
      else if(reopened)stopReason=workrooms[focus]+' reopened · Shift+D to assign crew'
      else if(rested)stopReason=s.battle.current?'Engines stopped · Check ground speed':'Stopped · Set speed to resume'
      else if(crewReport&&!arrived&&!approach&&!resumed)stopReason=crewReport
      else stopReason=arrived?'Arrived at '+s.goal.name:resumed||(s.battle.reports166?'Bergen near West exit · Compare exits':'Bergen within 1.8 km of West exit · Compare exits')
      paused=true
      acc=0
    }
    const supportEvent=priorJob>=0&&(s.battle.support.active<0||held!==suspended(s))
    const hunt=s.battle.flight?.phase==='hunt'&&s.battle.flight.history.at(-1).time===s.time
    if(prefs.assist&&rate>1&&(hunt||s.battle.incoming?.confirmed===s.time||s.battle.response?.warning===s.time&&!s.battle.response.outcome)){
      cancelSeek();rate=1;paused=true;acc=0
    }
    if(prefs.assist&&rate>1&&s.single&&(s.battle.lastOwn===s.time||finishing||supportEvent)){
      // Preserve the entire decision window after manually compressed play.
      if(s.battle.lastOwn===s.time){cancelSeek();rate=1}
      paused=true;acc=0
      stopReason=s.battle.lastOwn===s.time?(s.battle.leakAt===s.time?s.battle.leakReport:'Sable hit')+' · D for damage control':supportEvent?s.log[0]:'Main crew clear · '+waterReadout(s.battle.own).summary
    }
    if(prefs.assist&&s.battle.drive?.cooldown===60){paused=true;acc=0;stopReason='Drive overheated · cooling'}
    // The first queue report can arrive well after the offer opens.
    const bookingDueNow=s.time===bookingEnd-30&&s.battle.cargo?.revisions&&!bookingIssue(s)
    const revisionDue=bookingDueNow||s.time===watchEnd-30&&s.battle.cargo?.revisions&&!watchIssue(s)
    if((revisionDue||s.battle.cargo?.at===s.time)&&(prefs.assist||revisionDue&&seeking)&&rate>1&&!paused&&!unlocked(s.battle)){
      cancelSeek()
      rate=1
      paused=true
      acc=0
      stopReason=bookingDueNow?'Pilot booking closes at 04:00. Open Orders.':revisionDue?'Revised orders available until 06:00. Open Orders.':s.battle.cargo.message+' Open Orders.'
    }
    if(bookingDue(s))offerPilot()
    else if(s.battle.duty?.boardingEndedAt===s.time){
      cancelSeek()
      stopReason=s.battle.report
      paused=true
      acc=0
    }else if(s.battle.duty&&(s.time===60||s.time===180&&(!s.battle.secured||s.battle.secured===180)||s.time>180&&s.battle.secured===s.time)){
      cancelSeek()
      stopReason=pilotOffer(s)?dutyText(s):dutyEvent(s)
      paused=true
      acc=0
    }
    // Let dispatches and incident stops keep their own explanation.
    if(!paused&&heatDecision(heatBefore,s.battle.drive,rate,prefs.assist,seeking)&&liveForecast(s).trip){
      cancelSeek()
      paused=true
      rate=1
      acc=0
      stopReason='Drive heat'
    }
    if(station&&!photo)direct()
    if(s.battle.weapon&&wakeCamera&&!weaponTrack(s)?.visible){
      wakeCamera=false
      if(!scope.resume())render?.cut()
    }
    const event=external&&!scope.active&&!flightCamera&&!station&&!weaponTrack(s)&&autoCamera()&&cameraEvent(s)
    if(event&&canObserve(event.id)){
      if(s.single){
        const text=event.preview?'Following '+subjectName(s,event.id):event.id?'Impact · '+subjectName(s,event.id):'Sable hit'
        s.followNotice={text,until:s.time+4}
        if(event.preview)s.followNotice.following=event.id
      }
      focusId=event.id
      render.cut()
      // End this compressed batch exactly on the event, then stay live.
      if(rate>1){rate=1;acc=0}
    }
    return
  }
  if(!prefs.assist)return
  const nearRecorder=phase==='recover'&&d>1100&&distance()<=1100&&s.speed>6
  const nearBuoy=s.operation&&phase===s.phase&&d>1100&&buoyApproach()
  const atRaft=active&&d>s.goal.radius&&distance()<=s.goal.radius
  const tugArrived=active&&!ready&&s.rescue.ready&&distance()<=s.goal.radius
  if(phase!==s.phase||(!danger&&s.damage)||nearRecorder||nearBuoy||atRaft||tugArrived||(active&&s.rescued)){
    if(nearBuoy)s.log.unshift('Approaching '+s.goal.name+'. Set 10 kn and 20 m.')
    if(nearRecorder)s.log.unshift('Approaching recorder. Order 6 kn or less.')
    if(atRaft)s.log.unshift('Inside rescue area. Order stop and check Wren.')
    s.log.length=Math.min(32,s.log.length)
    paused=true;acc=0
  }
}
function advanceClock(dt,live){
  if(seaRequest?.opening)return false
  visual.advance(dt,false)
  acc+=(live?dt:Math.min(dt,1000))*rate/1000
  if(acc<1)return false
  while(acc>=1&&!paused&&!s.result){
    acc--;tick()
    if(live&&prefs.assist&&(s.battle.lastOwn===s.time||s.battle.patch?.finished===s.time)){
      paused=true;acc=0
    }
  }
  // Only automatic tick-boundary stops align. Manual pause and photos
  // keep the fractional pose the player was looking at.
  if(paused)poses.align()
  return true
}
function frame(now){
  const dt=Math.max(0,now-last);last=Math.max(now,last)
  const sheet=panel.open&&$('damageSheet')
  const live=sheet&&sheet.dataset.live==='true'
  const held=panel.open&&!live
  sound?.update(watchView(s),!s||paused||held||!!seaRequest?.opening,prefs.muted?0:prefs.volume,listening&&!panel.open?listenFocus:'mix',flightCamera)
  if(s){
    // Charge only time after presentation. Pause and modal views hold the notice.
    if(crewNotice&&!paused&&!panel.open&&!document.hidden&&!seaRequest?.opening){
      crewNotice.left-=dt
      if(crewNotice.left<=0)crewNotice=undefined
    }
    if(!paused&&!held&&advanceClock(dt,live)){
      refresh()
      if(live&&!s.result)refreshSheet(sheet,s,!paused)
    }
    if(live&&!s.result){
      if(paused&&sheet.dataset.live==='true')refreshSheet(sheet,s,false)
      sheet.animateWater(s.time+acc)
    }
    const active=!seaRequest?.opening&&!paused&&!held&&!s.result&&!document.hidden
    const sea=external&&!panel.open
    adaptive.sample(now,active&&sea&&!photo&&prefs.quality==='adaptive')
    if(active&&weaponPlot&&now-lastPlot>=50){
      map.draw(...weaponPlot,acc)
      lastPlot=now
    }
    if(sea)drawSea(now/1000)
    if(prefs.stats){
      const text=meter.sample(now,active,sea?'Exterior '+focusId:live?'Crew':'Chart')
      if(text!==null)$('stats').textContent=text+(active&&sea?' · '+$('sea').width+' px':'')
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
