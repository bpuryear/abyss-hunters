import test from 'node:test'
import assert from 'node:assert/strict'
import {stationName} from './tools/wave2/fleet-stations.js'
import hulls from './models/naval.json' with {type:'json'}

test('inspection names follow identified animated groups and exclude stowed guns',()=>{
  const labels={}
  for(const [id,asset] of Object.entries(hulls)){
    const names=asset.batteries?.map((m,i,all)=>stationName(id,m,i,all))??[]
    for(const name of names)labels[name]=(labels[name]??0)+1
    if(id==='nimitz')assert.deepEqual(names,['Phalanx','Mk 29','Phalanx','Mk 29','Phalanx'])
    if(id==='flower')assert.deepEqual(names.slice(-2),['Projector','Projector'])
    if(id.startsWith('kresta'))assert.deepEqual(names,['Station','Station','AK-725','AK-725'])
    if(id==='grisha')assert.deepEqual(names,['Station','AK-725','AK-630'])
  }
  assert.deepEqual(labels,{'AK-630':21,'AK-725':5,'40 mm Bofors':18,Phalanx:21,'Mk 29':8,Projector:5,Station:124})
})
