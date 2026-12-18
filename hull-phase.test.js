import test from 'node:test'
import assert from 'node:assert/strict'
import {floatPose} from './float.js'
import {crossingHull} from './naval-register.js'
import {convoyHull} from './formation.js'

const puffin={name:'Puffin',...convoyHull('tug')}
const sable=crossingHull('transit-gato')
const fjord={name:'Fjord',...convoyHull('liner')}
const essex=crossingHull('transit-essex')
const hulls=[puffin,sable,fjord,essex]

// Replay one minute northbound at 4 m/s. Individual waves can cancel
// differently under each hull, so compare mean square motion over the run.
function response({length,beam},depth=0){
  const meanSquare={heave:0,pitch:0,roll:0}
  for(let i=0;i<600;i++){
    const t=i/10
    const pose=floatPose(0,-4*t,0,length,beam,t,.6,depth)
    for(const axis in meanSquare)meanSquare[axis]+=pose[axis]**2/600
  }
  return meanSquare
}

test('longer hulls average out more motion on the same northbound track',()=>{
  const motion=hulls.map(hull=>response(hull))
  for(let i=1;i<hulls.length;i++){
    for(const axis in motion[i]){
      assert.ok(motion[i-1][axis]>motion[i][axis]&&motion[i][axis]>0,
        hulls[i].name+' should have less '+axis+' than '+hulls[i-1].name)
    }
  }
})

test('diving Sable reduces wave motion while preserving a residual swell',()=>{
  const surface=response(sable),shallow=response(sable,8),deep=response(sable,38)
  for(const axis in surface){
    assert.ok(surface[axis]>shallow[axis]&&shallow[axis]>deep[axis]&&deep[axis]>0,axis)
  }
})

test('reversing a hull at the same wave phase preserves heave and reverses both local tilts',()=>{
  for(const {name,length,beam} of hulls){
    const at=yaw=>floatPose(30,-23,yaw,length,beam,9,.6)
    const a=at(.73),b=at(.73+Math.PI)
    assert.ok(Math.abs(a.heave-b.heave)<1e-10,name+' heave')
    assert.ok(Math.abs(a.pitch+b.pitch)<1e-10,name+' pitch')
    assert.ok(Math.abs(a.roll+b.roll)<1e-10,name+' roll')
  }
})
