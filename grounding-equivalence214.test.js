import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'
import {installGrounding} from './grounding-hull.js'

// Full Float32 position and normal buffers from 0.213 (4ec8af1), in frame
// order. Generate these with that revision, never the implementation under test.
const baseline=[
  'e022aefa9e7a245d7c6d4e7764a345652f922877acdda2bbdea0444abf837577',
  '36391c0ed58b9cacbeb126e6185281316d71c1d94f942152963f8a51b77399fe',
  '877ad35b797122e52d7fa72a3e72adf4118f31724e35cd01f2c8fb0d558f06c5',
  '00ea03ea66fa3b9c230cdf2adc095619406b6321a9f48b5ccb187c0567b2716f'
]

const bow={bay:2,time:5,severity:.84}
const stern={bay:0,time:6,severity:.63}
const middle={bay:1,time:7,severity:.72}
const deeper={...bow,changed:8,previous:bow.severity,severity:1}
const faint={bay:1,time:12,severity:.18}
const frames=[
  [[],0],[[bow],5],[[bow],5.25],[[bow],6],
  [[bow,stern],6.375],[[stern,middle,bow],7.5],
  [[middle,deeper,stern],8],[[middle,deeper,stern],8.625],
  [[deeper,stern,middle],9],[[stern,middle,deeper],100],
  // Rewind to a partial impact, remove individual bays, then clear all.
  [[bow,stern],6.375],[[stern],7],[[middle],9],[null,10],
  // A weak impact flexes briefly but leaves no settled dent.
  [[faint],12.25],[[faint],13],[[deeper,middle,stern],14],[[],15]
]

for(const [region,{year}] of regions.entries()){
  const unit=vesselFor({region},'Sable')
  test(unit.name+' reproduces positions and normals independent of impact order',()=>{
    const model=historical(unit,year,true,true)
    weatherHull(model)
    const update=installGrounding(model,unit)
    const {position,normal}=model.children[0].geometry.attributes
    // Compare against an independent clean start per frame so changes to
    // artwork do not require blessing a new whole-mesh digest.
    const reference=historical(unit,year,true,true)
    weatherHull(reference)
    const reset=installGrounding(reference,unit)
    const expected=reference.children[0].geometry.attributes
    const hash=createHash('sha256')
    for(const [records,time] of frames){
      update(records,time)
      reset([],time)
      reset(records,time)
      assert.deepEqual(position.array,expected.position.array)
      assert.deepEqual(normal.array,expected.normal.array)
      hash.update(position.array)
      hash.update(normal.array)
    }
    if(process.env.CHECK_HULL_213==='1')assert.equal(hash.digest('hex'),baseline[region])
  })
}
