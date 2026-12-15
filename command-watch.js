import {clock} from './operations.js'
import {projectHold,passageWindows} from './passage-window.js'
import {speedLimit} from './speed-limit.js'
import {forecast} from './sim.js'
import {recalled,pilotOffer,boardingEnd} from './patrol-duty.js'

// The duty check uses the position after movement at exactly 03:00.
// The chart's five-second samples can miss that tick as the clock advances.
export function stationWatch(s){
  const b=s.battle
  if(!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||b.secured||s.result||s.time<60||s.time>=180)return
  const recall=recalled(s)
  let fix
  const projection=forecast(s,false,(t,x,y)=>{
    if(s.time+t===180)fix={x,y}
  })
  const gap=Math.hypot(fix.x-b.duty.x,fix.y-b.duty.y)
  const passes=(gap<=900)!==recall
  const title=(recall?'Recall · Beyond':'Relief · Within')+' 900 m [W]'
  const text='03:00 · '+Math.ceil(gap)+' m · '+(passes?'Pass':'Miss')
  return {projection,title,text,tone:passes?'normal':'warning',gap,fix,recall,passes,station:true}
}

// During a return the camera, report and helm can have three different
// subjects. This line always follows the controlled boat and current orders.
export function commandWatch(s){
  const station=stationWatch(s)
  if(station)return station
  const b=s.battle
  if(!s.single||!b?.ocean112||b.duty?.mode!=='sealed'||!b.secured||s.result)return
  const schedule=passageWindows(s)
  const {projection,finish,eta,noWindow}=projectHold(s,schedule)
  if(pilotOffer(s))return {projection,title:'Relief pilot [W]',text:'Wait 2:15 or depart',station:true,tone:'normal'}
  if(b.duty.boarding==='waiting')return {projection,title:'Boarding · '+(boardingEnd-s.time)+' s',text:'Stay stopped to 05:15',tone:'normal'}
  const lane=b.traffic.diverted?'Outer':'North'
  const helm=b.guided?'Auto':'Manual'
  const limit=speedLimit(s)
  const speed=s.repairing?(b.repairResume?'16 kn at '+clock(s.time+s.repairing):'Repair · '+s.repairing+'s'):
    s.targetSpeed>limit.max?limit.max+' kn limit':s.targetSpeed+' kn set'
  const title='Sable · '+helm+' · '+speed
  const hazard=projection.warning
  let detail,tone='normal'
  if(hazard&&(!finish||s.time+hazard.t<=finish)){
    detail='Check depth · '+clock(s.time+hazard.t)
    tone='warning'
  }else if(!eta){
    detail='No entry by '+clock(s.deadline)
    tone='warning'
  }else if(noWindow){
    detail='No hold by '+clock(s.deadline)
    tone='warning'
  }else if(schedule.unknown){
    detail='Traffic uncertain'
    tone='uncertain'
  }else{
    detail='Est. hold end '+clock(finish)
    if(s.deadline-finish<=30)tone='tight'
  }
  return {projection,title,text:lane+' · '+detail,tone}
}
