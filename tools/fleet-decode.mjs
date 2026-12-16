// node tools/fleet-decode.mjs <baseline models folder> > decode.json
// Measure only the CPU path from an in-memory string to a BufferGeometry.
// Each pair opens a hull and its animated deck. No renderer or GPU uploads.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from '../models/packed.js'

function read(dir){
  const get=name=>JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
  const decks=get('refit')
  const records={...get('naval'),...get('yard')}
  return Object.entries(records).map(([id,hull])=>({id,hull,deck:hull.deck??decks[id]}))
}
function load(record){
  return unpack(record,gunzipSync(decode(record.data)).buffer)
}
function measure({hull,deck}){
  const start=performance.now()
  const a=load(hull),b=load(deck)
  const elapsed=performance.now()-start
  a.dispose()
  b.dispose()
  return elapsed
}
function summary(samples){
  const sorted=samples.slice().sort((a,b)=>a-b)
  const percentile=p=>+sorted[Math.ceil(sorted.length*p)-1].toFixed(3)
  return {medianMs:percentile(.5),p95Ms:percentile(.95),maxMs:percentile(1)}
}
const [baseline]=process.argv.slice(2)
assert.ok(baseline,'Pass the original models directory')
const before=read(baseline),after=read('models')
assert.deepEqual(before.map(r=>r.id),after.map(r=>r.id))
const rows=before.map(({id})=>({id,before:[],after:[]}))
// Warm both paths, then reverse the order for each model and each pass.
for(let pass=-1;pass<6;pass++){
  for(const [i,row] of rows.entries()){
    const first=(pass+i)%2===0
    const a=measure(first?before[i]:after[i])
    const b=measure(first?after[i]:before[i])
    if(pass>=0){
      row.before.push(first?a:b)
      row.after.push(first?b:a)
    }
  }
}
const stats=key=>summary(rows.flatMap(row=>row[key]))
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,
  before:stats('before'),after:stats('after'),ships:rows.map(r=>({
    id:r.id,before:summary(r.before),after:summary(r.after)
  }))},null,2))
