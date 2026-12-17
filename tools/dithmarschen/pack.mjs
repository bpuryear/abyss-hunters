// node tools/dithmarschen/pack.mjs path/to/exports models/dithmarschen.json
import {pack} from '../period/pack.mjs'
const names=['Hull','Derrick','ForeGun']
for(const side of ['Port','Starboard']){
  for(const fitting of ['Bow','Gun','Light','Flak','Screw'])names.push(side+fitting)
}
await pack('Dithmarschen',names.sort(),...process.argv.slice(2))
