import {waterColumn} from './pressure.js'
import {drift} from './current.js'

export function seaBrief(s){
  const b=s.battle
  if(!b.current)return ''
  const {clearance,limit,load}=waterColumn(s)
  function layer(depth,key){
    const lock=b.own.trim
    const room=Math.floor(clearance+s.depth-depth)
    const status=room<0?'Below seabed limit':depth>limit?'Above hull stress threshold':room+' m under keel'
    const action=lock?'Trim locked':s.targetDepth===depth?'Ordered · '+depth+' m':'Order '+depth+' m'
    return `<div><b>${depth} m · ${drift(b.current,depth)}</b>
      <span>${status}</span>
      <button data-act="${key}" ${lock||s.targetDepth===depth?'disabled':''}>${action}</button></div>`
  }
  return `<section class="diversion" id="seaBrief">
    <h3>Water column · Keel clearance ${Math.max(0,Math.floor(clearance))} m</h3>
    <div class="crewLine"><strong>Hull limit ${limit} m</strong><span>Stress ${Math.floor(load*100)}%</span></div>
    <div class="crewChoices">${layer(38,'shallowLayer')}${layer(150,'deepLayer')}</div>
    <small>Clearances apply here. Current reverses with depth and carries the boat even at rest. Ascend within the hull limit to relieve stress before damage begins at 100%.</small>
  </section>`
}
