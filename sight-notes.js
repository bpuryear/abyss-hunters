import {scopeDepth} from './mast-watch.js'
import {watchView} from './watch-view.js'

export const sightLabels=Object.freeze(['Merchant','Escort','Submarine'])

// Match the two public rosters used by the chart's keyboard picker.
export function sightContacts(s){
  return [...watchView(s).contacts,...(s.battle.convoy?.members??[])]
}

export function orderSight(s,key,value){
  if(s.result||scopeDepth(s)===null)return false
  const b=s.battle
  if(key==='markSight'){
    // The lens tests visibility at click time. Replay keeps only the bearing.
    if(!b.mast?.raising||b.mast.travel!==4||!Number.isInteger(value)||value<0||value>=360)return false
    b.sights??=[]
    b.sights.push({time:s.time,bearing:value,label:null,link:null})
    return true
  }
  if(!Array.isArray(value)||value.length!==2)return false
  const [index,choice]=value
  const note=Number.isInteger(index)&&b.sights?.[index]
  if(!note)return false
  if(key==='labelSight'){
    if(note.label===choice||choice!==null&&!sightLabels.includes(choice))return false
    note.label=choice
  }else if(key==='linkSight'){
    if(note.link===choice||choice!==null&&!sightContacts(s).some(v=>v.id===choice))return false
    note.link=choice
  }else return false
  return true
}
