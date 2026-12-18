import {appendReport} from './ledger166.js'
import {assignFlight} from './flight-watch.js'
import {assignPassage,assignRelief} from './escort-passage.js'
import {placeFleet} from './coast-motion.js'
import {warOrders,targets,availableOrders,tourOver} from './war-patrol.js'
import {warMissions,warTarget} from './captain-watch.js'
import {mailSite,recorderSite,ferryDue,campaignSeeds,patrolArea,pierSite,reliefScheduled,surveySite} from './captain-calendar.js'
import {startEncounter} from './planner.js'
import {switchRoute} from './traffic.js'

// Optional opening orders for the three fictional mornings at departure speed.
// Allow for the turn out of port and Lark's motion. No later course corrections.
export const approachCourses={
  ferry:{heading:22,place:'Morrow'},onward:{heading:22,place:'Lark'},
  survey:{heading:22,place:'Linden Roads'},replacement:{heading:334,place:'West Pier'},
  recovery:{heading:323,place:'Recorder'}
}

export const freeHeading=linden=>linden?22:338

export function startWarPatrol({reports,career},mission){
  const first=reports[0],sunk=first?.sunk??[]
  if(tourOver(reports)||!availableOrders(sunk,first).includes(mission))throw Error('Orders unavailable')
  return startCareerPatrol(mission,!!first,career.seed,false,false,false,false,sunk,!!first?.heavySpent,true,first?.service)
}

export function startCareerPatrol(mission,larkSailing=false,seed=7,morrowWindow=false,linden=false,freePier=false,volunteerPier=true,sunk=[],heavySpent=false,escortClock=true,service,relief=true,concurrent=true){
  if(!campaignSeeds.includes(seed))throw Error('Unknown campaign seed')
  if(!warMissions.includes(mission)&&!['ferry','free','onward','replacement','survey','explore','recovery'].includes(mission))throw Error('Unknown patrol')
  const s=startEncounter(seed,false,0,true,'ocean207-2','manual')
  const b=s.battle
  b.wake.automatic=true
  b.assigned='patrol'
  s.deadline=86400
  if(warMissions.includes(mission)){
    if(!Array.isArray(sunk)||new Set(sunk).size!==sunk.length||sunk.some(id=>!warTarget('sweep',id)))throw Error('Unknown losses')
    if(typeof heavySpent!=='boolean')throw Error('Unknown heavy inventory')
    const target=warOrders[mission].id
    if(sunk.includes(target))throw Error('Target already sunk')
    if(service){
      if(!larkSailing||service.repairs.includes(target)||service.delay>=s.deadline)throw Error('Unavailable after service')
      s.contacts=s.contacts.filter(v=>!service.repairs.includes(v.id))
      b.ammo=service.ammo
      b.wake.stock=[...service.stock]
      b.wake.card=service.card
      s.deadline-=service.delay
    }
    s.contacts=s.contacts.filter(v=>!sunk.includes(v.id))
    b.career={mission,war:true,legacy:true,second:!!larkSailing,sunk:[...sunk],engagements:[],initialHeavySpent:heavySpent,heavySpent}
    if(service)b.career.service=service
    if(escortClock){
      b.incoming=null
      b.response=null
      b.passage=assignPassage(s.contacts,seed,!!larkSailing)
      if(concurrent&&!larkSailing&&b.passage&&s.contacts.some(v=>v.id==='C04')){
        b.passage.petrel={id:'Petrel group',assignment:'18-jun-patrol',members:['C04'],
          departed:0,phase:'under way',requestAt:540,stationKeeping:true}
      }
      b.flight=assignFlight(b.passage,seed)
      // Only the transport assignment carries a helicopter. Never put
      // Tern on two routes, or change a journal already at sea.
      if(!b.passage&&service&&larkSailing&&relief)b.passage=assignRelief(s.contacts,seed)
      if(b.passage)placeFleet(s)
    }
    if(mission==='pursuit'){
      if(!larkSailing||!escortClock)throw Error('Pursuit requires a second departure')
      // Yesterday's coordinates are stale. Fleet watch supplies a new report
      // on today's group, with the normal expiry and no automatic selection.
      appendReport(s,'Fleet',s.contacts.find(v=>v.id===target))
      b.seen164[target]=true
      b.reportUntil={[target]:180}
      b.discovery='Fleet · Kelda reported'
    }
    b.rival=target?targets[target].name:'Free hunt'
    b.assignmentDue=s.deadline
    return s
  }
  if(linden&&!['free','explore'].includes(mission))throw Error('Area requires free patrol')
  if(!linden&&['free','replacement','explore','recovery'].includes(mission))switchRoute(s)
  const morrowService=morrowWindow?{morrowWindow:true}:{}
  if(mission==='recovery'){
    if(seed!==10)throw Error('No recorder on this route')
    b.rival=recorderSite.name
    b.career={mission,pickup:{...recorderSite}}
    b.assignmentDue=recorderSite.due
    return s
  }
  if(mission==='survey'){
    if(seed!==8)throw Error('No survey request')
    b.rival='Linden Roads'
    b.career={mission,...morrowService,survey:{...surveySite,seconds:0}}
    b.assignmentDue=surveySite.due
    return s
  }
  if(mission==='explore'){
    b.career={mission,...morrowService,larkSailing}
    if(freePier&&!larkSailing&&seed===7)b.career.freePier=true
    if(volunteerPier&&seed===8&&morrowWindow&&!larkSailing)b.career.volunteerPier=true
    if(linden)b.career.linden=true
    b.rival=patrolArea(b.career)
    b.assignmentDue=s.deadline
    return s
  }
  if(mission==='onward'||mission==='replacement'){
    const moving=mission==='onward'
    b.rival=moving?'Lark':'West Pier'
    b.career={mission,...morrowService,pickup:moving?mailSite(0):{...pierSite}}
    b.assignmentDue=b.career.pickup.due
    return s
  }
  b.rival='Morrow'
  b.career={mission,ferry:{x:1000,y:2500,radius:400,due:ferryDue},reliefAvailable:reliefScheduled(seed)}
  if(linden)b.career.linden=true
  b.assignmentDue=b.career.ferry.due
  return s
}
