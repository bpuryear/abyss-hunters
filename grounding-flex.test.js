import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'
import {installGrounding} from './grounding-hull.js'

function hull(region){
  const unit=vesselFor({region},'Sable')
  const model=historical(unit,regions[region].year,true,true)
  weatherHull(model)
  const update=installGrounding(model,unit)
  const {position,normal}=model.children[0].geometry.attributes
  const rest=position.array.slice(),normals=normal.array.slice()
  function sample(records,time){
    update(records,time)
    let lift=0
    for(let i=0;i<position.array.length;i+=3){
      lift=Math.max(lift,position.array[i+1]-rest[i+1])
      const length=Math.hypot(normal.array[i],normal.array[i+1],normal.array[i+2])
      if(!Number.isFinite(length)||Math.abs(length-1)>1e-5)assert.fail('Invalid normal at '+i/3+' at '+time)
    }
    return lift
  }
  return {sample,rest,normals,position,normal,versions:()=>[position.version,normal.version]}
}

for(const region of [2,0]){
  test(regions[region].year+' repeated grounding deepens continuously within each new tick',()=>{
    const {sample,position,versions}=hull(region)
    // First contact was several seconds ago. Only the latest increase is in motion.
    const prior=[{bay:0,time:73,changed:75,previous:.3,severity:.55}]
    const current=[{bay:0,time:73,changed:76,previous:.55,severity:.8}]
    const before=sample(prior,75.99999)
    const boundary=position.array.slice()
    assert.ok(before>0)
    const start=sample(current,76)
    assert.ok(position.array.every((v,i)=>Math.abs(v-boundary[i])<.001),'jump at tick boundary')
    const moving=sample(current,76.12)
    const paused=versions()
    assert.equal(sample(current,76.12),moving)
    assert.deepEqual(versions(),paused)
    const later=sample(current,76.35)
    assert.ok(moving>start&&later!==moving,'the hull should move within the latest second')
    const end=sample(current,76.99999)
    assert.ok(end>start)
    assert.ok(Math.abs(sample(current,77)-end)<.001,'jump on settling')
  })
}

test('settled grounding stops dirtying buffers and clearing it restores the original mesh',()=>{
  const {sample,rest,normals,position,normal,versions}=hull(2)
  const marks=[0,1,2].map(bay=>({bay,time:73+bay,changed:76+bay,previous:.7,severity:1}))
  const depth=sample(marks,90)
  assert.ok(depth>0)
  assert.ok(normal.array.some((v,i)=>v!==normals[i]))
  const settled=versions()
  assert.ok(settled.every(v=>v>0))
  assert.equal(sample(structuredClone(marks),500),depth)
  assert.deepEqual(versions(),settled)
  sample([],501)
  assert.deepEqual(position.array,rest)
  assert.deepEqual(normal.array,normals)
  const cleared=versions()
  assert.ok(cleared.every((v,i)=>v>settled[i]))
  sample(null,502)
  assert.deepEqual(versions(),cleared)
})
