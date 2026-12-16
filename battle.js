import {speedLimit} from './speed-limit.js'
import {suspended,workrooms,tickSupport} from './support.js'
import {advancePatch} from './patch.js'
import {assemble,commit,runTheatre} from './breakwater.js'
import {advanceRace,newRace} from './rival.js'
import {plan,progress} from './sector.js'
// Continuous fictional encounter. Events use the simulation clock only.
import {sectors} from './front.js'
import {releaseDryPumps,integrity,condition,breach,tickIntegrity} from './integrity.js'
const boats=['Gannet','Osprey','Kite','Shrike','Merlin']
export function deploy(s,c,index){
  const angle=(18+s.rng%49)*Math.PI/180
  const x=850*Math.sin(angle),y=850*Math.cos(angle)
  const rival=boats[index]
  const own=c.systems?{...c.systems,work:0}:integrity()
  Object.assign(s,{phase:'contact',deadline:600,hull:c.hull,repairs:c.repairs,
    heading:36,targetHeading:36,
    speed:9,targetSpeed:9,goal:{x,y,radius:1450,name:sectors[index]},
    objective:'Contest the sector.',log:[rival+' challenges Sable for '+sectors[index]+'.'],
    battle:{c,index,rival,ammo:c.ammo,own,foe:integrity(),pending:0,recovery:0,crewSent:false,enemyAt:34+s.rng%16,
      departure:-100,lastOwn:-100,lastFoe:-100,sunk:false,ended:0,report:rival+' in sight. Both boats under way.',cue:''}})
  s.battle.plan=plan(c,index)
  s.deadline=s.battle.plan.deadline
  s.battle.guided=false
  s.battle.version=3
  s.battle.times={own:[],other:[]}
  s.battle.race=newRace(s.seed)
  s.battle.report=rival+' is racing for '+s.battle.plan.stops[0].name+'.'
  s.goal={...s.battle.plan.stops[0]}
  s.log.unshift(s.battle.plan.title+' · '+s.goal.name+'.')
  s.hazards[0]={x:x-1630,y:y+1150,radius:650,limit:24,name:'West Reef'}
  s.hazards[1]={x:x+1500,y:y-1100,radius:640,limit:30,name:'East Bank'}
  s.hazards[2]={x:950,y:2300,radius:480,limit:32,name:'High Rock'}
  s.world.vessels=[]
  s.contacts=[{id:'C04',name:'Submarine · '+rival,kind:'sub',x:1400,y:0,heading:0,depth:38,speed:9,confidence:1}]
  if(c.fleet)assemble(s)
}
export function inside(s){return Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius}
function message(s,report,text,cue=''){
  s.battle.report=text
  if(cue)s.battle.cue=cue
  report(s,text)
}
export function fire(s,report){
  const b=s.battle
  if(b?.assigned)return commit(s,report)
  if(!b||b.pending||!b.ammo||b.ended||s.result)return false
  b.departure=s.time
  b.ammo--
  b.pending=s.time+19+(s.rng%9)
  message(s,report,'Torpedo away.','departure')
  return true
}
// Record the remaining restriction at closure, before any later crew work.
function afterSeal(s,text){
  const limit=speedLimit(s)
  return limit.cause==='Water'?text+' Draining. Water max '+limit.max+' kn.':text
}
export function contest(s,report,finish,random,working){
  const b=s.battle,v=s.contacts[0]
  let rivalEvent
  b.cue=''
  if(b.strain&&b.leakAt===s.time){
    b.cue='waterRise'
    b.report=b.leakReport
  }
  const held=suspended(s)
  const hadLeak=working&&condition(b.own).flooding
  const priorWater=b.own.water
  const ownUpdate=tickIntegrity(b.own,working,b.priority,b.pumping,b.pumpFocus)
  if(working&&!s.repairing)delete b.priority
  const damage=condition(b.own)
  if(ownUpdate&&!(b.pumping&&!b.own.water&&!damage.flooding)){
    let cue=''
    if(s.hull&&!damage.lost){
      if(hadLeak&&!s.repairing)cue=damage.flooding?'crewAck':'clear'
      else if(working&&b.own.water>priorWater)cue='waterRise'
    }
    message(s,report,hadLeak&&!s.repairing&&!damage.flooding&&!damage.lost&&s.hull?afterSeal(s,ownUpdate):ownUpdate,cue)
  }
  if(!s.hull||damage.lost){
    // Flooding can end a patrol while the hull is still intact. Capture
    // both thresholds before marking the boat lost.
    b.hullFailed=!s.hull
    const cause=!b.hullFailed?'Flooding overwhelmed the crew.':
      (b.hullDamage||'Hull damage')+(damage.lost?' and flooding overwhelmed Sable.':' destroyed the hull.')
    const interrupted=s.repairing?' Repairs had '+s.repairing+' s left.':''
    s.hull=0
    return finish(s,'loss','Sable was lost. '+cause+interrupted)
  }
  if(b.patch?.remaining){
    const result=advancePatch(b)
    if(result){
      b.patch.finished=s.time
      b.patch.result=result
      const leaking=condition(b.own).flooding
      message(s,report,'Emergency crew clear. '+(leaking?result:afterSeal(s,result)),leaking?'crewAck':'clear')
    }
  }
  if(s.single&&b.support?.active>=0){
    const blocked=suspended(s)
    const room=workrooms[b.support.active]
    const notice=tickSupport(s)||(blocked!==held&&room+(blocked?' suspended by flooding.':' resumed.'))
    if(notice)message(s,report,notice,b.cue||(blocked?'crewCancel':'crewAck'))
  }
  if(releaseDryPumps(b))message(s,report,'Pumps stopped. Compartments dry.','clear')
  if(b.assigned)return runTheatre(s,report,finish,random)
  if(!b.ended){
    // Some crews spend a single repair detail during the engagement.
    if(!b.crewSent&&b.foe.water>=45&&condition(b.foe).flooding&&(s.seed%3===0||b.c.front[b.index]<0)){
      b.crewSent=true
      b.recovery=60
    }
    const foeUpdate=tickIntegrity(b.foe,b.recovery>0)
    if(b.recovery)b.recovery--
    if(foeUpdate)message(s,report,b.rival+' · '+foeUpdate)
    const limits=condition(b.foe)
    if(b.race){
      rivalEvent=advanceRace(b.race,b.plan.stops,v,limits)
      if(rivalEvent)b.times.other.push(s.time)
      if(rivalEvent==='next')message(s,report,b.rival+' cleared '+b.plan.stops[0].name+'.')
    }else{
      // Preserve running patrols from before the race rules.
      v.speed=limits.speedLimited?2:9
      v.heading=(v.heading-(limits.slowTurn ? .14 : .43)+360)%360
      v.x+=Math.sin(v.heading*Math.PI/180)*v.speed*.514444
      v.y+=Math.cos(v.heading*Math.PI/180)*v.speed*.514444
    }
    if(b.pending&&s.time>=b.pending){
      b.pending=0
      if(random(s)<.12)message(s,report,'No impact. '+b.rival+' still under way.')
      else{
        b.lastFoe=s.time
        message(s,report,b.rival+' hit. '+breach(b.foe,random(s)),'impact')
      }
    }
    if(condition(b.foe).lost){
      b.ended=s.time
      b.sunk=true
      b.pending=0
      s.phase='sinking'
      message(s,report,b.rival+' is going down. Secure the sector.','impact')
    }else if(s.time>=b.enemyAt){
      b.enemyAt=s.time+75+Math.floor(random(s)*42)
      if(random(s)<.8){
        b.lastOwn=s.time
        message(s,report,'Sable hit. '+breach(b.own,random(s)),'breach')
        if(condition(b.own).lost){s.hull=0;return finish(s,'loss','Sable flooded and foundered.')}
      }else message(s,report,'Distant explosion. No new damage.')
    }
  }else{
    v.speed=0
    v.depth=Math.min(220,v.depth+1)
    if(!b.plan&&s.time-b.ended>=18&&inside(s))
      return finish(s,'win',b.rival+' lost. Sable holds '+s.goal.name+'.')
  }
  if(b.plan){
    const event=progress(s)
    if(event&&b.times)b.times.own.push(s.time)
    if(event==='next'){
      b.guided=false
      message(s,report,'Station clear. Next objective · '+s.goal.name+'.','clear')
    }
    if(event==='win'){
      const done={hold:'Station held.',crossing:'Both gates crossed.',relay:'Both relays secured.'}
      return finish(s,'win',done[b.plan.type]+' Sable holds '+sectors[b.index]+'.')
    }
  }
  if(rivalEvent==='win'&&!b.sunk)
    return finish(s,'loss',b.rival+' completed the route first.')
  if(s.time>=s.deadline)return finish(s,'loss',b.plan?'Enemy relief arrived before Sable could secure '+sectors[b.index]+'.':'The sector fell before Sable could secure it.')
}
