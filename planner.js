import {openOcean,enableCrossing} from './bluewater.js'
import {spreadFleet} from './offshore.js'
import {newWake} from './resonance.js'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {sortie,order} from './sim.js'

export function parseEncounter(text){
  if(typeof text!=='string'||!/^\d{1,10}$/.test(text))return null
  const seed=Number(text)
  return seed<=0xffffffff?seed:null
}

export const watches=[
  {name:'Standard',kits:2,seconds:60},
  {name:'Extra hands',kits:1,seconds:90},
  {name:'Extra stores',kits:3,seconds:30}
]
export function startEncounter(seed,outer=false,watch=0,planned=true,offshore=false){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  // Only planned encounters vary the opening. Existing journals and the
  // introductory scenario must retain their original event clock.
  if(planned&&seed!==1987){
    const roll=Math.imul(seed^(seed>>>16),0x7feb352d)>>>0
    s.battle.enemyAt+=roll%49-24
  }
  if(offshore){
    spreadFleet(s)
    if(offshore==='ocean'||offshore==='ocean41'||offshore==='crossing'){
      openOcean(s,offshore==='ocean41')
      if(offshore==='crossing')enableCrossing(s)
    }
    s.battle.wake=newWake()
  }
  if(watch){
    s.repairs=watches[watch].kits
    s.battle.support.left=watches[watch].seconds
  }
  if(outer)order(s,'divert')
  return s
}

export function planFor(seed,ocean=false){
  const s=startEncounter(seed,false,0,true,ocean&&'ocean')
  const {main,alternate,closes,opens}=s.battle.traffic
  return {seed,weather:s.battle.weather,main,alternate,closes,opens,deadline:s.deadline}
}
