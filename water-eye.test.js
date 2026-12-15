import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,Mesh,MeshBasicMaterial,PlaneGeometry,Raycaster,Vector3,Vector4} from 'three'
import {eyeWave,swell} from './float.js'

// Displace actual Three vertices as in ocean.js and let a ray pick the triangle.
// This checks the grid diagonal as well as the wave and chart coordinates.
for(const segments of [100,300]){
  test('wave at the camera follows both faces of the '+segments+'-segment sea',()=>{
    const regional=segments===300
    const origin=new Vector3(12,17,-25)
    const angle=regional?1.07:-.43,t=regional?3.75:9.2
    const frame=new Vector4(-11125,27700,Math.cos(angle),Math.sin(angle))
    const stormAt=north=>.63+.3*Math.tanh((north+27700)/120)
    const grid=new PlaneGeometry(2,2,segments,segments)
    const positions=grid.attributes.position
    const stretch=v=>v*(102+1900*Math.abs(v)**7+(regional&&Math.abs(v)>.999?74000:0))
    for(let i=0;i<positions.count;i++){
      const u=positions.getX(i),v=positions.getY(i)
      const x=origin.x+stretch(u),z=origin.z+stretch(v)
      const east=frame.x+frame.z*x-frame.w*z,south=frame.y+frame.w*x+frame.z*z
      let height=0
      if(!regional||Math.max(Math.abs(u),Math.abs(v))<=.999){
        for(const [kx,kz,a,w] of swell)height+=a*Math.sin(kx*east+kz*south+w*t)
      }
      positions.setXYZ(i,x,height*(1+2*stormAt(-south)),z)
    }
    const sea=new Mesh(grid,new MeshBasicMaterial({side:DoubleSide}))
    const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
    const heights=[]
    for(const [dx,dz] of [[.11,.39],[.39,.11],[-31.57,8.29],[70.25,-56.79],[-94.32,-72.34],[15.31,64.51]]){
      const eye=new Vector3(origin.x+dx,0,origin.z+dz)
      ray.ray.origin.set(eye.x,10,eye.z)
      const expected=ray.intersectObject(sea)[0].point.y
      const actual=eyeWave(eye,origin,frame,t,stormAt,segments,regional)
      assert.ok(Math.abs(expected-actual)<.0001,`offset ${dx}, ${dz} expected ${expected}, got ${actual}`)
      heights.push(expected)
    }
    assert.ok(Math.min(...heights)<0&&Math.max(...heights)>0)
  })
}
