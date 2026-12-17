// node tools/krivak-bench.mjs — CPU pose work only, with no GPU submission.
// BASELINE=1 runs this script in a checkout with the original static hull.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const unit=vesselFor({region:2},'C06')
assert.equal(unit.name,'Krivak I')
const ship=historical(unit,1987)
const update=ship.userData.animateDeck
const animated=typeof update==='function'
assert.equal(animated,process.env.BASELINE!=='1')
const g=ship.children[0].geometry
const {position,normal}=g.attributes
const result={node:process.version,ship:unit.name,animated,frames:1440,batch:24,
  geometryBytes:Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)}
for(const mode of ['near','distant','paused']){
  const draw=i=>update?.(mode==='paused'?0:i/60,12,.41,mode!=='distant',0)
  for(let i=0;i<240;i++)draw(i)
  const start=position.version,times=[]
  for(let i=0;i<result.frames;i+=result.batch){
    const t=performance.now()
    for(let j=0;j<result.batch;j++)draw(i+j)
    times.push((performance.now()-t)/result.batch)
  }
  times.sort((a,b)=>a-b)
  const updates=position.version-start
  // A pose can bump the version repeatedly before one render. Count the
  // final requested ranges once. No new version means no buffer upload.
  const floats=[position,normal].flatMap(a=>a.updateRanges).reduce((n,r)=>n+r.count,0)
  result[mode]={
    triangles:Math.min(g.drawRange.count,position.count)/3,
    positionVersionBumpsPerFrame:updates/result.frames,
    dirtyBytesPerFrame:updates?floats*4:0,
    medianBatchMsPerFrame:times[Math.floor(times.length*.5)],
    p95BatchMsPerFrame:times[Math.floor(times.length*.95)]
  }
}
console.log(JSON.stringify(result,null,2))
