import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {helmMotion} from './helm.js'

// Observed game motion at the Norwegian Sea start. Distances are metres over
// ground, including current, from the order to the first fully settled tick.
const trials=[
  {heading:72,speed:9,turnSeconds:18,slowSeconds:0,path:87.04,displacement:85.76},
  {heading:36,speed:0,turnSeconds:0,slowSeconds:18,path:47.10,displacement:46.65},
  {heading:72,speed:4,turnSeconds:18,slowSeconds:10,path:52.85,displacement:52.48},
  {heading:72,speed:0,turnSeconds:18,slowSeconds:18,path:44.88,displacement:44.42}
]

for(const trial of trials){
  const {heading,speed,turnSeconds,slowSeconds}=trial
  test('Norway 1× · manual response to '+heading+'° and '+speed+' kn',()=>{
    const s=startEncounter(1987,false,0,true,'ocean172-2','manual')
    const {x,y}=s
    if(heading!==s.heading)order(s,'heading',heading)
    if(speed!==s.speed)order(s,'speed',speed)
    assert.deepEqual([s.time,s.heading,s.speed,s.depth],[0,36,9,38])
    const settled=Math.max(turnSeconds,slowSeconds)
    let path=0
    for(let t=1;t<=settled+5;t++){
      const fromX=s.x,fromY=s.y
      step(s)
      assert.equal(s.time,t)
      assert.deepEqual([s.targetHeading,s.targetSpeed,s.depth],[heading,speed,38])
      assert.equal(s.heading,t<turnSeconds?36+2*t:heading)
      assert.equal(s.speed,t<slowSeconds?9-.5*t:speed)
      const metres=Math.hypot(s.x-fromX,s.y-fromY)
      path+=metres
      assert.ok(Math.abs(metres-helmMotion(s).groundSpeed*.514444)<1e-6)
      if(t===settled){
        assert.equal(+path.toFixed(2),trial.path)
        assert.equal(+Math.hypot(s.x-x,s.y-y).toFixed(2),trial.displacement)
      }
      // The engines can stop while the current still carries the boat.
      if(!speed&&t>settled)assert.equal(+metres.toFixed(3),.615)
    }
  })
}
