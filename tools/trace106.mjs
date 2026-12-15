// node tools/trace106.mjs > /tmp/trace106.json
// Compare the two watch log layouts on the same synthetic 22-minute record.
import {depthStrip} from '../depth-strip.js'
import assert from 'node:assert/strict'
import {arch,cpus,platform,release} from 'node:os'
import {hrtime} from 'node:process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

const orders=[180,25,150,40,200,25]
let depth=38
const frames=Array.from({length:1321},(_,time)=>{
  const orderedDepth=time?orders[Math.floor((time-1)/220)]:depth
  depth+=Math.sign(orderedDepth-depth)
  return {time,depth,orderedDepth}
})
const warmup=50,runs=200
const layouts=[{compact:false},{compact:true}].map(({compact})=>({compact,us:[],bytes:[]}))
for(let i=-warmup;i<runs;i++){
  const second=Math.round(Math.abs(i)*1320/(runs-1))
  // Alternate which mode runs first at each selected time.
  for(const layout of layouts.reverse()){
    const start=hrtime.bigint()
    const svg=depthStrip(frames,second,layout.compact)
    const elapsed=Number(hrtime.bigint()-start)/1000
    assert.ok(svg.includes(layout.compact?'viewBox="0 0 440 126"':'viewBox="0 0 720 130"'))
    assert.ok(svg.includes('Ordered depth '+frames[second].orderedDepth+' m'))
    if(i>=0){
      layout.us.push(elapsed)
      layout.bytes.push(Buffer.byteLength(svg))
    }
  }
}
function stats(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  const median=(sorted[runs/2-1]+sorted[runs/2])/2
  return {min:sorted[0],median:+median.toFixed(3),p95:sorted[Math.ceil(.95*runs)-1],max:sorted.at(-1)}
}
console.log(JSON.stringify({
  scope:'Node SVG string generation only. Excludes DOM, layout, paint and GPU.',
  environment:{node:process.version,v8:process.versions.v8,platform:platform(),release:release(),arch:arch(),cpu:cpus()[0].model},
  depthStripSHA256:createHash('sha256').update(readFileSync(new URL('../depth-strip.js',import.meta.url))).digest('hex'),
  fixture:{samples:frames.length,startDepth:frames[0].depth,orderEverySeconds:220,orders},
  warmupPerMode:warmup,runsPerMode:runs,percentile:'nearest rank',
  modes:layouts.map(({compact,us,bytes})=>({compact,microseconds:stats(us),utf8Bytes:stats(bytes)}))
},null,2))
