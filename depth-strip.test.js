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
