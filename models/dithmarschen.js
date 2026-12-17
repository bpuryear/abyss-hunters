import {periodRig} from './period-rig.js'
import asset from './dithmarschen.json' with {type:'json'}

export function dithmarschen(){
  return periodRig(asset,'dithmarschenRig','ABYSS_DITHMARSCHEN')
}
