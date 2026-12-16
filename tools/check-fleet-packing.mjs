// Compare with the preceding revision's unmodified packed files. Supply a
// directory holding naval.json, yard.json and refit.json from that revision.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {unpack} from '../models/packed.js'

const baseline=process.argv[2]
assert.ok(baseline,'Pass the original models directory')
const read=(dir,name)=>JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
let count=0
function compare(id,before,after){
  const {data:original,deck:oldDeck,...oldMetadata}=before
  const {data:encoded,deck:newDeck,indexDelta,...metadata}=after
  assert.equal(indexDelta,true,id)
  assert.deepEqual(metadata,oldMetadata,id)
  const bytes=data=>gunzipSync(Buffer.from(data,'base64'))
  const mesh=unpack(after,Uint8Array.from(bytes(encoded)).buffer)
  assert.ok(Buffer.from(mesh.index.array.buffer).equals(bytes(original)),id)
  mesh.dispose()
  count++
  assert.equal(!!newDeck,!!oldDeck,id)
  if(newDeck)compare(id+'/deck',oldDeck,newDeck)
}
for(const name of ['naval','yard','refit']){
  const before=read(baseline,name),after=read('models',name)
  assert.deepEqual(Object.keys(after),Object.keys(before))
  for(const id in before)compare(id,before[id],after[id])
}
console.log(count,'decoded meshes and their metadata match')
