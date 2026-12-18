import {combatReport} from './watch-stamps.js'
import {launchHold,warnIncoming,incomingTick} from './incoming-watch.js'
import {flightTick} from './flight-watch.js'
import {holdingFire,escortTick,warnEscort} from './escort-response.js'
import {advancePassage,advanceRelief,patrolTurn,interruptPassage,escortDutyNote} from './escort-passage.js'
import {roundNames,stocked} from './contact-watch.js'
import {ceasefireAt,accord} from './captain-calendar.js'
import {advanceCareer,secondaryTarget,warTarget} from './captain-watch.js'
import {moveCargo} from './cargo.js'
import {advanceFerry} from './ferry.js'
import {unlocked} from './withdrawal.js'
import {exitOffer,transferPilot} from './return-pilot.js'
import {updateDuty} from './patrol-duty.js'
import {crossingTraffic} from './bluewater.js'
import {moveConvoy,convoyEvent} from './convoy.js'
import {launchTrack,impactTrack} from './weapon-track.js'
import {beginWake,finishWake} from './resonance.js'
import {moveEscort,updateCrossing,escortAt} from './crossing.js'
import {validVoyage,voyageInfo,arrived} from './voyage.js'
import {newDrive,validDrive} from './drive.js'
import {seaState,weatherAt} from './weather.js'
import {primaryGate,setTraffic,moveTransit,convoyAtOuter,blocked,switchRoute} from './traffic.js'
import {periodOrder,regions,vesselFor} from './regions.js'
// A separate fictional campaign. Every unit in the sector is public.
// Outcomes use authored story beats, with no physical weapon model.
import {newFront} from './front.js'
import {condition,breach} from './integrity.js'
export const roster=[
  {id:'C04',name:'Petrel',role:'Submarine',kind:'sub',title:'Silent passage',task:'Hunt Petrel',effect:'Petrel leaves the theatre. Later patrols face fewer incidents.'},
  {id:'C05',name:'Kelda',role:'Supply ship',kind:'ship',title:'Broken convoy',task:'Stop the naval supply ship',effect:'Supply trips end. Damage to other units persists through refits.'},
  {id:'C07',name:'Skeld',role:'Radar station',kind:'site',title:'Dark coast',task:'Disable Skeld station',effect:'The island goes dark. Later withdrawals gain a minute.'},
  {id:'C06',name:'Tern',role:'Escort',kind:'ship'}
]
export function newTheatre(seed=1987,region){
  return {...newFront(seed),...(region===undefined?{}:{region}),journal:[],fleet:[0,0,0,0],report:'Three assignments. Five days. Your choice of order.'}
}
function validDay(c,e,index){
  if(!e||![-1,0,1,2].includes(e.job)||typeof e.won!=='boolean'||!Number.isInteger(e.time)||e.time<0)return false
  if(e.approach===undefined)return e.time<=435&&e.sailing===undefined
  if(c.region===undefined||e.job===-1||!['direct','tender'].includes(e.approach))return false
  const {arrival,window}=voyageInfo({...c,turn:index+1},{job:e.job,route:e.approach,elapsed:0})
  return e.sailing===arrival&&e.time<=435+window
}
export function validFleet(c){
  return Array.isArray(c?.fleet)&&c.fleet.length===4&&c.fleet.every(n=>[0,1,2].includes(n))&&c.turn<=5&&
    (c.region===undefined||[0,1,2,3].includes(c.region))&&
    Array.isArray(c.journal)&&c.journal.length===c.turn-(c.result?0:1)&&
    c.journal.every((e,i)=>validDay(c,e,i))&&
    validVoyage(c)&&(c.result==='win')===c.fleet.slice(0,3).every(n=>n===2)
}
export const status=v=>v.loss===2?v.kind==='site'?'Offline':'Lost':v.loss?'Damaged':v.kind==='site'?'Online':v.atAnchor?'At anchor':'Under way'
export const patrolWindow=(c,i)=>[330,280,375][i]+(c.fleet[2]===2?60:0)
export function assemble(s,legacy=false,version=7){
  const b=s.battle,c=b.c,i=b.index
  if(!roster[i]?.task||c.fleet[i]===2||c.result)throw Error('Assignment unavailable')
  if(c.voyage&&(legacy||version!==7||c.voyage.job!==i||!arrived(c)))throw Error('Approach incomplete')
  const offset=s.seed%220
  const region=regions[c.region]
  delete b.weather
  delete b.drive
  if(region&&!legacy&&version>=6)b.weather=seaState(c,i)
  if(region)s.storm=weatherAt(c,b.weather,0)
  const goal=primaryGate(i,s.seed,b.weather),exit=goal.name
  const positions=[[850,65,290,6,44],[-850,1150,94,8,0], [1350,1460,0,0,0],[-620,810,94,8,0]]
  s.contacts=roster.flatMap(({id,name,role,kind},j)=>{
    if(c.fleet[j]===2&&kind!=='site')return []
    const [x,y,heading,speed,depth]=positions[j]
    return [{id,name,role:kind==='site'&&periodOrder(c)==='Port blackout'?'Shore depot':role,kind,x:x+offset,y,heading,speed,depth,confidence:1,loss:c.fleet[j],hit:-100}]
  })
  s.deadline=patrolWindow(c,i)
  if(c.voyage)s.deadline+=voyageInfo(c,c.voyage).window
  s.goal=goal
  s.hazards=[{x:-1340,y:1550,radius:305,limit:20,name:'Shoal'},{x:1350+offset,y:1460,radius:150,limit:0,name:'Skeld'},{x:-1060,y:-650,radius:310,limit:22,name:'Spur'}]
  const target=roster[i]
  Object.assign(b,{version:4,plan:{type:'breakwater',leg:0,stops:[{...goal}],seconds:0},rival:target.name,
    selected:target.id,assigned:target.id,committed:null,strike:1,enemyAt:75,report:target.task+'. Then clear '+exit+'.'})
  delete b.race;delete b.times
  if(!legacy)setTraffic(s)
  if(region&&!legacy&&version===7){b.version=7;b.drive=newDrive()}
  s.log=[b.report]
}
export function validSortie(s){
  const b=s.battle,c=b.c
  if(!validFleet(c)||b.race!==undefined||b.times!==undefined||b.sunk||s.phase!=='contact'||![4,5,6,7].includes(b.version)||b.index>2||c.fleet[b.index]===2||typeof b.guided!=='boolean')return false
  if(c.voyage&&(b.version!==7||c.voyage.job!==b.index||!arrived(c)))return false
  if(b.version===7?!validDrive(b.drive):b.drive!==undefined)return false
  const ref={seed:s.seed,battle:{c,index:b.index}}
  assemble(ref,b.version===4,b.version)
  if(b.weather!==ref.battle.weather||b.version!==ref.battle.version)return false
  if(b.traffic?.diverted&&ref.battle.traffic)switchRoute(ref)
  if(JSON.stringify(b.traffic)!==JSON.stringify(ref.battle.traffic))return false
  if(b.traffic){
    const expected=ref.contacts.at(-1)
    moveTransit(expected,b.traffic,s.time)
    if(b.committed===expected.id||JSON.stringify(expected)!==JSON.stringify(s.contacts?.at(-1)))return false
    if(blocked(s)&&b.plan?.seconds)return false
  }
  const p=b.plan
  if(!p||p.type!=='breakwater'||!Number.isInteger(p.seconds)||p.seconds<0||p.seconds>=12||p.leg!==0||
    JSON.stringify(p.stops)!==JSON.stringify(ref.battle.plan.stops)||JSON.stringify(s.goal)!==JSON.stringify(ref.goal)||
    s.deadline!==ref.deadline||b.assigned!==ref.battle.assigned||b.rival!==ref.battle.rival||
    ![0,1].includes(b.strike)||s.contacts?.length!==ref.contacts.length)return false
  if(!Array.isArray(s.contacts)||!s.contacts.every(v=>v&&typeof v==='object'))return false
  const primary=s.contacts.find(v=>v.id===b.assigned)
  if(!primary||(primary.loss===2)!==!!b.secured||(b.secured!==undefined&&(!Number.isInteger(b.secured)||b.secured<1||b.secured>s.time)))return false
  const exists=id=>s.contacts.some(v=>v.id===id)
  const locked=s.contacts.find(v=>v.id===b.committed)
  if(p.seconds&&(!b.secured||Math.hypot(s.x-s.goal.x,s.y-s.goal.y)>s.goal.radius))return false
  if(b.pending&&(!locked||locked.loss===2||b.pending-s.time>(locked.kind==='site'?32:b.wake?36:18)))return false
  if(b.strike!==Number(b.committed!=='C07'&&!(b.index===2&&b.secured)))return false
  return exists(b.selected)&&(b.pending||b.committed===null)&&s.contacts.every((v,j)=>{
    const r=ref.contacts[j]
    return v.id===r.id&&v.name===r.name&&v.role===r.role&&v.kind===r.kind&&[0,1,2].includes(v.loss)&&v.loss>=r.loss&&
      Number.isInteger(v.hit)&&v.hit>=-100&&v.hit<=s.time&&Number.isFinite(v.depth)&&v.depth>=0&&v.depth<=220
  })
}
export const prepSeconds={single:4,heavy:24,vls:8}
export const weaponName=kind=>kind==='vls'?'VLS':kind==='heavy'?'Heavy torpedo':'Single torpedo'
const roundName=kind=>kind==='vls'?'VLS round':kind+' torpedo'
export function available(s,v,kind='single'){
  const b=s.battle
  if(!v||v.role==='Traffic'||v.loss===2||b.pending||s.result)return false
  if(b.career?.war){
    if(holdingFire(b)||b.seen164[v.id]!==true)return false
    if(!warTarget(b.career.mission,v.id)&&!secondaryTarget(b,v.id))return false
    return stocked(b,kind)&&(kind!=='vls'||v.kind==='ship')
  }
  if(kind==='vls')return false
  if(v.kind==='site')return b.index===2&&!!b.strike
  return b.ammo>0&&(v.id===b.assigned||v.id==='C06'||!v.loss)
}
function log(s,report,line,cue,duty){
  s.battle.report=line
  if(cue)s.battle.cue=cue
  report(s,line,duty)
}
// Capture the accepted order before a same-tick survey can replace its report.
// The captain may be inspecting an entirely different contact.
export function endPreparation(s,expired){
  const b=s.battle,{id,kind}=b.prepared
  const subject=s.contacts.find(v=>v.id===id).name+' · '+roundNames[kind]
  delete b.prepared
  const line=subject+(expired?' cancelled · report expired':' stood down by captain')+'. Round retained.'
  b.orderNotice={time:s.time,subject,expired}
  if(!expired)b.report=line
  combatReport(s,line,undefined,expired)
}
export function prepare(s,kind,report){
  const b=s.battle
  if(!b?.career?.war||s.result)return false
  if(kind==='cancel'){
    if(!b.prepared)return false
    endPreparation(s,false)
    return true
  }
  if(b.prepared||typeof kind!=='string'||!Object.hasOwn(prepSeconds,kind))return false
  const v=s.contacts.find(v=>v.id===b.selected)
  if(!available(s,v,kind))return false
  const seconds=prepSeconds[kind]
  if(b.choice)b.choice=kind
  delete b.orderNotice
  b.prepared={id:v.id,kind,readyAt:s.time+seconds}
  log(s,report,'Preparing '+roundName(kind)+' · '+v.name+' · '+seconds+' s.')
  return true
}
export function commit(s,report){
  const b=s.battle,v=s.contacts.find(v=>v.id===b.selected)
  if(launchHold(s)||!available(s,v,b.prepared?.kind))return false
  if(b.career?.war){
    const tube=b.prepared
    if(tube?.id!==v.id||tube.readyAt>s.time)return false
    if(tube.kind==='heavy')b.career.heavySpent=true
    delete b.choice
    b.committedKind=tube.kind
    delete b.prepared
  }
  b.committed=v.id
  b.pending=s.time+(v.kind==='site'?32:18)
  if(v.kind==='site')b.strike=0
  else{
    b.departure=s.time
    if(b.committedKind==='vls'){
      b.vlsSpent=true
      // Supply the separate round to the legacy wake so torpedo stock stays intact.
      b.wake.stock[b.wake.card]++
      beginWake(s,v)
      b.wake.run.span=8
      b.pending=s.time+24
    }else{
      b.ammo--
      beginWake(s,v)
    }
    launchTrack(s,v)
  }
  const message=b.career?.war?weaponName(b.committedKind)+' launched · '+v.name+'.':
    b.wake?.automatic?'Crew acknowledged · '+v.name+' · Pending.':
    (v.kind==='site'?periodOrder(b.c):'Torpedo')+' committed · '+v.name+'.'
  if(b.career?.war&&!v.loss){
    if(Object.hasOwn(b,'incoming')&&(v.kind==='sub'||b.passage?.escortDuty==='impact')){
      b.career.engagements.push({id:v.id,orderId:b.weapon.id})
      log(s,report,message,'departure')
      return true
    }
    b.career.engagements.push({id:v.id,enemyAt:s.time+90})
    log(s,report,message+' Sink '+v.name+' within 90 s to prevent a counterstrike.','departure')
  }else log(s,report,message,'departure')
  return true
}
export function runTheatre(s,report,finish,random){
  const b=s.battle
  const group=b.passage
  const event=advancePassage(group,s.contacts,s.time)
  if(group?.petrel){
    const dispatch=advanceRelief(group,s.contacts,b.sweep,s.time)
    if(dispatch&&b.seen164.C04&&b.seen164.C06&&(group.petrel.joined===s.time||b.seen164.C05))log(s,report,dispatch)
  }
  if(event==='release'){
    if(b.seen164.C06)log(s,report,b.seen164.C04?'Tern at anchor · Petrel continues alone.':'Tern · At anchor.',null,escortDutyNote(b,event))
  }else if(event==='arrival'){
    const seen=s.contacts.filter(v=>group.members.includes(v.id)&&b.seen164[v.id])
    if(seen.length)log(s,report,seen.map(v=>v.name).join(' and ')+' · At anchor.',null,escortDutyNote(b,event))
  }
  for(const v of s.contacts){
    if(v.role==='Traffic'){
      const t=b.traffic
      moveTransit(v,t,s.time)
      if(s.time===t.closes||s.time===t.opens)log(s,report,t.main.name+(s.time===t.closes?' closed for traffic.':s.single?' · transit clear.':' open again.'))
      continue
    }
    if(v.loss===2||v.kind==='site')continue
    if(v.loss===1&&v.hit>=0&&v.kind==='ship'&&s.time-v.hit===45*(vesselFor(b.c,v.id)?.resilience??2)){
      v.speed=0
      log(s,report,v.name+' stopped. Machinery flooded.')
    }
    if(s.single&&v.id==='C06'&&moveEscort(s,v)){
      delete v.atAnchor
      continue
    }
    if((group?.phase==='under way'||event==='release')&&group.members.includes(v.id))continue
    if(v.kind==='sub'){
      const turn=v.id==='C04'?patrolTurn(group,s.time):.3
      v.heading=(v.heading+turn)%360
      if(v.heading<0)v.heading+=360
    }
    const a=v.heading*Math.PI/180
    v.x+=Math.sin(a)*v.speed*.514444
    v.y+=Math.cos(a)*v.speed*.514444
  }
  if(b.convoy){
    const priorOffer=b.patrol204&&exitOffer({single:s.single,battle:b,time:s.time-1})
    const before=convoyAtOuter(s)
    moveConvoy(b.convoy,s.time,b.civilianCrossing?crossingTraffic(s):s.contacts.filter(v=>v.kind==='ship'&&v.loss!==2))
    const after=convoyAtOuter(s)
    if(!before&&after){
      const reset=b.traffic.diverted&&b.plan.seconds?' Hold reset.':''
      log(s,report,after.name+' entering '+b.traffic.alternate.name+'.'+reset)
    }
    if(before&&!after)log(s,report,'Convoy traffic clear of '+b.traffic.alternate.name+'.')
    if(priorOffer&&!exitOffer(s))log(s,report,'Port booking closed. No fixed waits reserved.')
    const message=transferPilot(s)||convoyEvent(b.convoy,s.time)
    if(message)log(s,report,message)
  }
  if(b.duty){
    updateDuty(s,report,finish)
    if(s.result)return
  }
  if(!b.duty&&b.pending&&s.time>=b.pending){
    const v=s.contacts.find(v=>v.id===b.committed)
    if(s.single)b.lastEvent=b.committed
    const stages=finishWake(s)*(b.committedKind==='heavy'?2:1)
    if(stages&&v.kind!=='site')impactTrack(s,v)
    delete b.committedKind
    b.committed=null;b.pending=0
    if(b.wake)b.wake.missed=stages===0
    if(!stages){
      log(s,report,v.name+' · contact lost. No impact.','click')
    }else{
      v.hit=s.time
      v.loss=v.kind==='site'?2:Math.min(2,v.loss+stages)
      const endurance=vesselFor(b.c,v.id)?.resilience??2
      v.speed=v.loss===2?0:v.speed*(.2+.15*endurance)
      if(v.id==='C05'&&v.loss===1)warnEscort(s,report)
      if(v.kind==='sub'&&v.loss===1)warnIncoming(s,report)
      let prevented=false
      if(b.career?.war&&v.loss===2){
        const event=b.career.engagements.find(e=>e.id===v.id)
        // Impacts resolve first, including on the counterstrike tick.
        prevented=event.enemyAt>=s.time&&!b.career.engagements.some(e=>e!==event&&e.enemyAt>=s.time)
        delete event.enemyAt
        event.sunkAt=s.time
        if(warTarget(b.career.mission,v.id))b.secured??=s.time
      }
      if(!unlocked(b)&&b.cargo?.watchAt==null&&v.id===b.assigned&&v.loss===2&&!['Delivered','Diverted'].includes(b.cargo?.state))b.secured=s.time
      log(s,report,v.name+' · '+status(v)+'.'+(prevented?' Counterstrike prevented.':'')+
        (b.secured===s.time?' Withdraw via '+s.goal.name+'.':''),'impact')
    }
  }
  if(b.cargo){
    const notice=b.cargo.ferry&&advanceFerry(b.cargo.ferry,b.convoy,s.time)
    if(notice)log(s,report,notice)
    const message=moveCargo(b.cargo,s.contacts.find(v=>v.id===b.assigned),b.convoy,s.time,b.withdrawnAt!=null)
    if(message&&b.cargo.state==='Delivered'&&b.cargo.watchAt!=null&&!unlocked(b))b.secured=s.time
    if(message)log(s,report,message)
  }
  // Each exposed contact has one chance to retaliate. Resolve simultaneous impacts first.
  escortTick(s,report)
  if(b.flight)flightTick(s,report)
  const incoming=incomingTick(s,report,random)
  const retaliation=b.career?.war&&b.career.engagements.find(e=>e.enemyAt===s.time)
  if(incoming||retaliation||!b.patrol204&&!b.duty&&s.time>=b.enemyAt){
    const threats=s.contacts.filter(v=>['C04','C06'].includes(v.id)&&v.loss<2)
    if(retaliation)delete retaliation.enemyAt
    else if(!incoming)b.enemyAt=s.time+(threats.length===2?84:136)*(b.bluewater?5:1)
    if(incoming||retaliation||threats.length){
      b.lastOwn=s.time
      if(b.strain)b.impactAt=s.time
      log(s,report,'Sable hit. '+breach(b.own,random(s)),'breach')
      if(condition(b.own).lost){s.hull=0;return finish(s,'loss','Sable foundered.')}
    }
  }
  if(s.single){
    const message=updateCrossing(s)
    if(group)interruptPassage(group,s.contacts,b.sweep,s.time)
    if(message){
      b.report=b.cue?b.report+' '+message:message
      report(s,b.wake?.automatic?message:b.report)
    }
  }
  if(b.prepared?.readyAt===s.time){
    const v=s.contacts.find(v=>v.id===b.prepared.id)
    // Record what the captain could do at this instant. A later selection
    // must not rewrite the crew's report when Watch reconstructs the log.
    const hold=launchHold(s)
    const status=hold?'ready. Launch suspended · '+hold+'s.':
      b.selected!==v.id?'loaded. Select '+v.name+' to confirm the target.':'ready. Awaiting launch order.'
    log(s,report,v.name+' · '+roundName(b.prepared.kind)+' '+status,'tubeReady')
  }
  // Honor a result on the last second. Expiry does not issue helm orders.
  if(b.career){
    if(!b.career.ferry&&!b.career.legacy&&s.time===ceasefireAt)return finish(s,'ceasefire',accord)
    const notice=advanceCareer(s)
    if(notice)log(s,report,notice)
  }else if(b.patrol204&&s.time===b.assignmentDue&&!unlocked(b)){
    b.expiredAt=s.time
    log(s,report,'Assignment expired. Return via either exit or continue patrol.')
  }
  const g=s.goal
  const contested=s.single&&escortAt(s,b.traffic.diverted?'alternate':'main')
  b.plan.seconds=unlocked(b)&&!contested&&!blocked(s)&&Math.hypot(g.x-s.x,g.y-s.y)<=g.radius?b.plan.seconds+1:0
  s.progress=unlocked(b) ? .5+.5*b.plan.seconds/g.hold : 0
  if(b.career){
    if(b.plan.seconds===g.hold)return finish(s,'win','Sable returned via '+g.name+'.')
    if(b.career.war){
      if(s.time>=s.deadline)return finish(s,'loss','Sable overdue. Patrol limit reached.')
      return
    }
    // Keep a finite planning horizon without turning it into a loss.
    if(s.time>=s.deadline-3600)s.deadline+=86400
    return
  }
  if(b.plan.seconds===g.hold&&b.expiredAt!=null){
    b.returned=true
    return finish(s,'loss','Sable cleared '+g.name+'. Assignment missed.')
  }
  if(b.plan.seconds===g.hold&&b.withdrawnAt!=null){
    b.returned=true
    return finish(s,'loss','Sable cleared '+g.name+'. Kelda assignment abandoned.')
  }
  if(b.plan.seconds===g.hold&&b.duty?.handedAt){
    b.duty.returned=true
    return finish(s,'loss','Sable cleared '+g.name+'. Shore covered the watch. Assignment forfeited.')
  }
  if(b.plan.seconds===g.hold)return finish(s,'win',(b.cargo?.watchAt!=null?'Arrival watch complete.':b.rival+' objective complete.')+' Sable cleared '+g.name+'.')
  if(b.patrol204&&s.time>=s.deadline)return finish(s,'loss','Two-hour patrol limit reached.')
  if(s.time>=s.deadline)return finish(s,'loss',unlocked(b)?'Withdrawal window closed.':'Assignment expired.')
}
export function nextDay(c,s){
  if(c.result)return c
  const entry={job:s?.battle.index??-1,time:s?.time??0,won:s?.result==='win'}
  const n={...c,fleet:c.fleet.slice(),journal:[...c.journal,entry]}
  delete n.voyage
  if(s){
    const b=s.battle
    if(b.traffic)entry.detour=b.traffic.diverted
    Object.assign(n,{hull:s.hull,repairs:s.repairs,ammo:b.ammo,systems:{...b.own,work:0}})
    for(const v of s.contacts){
      const i=roster.findIndex(unit=>unit.id===v.id)
      if(i>=0)n.fleet[i]=v.loss
    }
    if(!s.result||s.result!=='win')n.fleet[b.index]=Math.min(n.fleet[b.index],1)
    n.report=s.result==='win'?roster[b.index].effect:'Assignment incomplete. Return to finish it.'
    if(c.voyage){
      entry.approach=c.voyage.route
      entry.sailing=c.voyage.elapsed
      if(entry.approach==='tender'&&n.hull){
        const rounds=Math.min(2,6-n.ammo),kits=Math.min(1,2-n.repairs)
        n.ammo+=rounds
        delete n.systems
        n.repairs+=kits
        n.report+=' Tender serviced all compartments.'
      }
    }
  }else{
    Object.assign(n,{hull:100,ammo:6,repairs:2})
    delete n.systems
    if(n.fleet[1]!==2)n.fleet=n.fleet.map(v=>v===1?0:v)
    n.report='Sable refitted.'+(n.fleet[1]===2||!c.fleet.includes(1)?'':' Enemy supply crews repaired survivors.')
  }
  if(!n.hull){n.result='loss';n.reason='Sable was lost.'}
  else if(n.fleet.slice(0,3).every(v=>v===2)){n.result='win';n.reason='All three assignments complete.'}
  else if(n.fleet.slice(0,3).filter(v=>v!==2).length>5-c.turn){
    n.result='loss'
    n.reason=c.turn===5?'The five-day operation ended.':'Too few days remain for the outstanding assignments.'
  }
  else n.turn++
  if(n.result==='loss')n.report='Operation ended. '+n.reason
  return n
}
