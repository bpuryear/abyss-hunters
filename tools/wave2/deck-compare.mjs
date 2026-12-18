// Run from the checkout root. Supply the previous deck-batteries module,
// e.g. git show 8e8090e1:models/deck-batteries.js > models/baseline.mjs
// node tools/wave2/deck-compare.mjs models/baseline.mjs essex casablanca
import {navalModel} from '../../models/naval.js'
import hulls from '../../models/naval.json' with {type:'json'}
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const [reference,...timed]=process.argv.slice(2)
const {deckBatteries}=await import(pathToFileURL(reference))
// Compare only rigs supported by both animators. The two translating
// platforms are checked against Blender in eastern-parity.mjs.
const armed=Object.keys(hulls).filter(id=>!hulls[id].lift&&(hulls[id].batteries||hulls[id].scanners))
assert(armed.length&&timed.every(id=>armed.includes(id)))
console.log(process.version,armed.length,'ships')
for(const model of armed){
  const asset=hulls[model]
  const pair=[navalModel({model}),navalModel({model})]
  const geometry=pair.map(root=>root.children[0].geometry)
  deckBatteries(pair[0],geometry[0],asset.batteries??[],asset.scanners)
  const hooks=pair.map(root=>root.userData.animateDeck)
  const attrs=geometry.map(g=>[g.attributes.position,g.attributes.normal])
  const bytes=attrs.map(list=>list.map(({array:a})=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)))
  function verify(t,near=true,loss=0,changed){
    const version=attrs[0][0].version
    for (const hook of hooks) hook(t,8,0,near,loss)
    for(let i=0;i<2;i++){
      const a=attrs[0][i],b=attrs[1][i]
      assert.ok(bytes[0][i].equals(bytes[1][i]),model+' differing attribute '+i+' time '+t)
      assert.equal(a.version,b.version)
      if(changed!==undefined)assert.equal(a.version-version,+changed)
      assert.deepEqual(a.updateRanges,b.updateRanges)
      assert.equal(a.usage,b.usage)
      a.clearUpdateRanges()
      b.clearUpdateRanges()
    }
  }
  for(let i=0;i<=288;i++)verify(i/24)
  verify(3,true,0)
  verify(3,true,0,false)
  verify(3,false,0)
  verify(4,false,0,false)
  verify(4,true,0)
  verify(5,true,1)
  verify(6,true,1,false)
  verify(6,true,0)
  console.log(model,'passed 289 + 8')
  if(!timed.includes(model))continue
  const times=[[],[]],cpu=[[],[]]
  const cycles=3

  // Warm both through 12 s, then measure 36 s by default. Alternate first call each frame.
  for(let i=0;i<720*(cycles+1);i++){
    const t=i/60
    for(let j=0;j<2;j++){
      const k=(j+i)%2
      const usage=process.threadCpuUsage()
      const start=performance.now()
      hooks[k](t,8,0,true,0)
      const elapsed=performance.now()-start
      const {user,system}=process.threadCpuUsage(usage)
      if(i>=720){
        times[k].push(elapsed)
        cpu[k].push((user+system)/1000)
      }
    }
  }
  // Per-call CPU accounting can quantize to zero. Aggregate over a complete cycle.
  for(const [i,samples] of times.entries()){
    samples.sort((a,b)=>a-b)
    console.log(model,i?'revised':'parent',samples.length,'wall median, p95 ms',samples[360*cycles],samples[684*cycles],
      'thread CPU mean ms',cpu[i].reduce((sum,x)=>sum+x,0)/samples.length)
  }
}
