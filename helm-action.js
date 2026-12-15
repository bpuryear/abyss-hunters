import {inside} from './battle.js'
import {order} from './sim.js'
import {stationWatch} from './command-watch.js'
import {speedLimit} from './speed-limit.js'

export function sealedHelm(s){
  return !!(s?.single&&s.battle?.ocean112&&s.battle.duty?.mode==='sealed')
}

// A route order and a cruise speed order have different consequences.
// The same key/value pair drives the preview and the recorded command.
export function watchHelm(s){
  if(!sealedHelm(s)||s.result)return
  const b=s.battle
  const lane=b.traffic.diverted?'Outer':'North'
  if(s.repairing)return {text:'Repair · '+s.repairing+' s',detail:b.repairResume?'16 kn queued':'Engines locked'}
  let key='guide',value,text,detail
  if(inside(s)){
    if(!s.targetSpeed)return {text:'On station',detail:s.speed?'Slowing':'Stopped'}
    key='speed'
    value=0
    text='Stop engines'
    detail='Order 0 kn'
  }else if(b.guided&&s.targetSpeed){
    text=b.waypoint?'Release Auto · clear W1':'Release Auto'
    detail='Keep '+String(Math.round(s.targetHeading)%360).padStart(3,'0')+'° · '+s.targetSpeed+' kn'
  }else{
    const resume=b.guided
    if(resume){key='speed';value=16}
    const speed=resume?16:Math.max(s.targetSpeed,16)
    const mark=resume&&b.waypoint
    text=(resume?'Resume ':'Auto ')+(mark?'W1':lane)+' · '+speed+' kn'
    const limit=speedLimit(s)
    detail=mark?(mark.stop?'Stop at W1':'Via W1 to '+lane):'Direct to passage'
    if(speed>limit.max)detail+=' · '+limit.max+' max'
  }
  let station
  if(!b.secured&&s.time>=60&&s.time<180){
    const branch=structuredClone(s)
    order(branch,key,value)
    branch.deadline=180
    station=stationWatch(branch)
  }
  return {key,value,text,detail,station}
}
