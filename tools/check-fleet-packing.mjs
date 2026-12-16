// Pass a directory with the pre-change naval, yard, refit and outfit JSON.
// The reference path independently decodes the legacy index jumps.
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {gunzipSync as inflate} from 'node:zlib'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from '../models/packed.js'

const baseline=process.argv[2]
assert.ok(baseline,'Pass the original models directory')
const read=(dir,name)=>JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
let count=0
function compare(id,before,after){
  const {data:original,deck:oldDeck,indexDelta:delta,axisTable:oldTable,...oldMetadata}=before
  const {data:encoded,deck:newDeck,indexDelta,axisTable,...metadata}=after
  assert.equal(indexDelta,true,id)
  assert.equal(oldTable,undefined,'Expected a baseline without axis tables')
  assert.deepEqual(metadata,oldMetadata,id)
  const raw=inflate(Buffer.from(original,'base64'))
  if(delta){
    let index=0
    for(let i=before.vertices*24;i<raw.length;i+=2){
      index=(index+raw.readUInt16LE(i))&65535
      raw.writeUInt16LE(index,i)
    }
  }
  const mesh=unpack(after,gunzipSync(decode(encoded)).buffer)
  assert.ok(Buffer.from(mesh.index.array.buffer).equals(raw),id)
  mesh.dispose()
  console.log([id,raw.length,Buffer.from(original,'base64').length,Buffer.from(encoded,'base64').length,!!axisTable].join(','))
  count++
  assert.equal(!!newDeck,!!oldDeck,id)
  if(newDeck)compare(id+'/deck',oldDeck,newDeck)
}
console.log('draw,decoded_bytes,before_gzip,after_gzip,axis_table')
for(const name of ['naval','yard','refit','outfit']){
  if(name==='outfit'&&!existsSync(join(baseline,'outfit.json'))){
    console.error('Partial comparison. No outfit.json in baseline, skipping shared props.')
    continue
  }
  const before=read(baseline,name),after=read('models',name)
  assert.deepEqual(Object.keys(after),Object.keys(before))
  for(const id in before)compare(name+'/'+id,before[id],after[id])
}
console.error(count,'decoded meshes and their metadata match')
