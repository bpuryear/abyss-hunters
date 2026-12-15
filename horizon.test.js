import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {coastRange} from './horizon.js'

// Independent clip-space check. Every skipped triangle must have all
// three vertices outside the same plane, even at the edge of the frame.
function checkSkipped(mesh,camera){
  const {index,attributes:{position}}=mesh.geometry
  const mask=new Uint8Array(position.count),v=new T.Vector4()
  for(let i=0;i<position.count;i++){
    v.set(position.getX(i),position.getY(i),position.getZ(i),1)
      .applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      .applyMatrix4(camera.projectionMatrix)
    const {x,y,z,w}=v
    mask[i]=(x<-w)|((x>w)<<1)|((y<-w)<<2)|((y>w)<<3)|((z<-w)<<4)|((z>w)<<5)
  }
  for(let i=0;i<index.count;i+=3){
    if(!(mask[index.getX(i)]&mask[index.getX(i+1)]&mask[index.getX(i+2)]))
      assert.fail('Potentially visible triangle '+i/3+' was skipped')
  }
}

test('coast visibility respects shifted lenses, heading and compressed relief',()=>{
  const camera=new T.PerspectiveCamera(46,1280/720,.25,6000)
  const target=new T.Vector3()
  for(let region=0;region<4;region++){
    const coast=coastRange(region,0),[mesh]=coast.children
    assert.equal(coast.children.length,1)
    assert.equal(mesh.geometry.groups.length,0)
    coast.visible=false
    for(const scale of [1,.052]){
      coast.scale.y=scale
      camera.setViewOffset(1280,720,scale===1?-150:147,0,1280,720)
      camera.position.set(12000,14,-9000)
      let hits=0,misses=0
      for(const elevation of [.105,1.28])for(let i=0;i<12;i++){
        coast.rotation.y=i*Math.PI/6
        coast.position.set(12000+30*Math.sin(i),14*(1-scale),-9000)
        target.setFromSphericalCoords(1,Math.PI/2+elevation,.27).add(camera.position)
        camera.lookAt(target)
        camera.updateMatrixWorld()
        const visible=mesh.userData.inView(camera)
        assert.equal(mesh.matrixWorld.elements[12],coast.position.x)
        if(visible)hits++
        else{
          checkSkipped(mesh,camera)
          misses++
        }
      }
      assert.ok(hits>0&&misses>0)
    }
  }
})

test('all coastal jobs retain indexed land just inside the near plane, including directly overhead',()=>{
  const camera=new T.PerspectiveCamera(46,1280/720,.25,6000)
  const point=new T.Vector3(),ndc=new T.Vector3()
  for(let region=0;region<4;region++)for(let job=0;job<3;job++){
    const coast=coastRange(region,job),[mesh]=coast.children
    const {index,attributes:{position}}=mesh.geometry
    coast.visible=false
    coast.rotation.y=1.33
    coast.position.set(12000,14,-9000)
    for(const scale of [1,.052]){
      coast.scale.y=scale
      coast.updateMatrixWorld(true)
      for(const k of [0,index.count/2,index.count-1]){
        point.fromBufferAttribute(position,index.getX(k)).applyMatrix4(mesh.matrixWorld)
        for(const offset of [-150,147])for(const overhead of [true,false]){
          camera.setViewOffset(1280,720,offset,0,1280,720)
          // Avoid lookAt's fallback tilt when the view direction parallels up.
          if(overhead)camera.up.set(0,0,-1)
          else camera.up.set(0,1,0)
          camera.position.set(overhead?0:1,overhead?1:0,0)
            .multiplyScalar(camera.near+.00001).add(point)
          camera.lookAt(point)
          camera.updateMatrixWorld()
          ndc.copy(point).project(camera)
          assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1&&ndc.z>-1&&ndc.z<-.999)
          assert.ok(mesh.userData.inView(camera),'Rejected region '+region+' job '+job+' index '+k)
        }
      }
    }
  }
})
