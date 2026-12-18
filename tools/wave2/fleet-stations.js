// Only attach weapon names to groups identified by the game's existing
// stations or by phalanx-study.mjs. Keep unknown fits numbered.
import {akStations,twinStations,boforsStations,lampMount} from '../../models/naval.js'

export function stationName(model,mount,index,batteries){
  if(akStations(model)?.includes(mount))return 'AK-630'
  if(twinStations(model)?.includes(mount))return 'AK-725'
  if(boforsStations(model)?.includes(mount))return '40 mm Bofors'
  if(lampMount({model})===mount||model==='flower'&&index===batteries.length-2)return 'Projector'
  if(mount.side){
    if(['nimitz','kittyhawk','forrestal'].includes(model))return mount.joint[0]===0?'Mk 29':'Phalanx'
    if(mount.joint[0]!==0&&['california','longbeach','virginia','belknap','leahy','kidd'].includes(model))return 'Phalanx'
  }
  return 'Station'
}
