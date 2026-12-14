import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3} from 'three'
import {floatPose,seaShader} from './float.js'

// Independent midpoint integration reads the actual shader coefficients.
// Rotate local sample points through Three rather than reusing pose math.
const shader=seaShader
const waves=[...shader.matchAll(/wave\(v,vec2\(([-.\d]+),([-.\d]+)\),([.\d]+),([.\d]+)\)/g)]
  .map(m=>m.slice(1).map(Number))

test('heave follows sea height and both hull axes incline with their sampled water',()=>{
  assert.equal(waves.length,8)
  for(const [yaw,length,beam] of [[0,37,11],[Math.PI/2,110,18],[-.72,126,21],[1.81,37,11]]){
    const x=174,z=-92,t=6.5,storm=.92
    const pose=floatPose(x,z,yaw,length,beam,t,storm)
    const turn=new Euler(0,yaw,0,'YXZ')
    const attitude=new Euler(pose.pitch,yaw,pose.roll,'YXZ')
    let total=0,across=0,along=0
    for(let i=0;i<420;i++)for(let j=0;j<96;j++){
      const p=new Vector3(.8*beam*((j+.5)/96-.5),0,.88*length*((i+.5)/420-.5)).applyEuler(turn)
      let y=0
      for(const [kx,kz,a,w] of waves)y+=a*Math.sin(kx*(p.x+x)+kz*(p.z+z)+t*w)
      total+=y
      across+=(Math.floor(j/32)-1)*y
      along+=(Math.floor(i/60)-3)*y
    }
    assert.ok(Math.abs(pose.heave-total*(1+2*storm)/(420*96))<.001)
    assert.ok(new Vector3(1,0,0).applyEuler(attitude).y*across>0)
    assert.ok(new Vector3(0,0,1).applyEuler(attitude).y*along>0)
  }
})

test('rough water stays bounded, smooth and replayable for tug and ferry',()=>{
  for(const [length,beam] of [[37,11],[126,21]]){
    const at=t=>floatPose(30,-23,.73,length,beam,t,1)
    const initial=at(0)
    let prior=initial
    for(let i=1;i<=1800;i++){
      const p=at(i/60)
      assert.ok(Math.abs(p.heave)<3&&Math.abs(p.pitch)<=.105&&Math.abs(p.roll)<=.19)
      assert.ok(Math.abs(p.heave-prior.heave)<.075)
      assert.ok(Math.abs(p.pitch-prior.pitch)<.006&&Math.abs(p.roll-prior.roll)<.009)
      prior=p
    }
    assert.deepEqual(at(0),initial)
  }
})

test('swell follows deep-water dispersion without an exact loop in a 22-minute passage',()=>{
  const gcd=(a,b)=>b?gcd(b,a%b):a
  for(const [x,z,,w] of waves)assert.ok(Math.abs(w-Math.sqrt(9.81*Math.hypot(x,z)))<=.0005)
  const divisor=waves.map(w=>Math.round(w[3]*1000)).reduce(gcd)
  assert.ok(2000*Math.PI/divisor>1320)
})
