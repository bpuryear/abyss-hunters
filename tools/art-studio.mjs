// Optional Blender build. Keep all generated files outside the regular app.
import {execFileSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const reuse=process.argv.includes('--reuse')
const sha=file=>createHash('sha256').update(read(file)).digest('hex')
function run(script,args=[],game){
  execFileSync(process.execPath,['tools/'+script,...args],{
    stdio:'inherit',env:{...process.env,GAME:game??''}
  })
}
const generate=reuse?[]:['--blender']
run('offline.js')
run('atlantic/build.mjs',['--crossing',...generate],'dist/Abyss.html')
run('shelf/build.mjs',['--fauna',...generate],'results/crossing/Abyss-Atlantic.html')
run('industry/build.mjs',['--ice',...generate],'results/fauna/Abyss-Shelf.html')
run('fauna/check.mjs')
run('industry/verify.mjs',['--ice'])
const inventory=new Map()
for(const series of ['crossing','fauna','ice']){
  for(const entry of JSON.parse(read('results/'+series+'/manifest.json'))){
    const {id,sha256}=entry
    const folder=entry.series??(entry.group==='Convoy'?'crossing':'atlantic')
    const prefix='results/'+folder+'/'+id
    assert.equal(sha(prefix+'.glb'),sha256,id+' stale GLB')
    assert.ok(existsSync(prefix+'.blend'),id+' missing authoring file')
    if(inventory.has(id))assert.equal(inventory.get(id).sha256,sha256)
    inventory.set(id,{id,folder,sha256,triangles:entry.triangles??entry.tris,clips:entry.clips})
  }
}
assert.equal(inventory.size,48)
const game='results/ice/Abyss-Offshore.html'
const page=read(game,'utf8')
for(const path of ['crossing/Atlantic-Field-Guide','fauna/Shelf-Dive','ice/Offshore']){
  const content=read('results/'+path+'.html','utf8')
  assert.ok(page.includes(JSON.stringify(content).replaceAll('<','\\u003c')),path+' stale page')
}
write('results/art-manifest.json',JSON.stringify({game,sha256:sha(game),models:[...inventory.values()]},null,2)+'\n')
console.log(inventory.size,'editable models, three companion modes, open',game)
