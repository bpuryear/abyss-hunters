import test from 'node:test'
import assert from 'node:assert/strict'
import {floatPose,swell} from './float.js'

// Independent composite Simpson quadrature in local metres. Fit slopes
// directly from the projected elevations over a dense waterplane.
function reference(x,z,yaw,length,beam,t,storm,depth){
  const nx=96,nz=512,halfX=.4*beam,halfZ=.44*length
  const cos=Math.cos(yaw),sin=Math.sin(yaw)
  const waves=swell.map(([kx,kz,a,w])=>[kx,kz,a*(1+2*storm)*Math.exp(-depth*Math.hypot(kx,kz)),w*t])
  const weight=(i,n)=>i===0||i===n?1:i%2===0?2:4
  let m=0,xx=0,zz=0,y=0,xy=0,zy=0
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
    const u=(2*i/nx-1)*halfX,v=(2*j/nz-1)*halfZ
    const dx=x+u*cos+v*sin,dz=z+v*cos-u*sin
    const area=weight(i,nx)*weight(j,nz)
    let h=0
    for(const [kx,kz,a,phase] of waves)h+=a*Math.sin(dx*kx+dz*kz+phase)
    m+=area
    xx+=area*u*u
    zz+=area*v*v
    y+=area*h
    xy+=area*h*u
    zy+=area*h*v
  }
  return {heave:y/m,pitch:.105*Math.tanh(-.65*zy/zz/.105),roll:.19*Math.tanh(.48*xy/xx/.19)}
}

test('continuous heave and tilt match integrated wave elevations at surface and depth',()=>{
  const transverse=Math.atan2(swell[0][0],swell[0][1])
  for(const args of [
    [30,-23,.73,42,11,9,1,0],
    [-89,63,transverse+1e-11,148,22,48,.6,0],
    [174,-92,transverse+Math.PI/2,105,10,16,.9,5],
    [102,72,-1.4,105,10,15.5,1,38]
  ]){
    const expected=reference(...args),actual=floatPose(...args)
    for(const key of ['heave','roll','pitch']){
      assert.ok(Math.abs(expected[key]-actual[key])<1e-6,key+' error '+(expected[key]-actual[key]))
    }
  }
})

test('depth filters out short chop without a frame history or a surface discontinuity',()=>{
  const pose=depth=>floatPose(30,-23,.73,105,10,9,1,depth)
  const start=pose(0)
  assert.deepEqual(start,pose())
  for(const key of ['heave','roll','pitch']){
    assert.ok(Math.abs(start[key]-pose(.000001)[key])<1e-6)
    // The longest swell still contributes micrometres at 250 m.
    assert.ok(Math.abs(pose(250)[key])<(key==='heave'?2e-5:1e-6))
  }
  assert.deepEqual(pose(0),start)
})
