// node tools/iowa-bench.mjs — CPU pose work only, with no GPU submission.
import {performance} from 'node:perf_hooks'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'

const ship=historical(vesselFor({region:2},'P6'),1987)
const update=ship.userData.animateDeck
const g=ship.children[0].geometry
const {position,normal}=g.attributes
const result={node:process.version,frames:1440,batch:24}
for(const mode of ['near','distant','paused']){
  const draw=i=>update(mode==='paused'?0:i/60,12,.41,mode!=='distant',0)
  for(let i=0;i<240;i++)draw(i)
  const start=position.version,times=[]
  for(let i=0;i<result.frames;i+=result.batch){
    const t=performance.now()
    for(let j=0;j<result.batch;j++)draw(i+j)
    times.push((performance.now()-t)/result.batch)
  }
  times.sort((a,b)=>a-b)
  const updates=position.version-start
  const floats=[position,normal].flatMap(a=>a.updateRanges).reduce((n,r)=>n+r.count,0)
  result[mode]={
    triangles:Math.min(g.drawRange.count,g.index?.count??position.count)/3,
    vertices:position.count,
    positionVersionBumpsPerFrame:updates/result.frames,
    dirtyBytesPerFrame:updates?floats*4:0,
    medianBatchMsPerFrame:times[Math.floor(times.length*.5)],
    p95BatchMsPerFrame:times[Math.floor(times.length*.95)]
  }
}
console.log(JSON.stringify(result,null,2))
