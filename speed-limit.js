import {patchSpeed} from './patch.js'
import {pumpLimit,full as capacity} from './integrity.js'

// An active restriction survives changes to the ordered speed.
const patch = {cause:'Patch',max:patchSpeed}
const pump = {cause:'Pump',max:pumpLimit}
const drive = {cause:'Drive',max:5}
const cooling = {cause:'Cooling',max:8}
const hull = {cause:'Hull',max:14}
const full = {cause:'',max:28}

// On boats with compartment strain each 2% of capacity costs one knot.
// The existing crew simulation drains the load even after the leak closes.
export function waterMax(b){
  return b?.strain ? Math.max(6,full.max-Math.floor(b.own.water/(capacity*.02))) : full.max
}

export function pumpRelease(s){
  const limit=speedLimit({...s,battle:{...s.battle,pumping:false}})
  return limit.cause ? limit.cause+' max '+limit.max+' kn' : 'Resume speed order'
}

export function speedLimit(s){
  const b=s.battle
  let limit=s.hull<50?hull:full
  if(b?.drive?.cooldown&&cooling.max<limit.max)limit=cooling
  if(b?.own?.drive&&drive.max<limit.max)limit=drive
  if(b?.pumping&&pump.max<limit.max)limit=pump
  if(b?.patch?.remaining&&patch.max<=limit.max)limit=patch
  const max=waterMax(b)
  return max<limit.max?{cause:'Water',max}:limit
}
