// Continuous fictional encounter. Events use the simulation clock only.
import {sectors} from './front.js'
import {integrity,condition,breach,tickIntegrity} from './integrity.js'
const boats=['Gannet','Osprey','Kite','Shrike','Merlin']
export function deploy(s,c,index){
  const angle=(18+s.rng%49)*Math.PI/180
  const x=850*Math.sin(angle),y=850*Math.cos(angle)
  const rival=boats[index]
  const own=c.systems?{...c.systems,work:0}:integrity()
  Object.assign(s,{phase:'contact',deadline:600,hull:c.hull,repairs:c.repairs,
    heading:angle*180/Math.PI,targetHeading:angle*180/Math.PI,
    speed:9,targetSpeed:9,goal:{x,y,radius:1450,name:sectors[index]},
    objective:'Contest the sector.',log:[rival+' challenges Sable for '+sectors[index]+'.'],
    battle:{c,index,rival,ammo:c.ammo,own,foe:integrity(),pending:0,recovery:0,crewSent:false,enemyAt:34+s.rng%16,
      departure:-100,lastOwn:-100,lastFoe:-100,sunk:false,ended:0,report:rival+' in sight. Both boats under way.',cue:''}})
  s.hazards[0]={x:x-1630,y:y+1150,radius:650,limit:24,name:'West Reef'}
  s.hazards[1]={x:x+1500,y:y-1100,radius:640,limit:30,name:'East Bank'}
  s.hazards[2]={x:4500,y:4300,radius:960,limit:50,name:'High Rock'}
  s.world.vessels=[]
  s.contacts=[{id:'C04',name:'Submarine · '+rival,kind:'sub',x:x+550,y,heading:0,depth:38,speed:9,confidence:1}]
}
export function inside(s){return Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius}
function message(s,report,text,cue=''){
  s.battle.report=text
  if(cue)s.battle.cue=cue
  report(s,text)
}
export function fire(s,report){
  const b=s.battle
  if(!b||b.pending||!b.ammo||b.ended||s.result)return false
  b.departure=s.time
  b.ammo--
  b.pending=s.time+19+(s.rng%9)
  message(s,report,'Torpedo away.','departure')
  return true
}
export function contest(s,report,finish,random,working){
  const b=s.battle,v=s.contacts[0]
  b.cue=''
  const ownUpdate=tickIntegrity(b.own,working)
  if(ownUpdate)message(s,report,ownUpdate,working?'clear':'')
  if(!s.hull||condition(b.own).lost){
    s.hull=0
    return finish(s,'loss','Sable lost. '+(s.damage||'Flooding overwhelmed the crew.'))
  }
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
    v.speed=limits.speedLimited?2:9
    v.heading=(v.heading-(limits.slowTurn ? .14 : .43)+360)%360
    v.x+=Math.sin(v.heading*Math.PI/180)*v.speed*.514444
    v.y+=Math.cos(v.heading*Math.PI/180)*v.speed*.514444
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
    if(s.time-b.ended>=18&&inside(s))
      return finish(s,'win',b.rival+' lost. Sable holds '+s.goal.name+'.')
  }
  if(s.time>=s.deadline)return finish(s,'loss','The sector fell before Sable could secure it.')
}
