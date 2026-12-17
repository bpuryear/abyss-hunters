import {periodRig} from './period-rig.js'
import asset from './matsu.json' with {type:'json'}

export function matsu(){
  return periodRig(asset,'matsuRig','ABYSS_MATSU')
}
