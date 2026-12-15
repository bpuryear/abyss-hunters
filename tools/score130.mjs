// Validate the capture identities before comparing the gameplay builds.
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const dir='docs/evidence/core130/'
const json=async path=>JSON.parse(await readFile(dir+path+'.json','utf8'))
const previous=await json('old/live'),current=await json('new/live')
assert.notEqual(previous.sha256,current.sha256)
assert.equal(current.steps.length,8)
for(const [name,run] of [['old',previous],['new',current]]){
  assert.equal(run.pass,true)
  assert.deepEqual(run.errors,[])
  for(const frame of run.steps){
    const file=await readFile(dir+name+'/'+frame.name+'.jpg')
    assert.equal(createHash('sha256').update(file).digest('hex'),frame.hash)
  }
}
const settings=run=>run.steps.map(({hash,...rest})=>rest)
assert.deepEqual(settings(previous),settings(current))
const prior=await json('profile/old'),next=await json('profile/new')
assert.deepEqual(next.boundsMetres,prior.boundsMetres)
assert.equal(next.meshes,1)
assert.ok(next.triangles<4096)
const results=[]
for(const [index,path] of ['perf','pair0','pair1','pair2'].entries()){
 const run=await json(path)
 const build=index%2?previous:current
 assert.equal(run.sha256,build.sha256)
 assert.equal(run.mode,'smoke')
 assert.equal(run.view,'external')
 assert.equal(run.sampleSeconds,12)
 assert.equal(run.quality,'high')
 assert.equal(run.browser,build.chromium)
 assert.deepEqual(run.viewport,{width:1440,height:900})
 results.push({path,build:index%2?'0.129':'0.130',...run.summary})
}
const report={previous:previous.sha256,current:current.sha256,matchedFrames:current.steps.length,results}
await writeFile(dir+'score.json',JSON.stringify(report,null,2)+'\n')
console.table(results)
