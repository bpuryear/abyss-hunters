import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {compareExterior} from './compare-exterior.mjs'

const dir='docs/evidence/core153/'
const hash=data=>createHash('sha256').update(data).digest('hex')
const keys=['old','final']
const runs=await Promise.all(keys.map(async k=>{
  const r=JSON.parse(await readFile(dir+k+'/report.json'))
  assert.ok(r.passed)
  assert.deepEqual(r.errors,[])
  assert.deepEqual(r.viewport,{width:1280,height:720})
  assert.equal(r.frames.length,3)
  return r
}))
assert.equal(runs[0].browser,runs[1].browser)
assert.equal(runs[1].sha256,hash(await readFile('dist/Abyss.html')))
const frames=[]
for(const [i,frame] of runs[0].frames.entries()){
  const {name,clock}=frame
  for(const field of ['clock','name','helm','render','photo'])assert.deepEqual(frame[field],runs[1].frames[i][field])
  const images=await Promise.all(keys.map(async(key,n)=>{
    const data=await readFile(dir+key+'/'+name+'.png')
    assert.equal(hash(data),runs[n].frames[i].sha256)
    return 'data:image/png;base64,'+data.toString('base64')
  }))
  frames.push({name,clock,paused:true,images})
}
await compareExterior(frames,'0.152','0.153')
