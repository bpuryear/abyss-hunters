// node tools/fleet-parity.mjs /path/to/baseline-checkout
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {historical} from '../historical.js'
import {fleets,regions,vesselFor} from '../regions.js'
import {batteryPose,secondaryPose} from '../models/iowa-motion.js'

assert(process.argv[2],'Supply a baseline checkout with dependencies installed')
const source=pathToFileURL(resolve(process.argv[2],'historical.js'))
assert.notEqual(source.href,new URL('../historical.js',import.meta.url).href)
const {historical:baseline}=await import(source)

function metadata(root){
  assert.equal(root.children.length,1)
  const [{geometry,material,children}]=root.children
  assert.equal(geometry.index,null)
  const {uuid,...settings}=material.toJSON()
  const rig=Object.entries(root.userData).map(([key,value])=>
    [key,typeof value==='function'?'function':value])
  return {settings,defines:material.defines,rig:Object.fromEntries(rig),
    groups:geometry.groups,draw:geometry.drawRange,
    anchors:children.map(child=>[child.name,child.position.toArray()])}
}

function compare(actual,expected,label){
  assert.deepEqual(metadata(actual),metadata(expected),label+' mesh and rig')
  for(const key of ['position','color','normal']){
    const [a,b]=[actual,expected].map(root=>root.children[0].geometry.attributes[key])
    const layout=attr=>[attr.array.constructor.name,attr.itemSize,attr.normalized,attr.usage,attr.updateRanges]
    assert.deepEqual(layout(a),layout(b),label+' '+key+' layout')
    const bytes=({array})=>Buffer.from(array.buffer,array.byteOffset,array.byteLength)
    assert(bytes(a).equals(bytes(b)),label+' '+key+' bytes differ')
  }
}

for(const slot of ['P5','P6','P7','Sable']){
  const unit=vesselFor({region:2},slot),player=slot==='Sable'
  const pair=[historical,baseline].map(build=>build(unit,1987,player,player))
  let checks=0
  function check(stage,apply){
    for(const root of pair)apply?.(root.userData)
    compare(...pair,unit.name+' '+stage)
    checks++
  }
  check('as built')
  if(slot==='P6')check('trained',rig=>rig.poseBattery(batteryPose(6),secondaryPose(18)))
  if(slot==='P5'||slot==='P6'){
    for(const [time,near,loss] of [
      [0,true,false],[6.25,true,false],[12,true,false],[13,false,false],
      [18,true,false],[19,true,true],[24.5,true,false]
    ])check('deck at '+time,rig=>rig.animateDeck(time,8,.41,near,loss))
  }
  if(player)for(const lift of [.5,1,0])check('mast '+lift,rig=>rig.setMast(lift))
  console.log(slot,unit.name,checks,'matching states')
}

// The shared polygon rings also draw spars on the other historical hulls.
let models=0
for(const [r,units] of fleets.entries()){
  const {year}=regions[r]
  for(const unit of units){
    if(unit.shape==='site')continue
    compare(historical(unit,year),baseline(unit,year),year+' '+unit.name)
    models++
  }
}
console.log(models,'register entries match at rest')
