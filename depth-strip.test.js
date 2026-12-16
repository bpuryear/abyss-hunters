import test from 'node:test'
import assert from 'node:assert/strict'
import {depthStrip} from './depth-strip.js'

test('Sable strip opens with one plotted depth, no imaginary travel',()=>{
  const svg=depthStrip([{time:0,depth:38}],0)
  assert.equal(svg.match(/>00:00</g).length,1)
  assert.match(svg,/data-left="56" data-right="692"/)
  assert.match(svg,/<circle cx="56"/)
  assert.doesNotMatch(svg,/NaN|Infinity/)
  assert.equal(depthStrip([],0),'')
})
test('depth increases downward, keeping turns on a fixed scale across selection',()=>{
  const frames=[0,5,10,15,10,0].map((depth,time)=>({depth,time,extra:'private'}))
  const svg=depthStrip(frames,3)
  assert.match(svg,/d="M56 12L437.6 101L564.8 71.33L692 12"/)
  assert.match(svg,/<circle cx="437.6" cy="101"/)
  assert.match(svg,/At 00:03, 15 m/)
  assert.doesNotMatch(svg,/private/)
  assert.match(depthStrip(frames,10),/<circle cx="692" cy="12"/)
})
test('depth strip keeps both clock ends readable at every patrol duration',()=>{
  const frames=[]
  for(let time=0;time<=1320;time++){
    frames.push({time,depth:38})
    const svg=depthStrip(frames,time)
    const ticks=[...svg.matchAll(/<text x="([\d.]+)" y="121"/g)].map(m=>Number(m[1]))
    assert.equal(ticks[0],56)
    if(time)assert.equal(ticks.at(-1),692)
    for(let i=1;i<ticks.length;i++)assert.ok(ticks[i]-ticks[i-1]>=63)
  }
})

test('ordered depth changes in steps at the order second on a shared scale',()=>{
  const frames=[10,10,30,30,15].map(orderedDepth=>({orderedDepth,depth:15}))
  const svg=depthStrip(frames,2)
  assert.match(svg,/d="M56 41.67H374V101H692V56.5"[^>]+stroke-dasharray="6 4"/)
  assert.ok(svg.indexOf('stroke-dasharray')<svg.indexOf('stroke="#98e1c7"'))
  assert.match(svg,/At 00:02, 15 m. Ordered depth 30 m./)
  assert.match(svg,/cx="374" cy="56.5"/)
  assert.match(svg,/x="369" y="96"/)
})

test('compact plot breaks order trace at missing readings',()=>{
  const frames=[10,10,null,10,10].map(orderedDepth=>({orderedDepth,depth:15}))
  const svg=depthStrip(frames,2,true)
  assert.match(svg,/d="M56 68.67H145M323 68.67H412"/)
  assert.doesNotMatch(svg,/Ordered depth|NaN|Infinity/)
})

test('compact depth chart ticks stay clear at every duration',()=>{
  const frames=[]
  for(let time=0;time<=1320;time++){
    frames.push({depth:38,orderedDepth:100})
    const svg=depthStrip(frames,time,true)
    assert.match(svg,/viewBox="0 0 440 126" data-left="56" data-right="412"/)
    assert.doesNotMatch(svg,/NaN|Infinity/)
    const ticks=[...svg.matchAll(/<text x="([\d.]+)" y="117"/g)].map(m=>Number(m[1]))
    assert.equal(ticks[0],56)
    if(time)assert.equal(ticks.at(-1),412)
    for(let i=1;i<ticks.length;i++)assert.ok(ticks[i]-ticks[i-1]>=63)
  }
})

test('short Watch keeps the time axis and leaves four distinct depth labels',()=>{
  const frames=Array.from({length:68},()=>({depth:38,orderedDepth:38}))
  for(const compact of [false,true]){
    const normal=depthStrip(frames,36,compact)
    const short=depthStrip(frames,36,compact,true)
    const x=svg=>svg.match(/<circle cx="([\d.]+)"/)[1]
    assert.equal(x(short),x(normal))
    assert.match(short,/viewBox="0 0 \d+ 94"/)
    const labels=[...short.matchAll(/<text x="46" y="([\d.]+)" text-anchor="end"/g)].map(m=>Number(m[1]))
    assert.equal(labels.length,4)
    for(let i=1;i<labels.length;i++)assert.ok(labels[i]-labels[i-1]>=17)
  }
})
