import {patchSpeed} from './patch.js'
import {pumpLimit} from './integrity.js'

// An active restriction survives changes to the ordered speed.
const patch = {cause:'Patch',max:patchSpeed}
const pump = {cause:'Pump',max:pumpLimit}
const drive = {cause:'Drive',max:5}
const cooling = {cause:'Cooling',max:8}
const hull = {cause:'Hull',max:14}
const full = {cause:'',max:28}

export function speedLimit(s){
  const b=s.battle
  let limit=s.hull<50?hull:full
  if(b?.drive?.cooldown&&cooling.max<limit.max)limit=cooling
  if(b?.own?.drive&&drive.max<limit.max)limit=drive
  if(b?.pumping&&pump.max<limit.max)limit=pump
  if(b?.patch?.remaining&&patch.max<=limit.max)limit=patch
  return limit
}
