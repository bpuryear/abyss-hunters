import {regions,vesselFor} from './regions.js'

export function scopeDepth(s){
  const b=s?.battle
  return b?.career?.war&&regions[b.c?.region]?.year===1987&&vesselFor(b.c,'Sable')?.name==='Trafalgar'?14:null
}

export function orderMast(s,raising){
  const limit=scopeDepth(s)
  if(limit===null||s.result||typeof raising!=='boolean')return false
  const b=s.battle
  if(raising===(b.mast?.raising??false))return false
  if(raising&&(!Number.isFinite(s.depth)||s.depth>limit))return false
  b.mast??={travel:0,raising:false}
  b.mast.raising=raising
  return true
}

// Run after the helm so a dive reverses travel on the tick we cross the limit.
export function tickMast(s){
  const mast=s.battle.mast
  if(!mast)return
  if(mast.raising&&s.depth>scopeDepth(s))mast.raising=false
  mast.travel=mast.raising?Math.min(4,mast.travel+1):Math.max(0,mast.travel-1)
}
