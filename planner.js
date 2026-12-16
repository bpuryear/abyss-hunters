import {transitRegion} from './regions.js'
import {crossingHull} from './naval-register.js'
import {portClosure} from './convoy.js'
import {placeFleet} from './coast-motion.js'
import {startStern} from './stern.js'
import {initGroundTrack} from './surface-motion.js'
import {newCurrent} from './current.js'
import {newPressure} from './pressure.js'
import {sailing} from './ferry.js'
import {newCargo} from './cargo.js'
import {isWatch} from './ocean-choice.js'
import {postPilot} from './return-pilot.js'
import {setupDuty} from './patrol-duty.js'
import {switchRoute,transitConflict} from './traffic.js'
import {openOcean,enableCrossing} from './bluewater.js'
import {spreadFleet} from './offshore.js'
import {newWake} from './resonance.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {sortie,order,forecast} from './sim.js'

export function parseEncounter(text){
  if(typeof text!=='string'||!/^\d{1,10}$/.test(text))return null
  const seed=Number(text)
  return seed<=0xffffffff?seed:null
}

export const watches=[
  {name:'Standard',kits:2,seconds:60},
  {name:'Extra hands',kits:1,seconds:90},
  {name:'Extra stores',kits:3,seconds:30}
]
export function startEncounter(seed,outer=false,watch=0,planned=true,offshore=false,helm){
  const revisions=offshore==='kelda155'
  const ferry=revisions||offshore==='kelda151'
  const kelda=ferry||offshore==='kelda145'||offshore==='kelda147'
  const regional=/^ocean(?:16[456]|172|197|199|204|207)-[0-3]$/.test(offshore)
  const surface=regional||offshore==='ocean160'
  const strain=surface||offshore==='ocean159'
  const ordinary=strain||offshore==='ocean158'
  const mixed=kelda||ordinary||offshore==='ocean112'
  const duty=!kelda&&mixed&&isWatch(seed)?'sealed':['relief','recall','sealed','berth','queue','slot','exchange'].includes(offshore)?offshore:null
  if(duty==='slot'||duty==='exchange'){outer=false;helm='auto'}
  if(duty&&!mixed)offshore='crossing'
  const theatre=newTheatre(seed,transitRegion(offshore))
  if(crossingHull(offshore))theatre.transit=offshore
  const s=prepareCrossing(sortie(theatre,kelda?1:0))
  if(kelda){
    // The standalone chart places both return passages north of departure.
    // Keep the assignment's traffic schedule and weather, not the port names.
    const b=s.battle
    b.kelda145=true
    b.traffic.main.name='East exit'
    b.traffic.alternate.name='West exit'
    b.report='Stop Kelda, the naval supply ship. Then clear '+(outer?b.traffic.alternate:b.traffic.main).name+'.'
    s.log[s.log.length-1]=b.report
  }
  // Only planned encounters vary the opening. Existing journals and the
  // introductory scenario must retain their original event clock.
  if(planned&&seed!==1987){
    const roll=Math.imul(seed^(seed>>>16),0x7feb352d)>>>0
    s.battle.enemyAt+=roll%49-24
  }
  if(offshore){
    spreadFleet(s)
    if(mixed)s.battle.ocean112=true
    const open=mixed||offshore==='ocean111'||offshore==='ocean110'
    const crossing=open||['crossing','crossing80','crossing75'].includes(offshore)
    if(offshore==='ocean'||offshore==='ocean41'||crossing){
      openOcean(s,offshore==='ocean41')
      if(crossing){
        enableCrossing(s,offshore==='crossing75')
        if(open){
          if(mixed||offshore==='ocean111')postPilot(s,seed)
          s.battle.ocean110=true
          s.battle.convoy.pilotAt=seed%2?660:1020
        }
        if((offshore==='crossing'||open)&&s.battle.weather==='Gale'){
          const group=s.battle.convoy
          group.front=group.north+228
        }
      }
    }
    if(!duty)s.battle.wake=newWake()
  }
  if(ferry||offshore==='kelda147')s.battle.cargo=newCargo(s.contacts.find(v=>v.id===s.battle.assigned))
  if(ferry)s.battle.cargo.ferry=sailing(seed)
  if(revisions)s.battle.cargo.revisions=true
  if(ordinary&&!duty){
    s.battle.current=newCurrent(seed,s.battle.weather)
    s.battle.pressure=newPressure()
    if(strain)s.battle.strain={wear:[0,0,0]}
    if(regional){
      s.hazards=[]
      if(!offshore.startsWith('ocean164-'))s.battle.coast165=true
      const shuttle=offshore.startsWith('ocean207-')
      if(shuttle)s.battle.convoy.shuttle207=true
      const patrol=shuttle||offshore.startsWith('ocean204-')
      if(patrol){
        // The original limit now belongs to the assignment alone.
        Object.assign(s.battle,{patrol204:true,assignmentDue:s.deadline})
        s.deadline=7200
      }
      const captain=patrol||offshore.startsWith('ocean199-')
      const port=captain||offshore.startsWith('ocean197-')
      if(captain)s.turnRate=0
      if(captain)s.battle.convoy.priority=Math.imul(seed,0x27d4eb2d)<0?'company':'schedule'
      if(port)Object.assign(s.battle.convoy,{port197:true,berthHold:portClosure(seed)})
      if(port||offshore.startsWith('ocean172-'))s.battle.footprint172=true
      if(s.battle.footprint172||offshore.startsWith('ocean166-'))s.battle.reports166=[]
      Object.assign(s.battle,{relief164:Number(offshore.at(-1)),survey164:true,seen164:{},selected:null})
    }
    if(surface){
      const group=s.battle.convoy
      group.flow={...s.battle.current.shallow}
      for(const member of group.members){
        initGroundTrack(member,group.flow)
        startStern(member)
      }
    }
  }
  if(watch){
    s.repairs=watches[watch].kits
    s.battle.support.left=watches[watch].seconds
  }
  // The departure choice is not a mid-patrol change of orders.
  if(outer&&!offshore)order(s,'divert')
  else if(outer){
    switchRoute(s)
    order(s,'guide')
  }
  if(offshore&&!kelda&&!duty){
    s.battle.report='Patrol started.'
    s.log[s.log.length-1]=s.battle.report
  }
  // Old departures use route defaults. Explicit manual always holds the
  // starting heading and speed, even after selecting the other passage.
  if(helm==='manual'&&s.battle.guided){
    order(s,'heading',s.heading)
    order(s,'speed',s.speed)
  }else if(helm==='auto'&&!s.battle.guided)order(s,'guide')
  if(duty){
    setupDuty(s,duty)
    s.battle.assigned=duty
    s.battle.report=duty==='exchange'?'Pilot exchange · Book at 01:00. East review at 02:00.':duty==='slot'?'Pilot booking · Choose your exit at 01:00.':s.battle.duty.line!=null?'Bergen watch · Check sailing at 01:00.':'Handover · Within 900 m of start at 03:00. Orders at 01:00.'
    // The navigation brief replaces the generic opening assignment.
    s.log[s.log.length-1]=s.battle.report
  }
  return placeFleet(s)
}

export function planFor(seed,ocean=false,departure){
  const s=startEncounter(seed,departure?.outer,0,true,ocean===true?'ocean110':ocean,departure?.helm)
  const route=departure&&forecast(s)
  const opening=departure?{guided:s.battle.guided,speed:s.targetSpeed,entry:route.arrival,conflict:transitConflict(s,route.arrival),points:route.points}:undefined
  const {main,alternate,closes,opens}=s.battle.traffic
  return {seed,opening,...(s.battle.ocean112&&s.battle.duty?{watch:true}:{}),pilotAt:s.battle.convoy?.pilotAt,weather:s.battle.weather,main,alternate,closes,opens,deadline:s.deadline}
}
