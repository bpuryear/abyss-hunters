import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {stationList} from './tools/wave2/fleet-stations.js'
import {mk26Mount,singleMount,singlebMount,akStations,twinStations,boforsStations,lampMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const entries=Object.entries(hulls).sort(([a],[b])=>a.localeCompare(b,'en'))
const catalogue=entries.map(([id,asset])=>[id,stationList(id,asset)])

test('the reviewed labels stay on the same packed anchors in Blender order',()=>{
  const manifest=catalogue.flatMap(([id,stations])=>stations.map(({name,part})=>[id,name,part.base??'lift']))
  assert.equal(manifest.length,209)
  const names=new Set(manifest.map(row=>row[1]))
  assert.equal(names.size,46)
  assert.ok(!names.has('Station'))
  // Recheck the plate index against the source before accepting a changed fit.
  assert.equal(createHash('sha256').update(JSON.stringify(manifest)).digest('hex'),
    'e25e32c0cfebc099a86e1d8cb728f9a473e1eba24d2dabb516f00d7e6373bd45')
})

test('the game presets agree with the catalogue and omit stowed Kresta groups',()=>{
  for(const [id,stations] of catalogue){
    const byName=name=>stations.filter(item=>item.name===name).map(item=>item.part)
    assert.equal(byName('Mk 26').find(m=>m.base[2]<0),mk26Mount({model:id}),id)
    const singles=stations.filter(({name})=>name==='Mk 13'||name==='Mk 22')
    assert.equal(singles[0]?.part,singleMount({model:id}),id)
    assert.equal(singles[1]?.part,singlebMount({model:id}),id)
    assert.deepEqual(byName('AK-630'),akStations(id)?.filter(m=>m.range)??[],id)
    assert.deepEqual(byName('AK-725'),twinStations(id)??[],id)
    assert.deepEqual(byName('40 mm Bofors'),boforsStations(id)??[],id)
    assert.equal(byName('Projector').at(-1),lampMount({model:id}),id)
    const labels=stations.map(item=>item.name)
    if(id==='nimitz')assert.deepEqual(labels,['Phalanx','Mk 29','Phalanx','Mk 29','Phalanx'])
    if(id==='flower')assert.deepEqual(labels.slice(-2),['Projector','Projector'])
    if(id==='grisha')assert.deepEqual(labels,['Osa-M','AK-725','AK-630'])
    if(id==='tribal')assert.deepEqual(labels.slice(0,4),['Twin 4.7″','Twin 4.7″','Twin 4″','Twin 4.7″'])
    if(id==='kynda')assert.deepEqual(labels.slice(0,3),['SM-70','SM-70','M-1 Volna'])
  }
})

test('a changed group count keeps every station selectable without stale names',()=>{
  const batteries=hulls.nimitz.batteries.slice(1)
  const items=stationList('nimitz',{batteries})
  assert.deepEqual(items.map(s=>s.part),batteries)
  assert.ok(items.every(s=>s.name==='Station'))
})
