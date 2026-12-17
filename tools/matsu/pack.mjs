// node tools/matsu/pack.mjs path/to/exports models/matsu.json
import {pack} from '../period/pack.mjs'
const names=['Hull','ForeGun','AftGun','AAFore','AAAft','AAPort','AAStarboard',
  'Searchlight','PortScrew','StarboardScrew'].sort()

await pack('Matsu',names,...process.argv.slice(2))
