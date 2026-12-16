import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {regionalBed} from './regional-bed.js'
import {floorMesh} from './floor-mesh.js'
import {kelpSites} from './kelp.js'
import {kelpBed} from './models/kelp-bed.js'

function norway(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,16/9,.25,90000)
  const floor=floorMesh(scene,{},''),kelp=kelpBed({},'')
  const s={battle:{relief164:2,index:0},hazards:[],x:-11125,y:-27700,depth:9}
  const bed=regionalBed(s),water=s.depth+2.3
  const [ground]=scene.children
  return ({offset=110,heading=0,time=48.25,eco=false,reduced=false,deep=false,surface=false}={})=>{
    const state=deep?{...s,x:0,y:0}:s
    // Keep a fixed chart bearing to the boat while rotating the scene.
    camera.position.set(offset,surface?20:-3,0).applyAxisAngle(new T.Vector3(0,1,0),heading)
    const patch=floor(state,camera.position,heading,water,bed)
    camera.lookAt(0,0,0)
    kelp(patch,bed,camera,time,eco,reduced)
    scene.updateMatrixWorld()
    const visible=[]
    scene.traverseVisible(node=>{if(node.isInstancedMesh)visible.push(node)})
    const meshes=ground.children.slice()
    const {hasKelp,rootShade,anchor:origin}=ground.material.uniforms
    if(eco||deep||surface){
      assert.equal(visible.length,0)
      for(const mesh of meshes){assert.equal(mesh.visible,false);assert.equal(mesh.count,0)}
      if(patch)assert.equal(hasKelp.value,false)
      return {meshes}
    }
    assert.equal(meshes.length,2)
    assert.equal(meshes[0].material,meshes[1].material)
    assert.ok(meshes[0].geometry.index.count>meshes[1].geometry.index.count)
    assert.equal(hasKelp.value,true)
    assert.ok(rootShade.value.isDataTexture)
    const {width,height,data}=rootShade.value.image
    assert.deepEqual([width,height,data.length],[512,512,512*512])
    assert.ok(data.some(x=>x>0)&&data.some(x=>x===0))
    const anchor=origin.value.clone()
    const sites=kelpSites(bed,anchor.x,-anchor.y)
    // World-space reference independent of the local culling transform.
    const clip=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const frustum=new T.Frustum().setFromProjectionMatrix(clip)
    const roots=[[],[]],forms=[[],[]]
    for(const p of sites){
      const point=new T.Vector3(p.x-s.x,p.y+water,p.z+s.y).applyAxisAngle(new T.Vector3(0,1,0),heading)
      if(camera.position.distanceTo(point)>84||!frustum.intersectsSphere(new T.Sphere(point,1.9*p.scale)))continue
      const tier=Number(reduced||camera.position.distanceTo(point)>25)
      point.y-=.068*p.scale
      forms[tier].push(Math.fround(p.form))
      roots[tier].push(new T.Matrix4().makeRotationY(heading+p.angle)
        .scale(new T.Vector3().setScalar(p.scale)).setPosition(point))
    }
    assert.ok(visible.length>0)
    const poses=meshes.map((mesh,tier)=>{
      assert.ok(mesh.isInstancedMesh)
      const expected=roots[tier]
      assert.equal(mesh.visible,expected.length>0)
      assert.equal(mesh.count,expected.length)
      if(!mesh.visible)return null
      assert.ok(mesh.count<=mesh.instanceMatrix.count)
      assert.deepEqual(mesh.instanceMatrix.updateRanges,[{start:0,count:mesh.count*16}])
      const habit=mesh.geometry.attributes.habit
      assert.ok(habit.isInstancedBufferAttribute)
      assert.deepEqual(habit.updateRanges,[{start:0,count:mesh.count}])
      assert.deepEqual(Array.from(habit.array.subarray(0,mesh.count)),forms[tier])
      const m=new T.Matrix4()
      for(const [i,root] of expected.entries()){
        mesh.getMatrixAt(i,m)
        m.premultiply(mesh.matrixWorld)
        assert.ok(m.elements.every((v,k)=>Math.abs(v-root.elements[k])<1e-5),'misplaced plant '+i)
      }
      return mesh.instanceMatrix.array.slice(0,mesh.count*16)
    })
    assert.equal(visible[0].material.uniforms.swellTime.value,time%5)
    return {meshes,anchor,poses,shade:data.slice()}
  }
}

test('first draw with only distant kelp leaves the unused near mesh hidden',()=>{
  const {poses,meshes}=norway()({offset:110})
  assert.equal(poses[0],null)
  assert.equal(meshes[0].visible,false)
  assert.ok(poses[1])
})

test('reduced detail keeps every visible plant in the distant draw across full and Economy switches',()=>{
  const frame=norway(),offset=105
  const start=frame({offset,reduced:true,time:4.75})
  const [near,far]=start.meshes,index=far.geometry.index,count=far.count
  assert.equal(index.count,210*3)
  function checkFrame(reduced,time){
    const {meshes,poses,shade}=frame({offset,reduced,time})
    start.meshes.forEach((mesh,i)=>assert.equal(mesh,meshes[i]))
    assert.equal(near.count+far.count,count)
    assert.equal(far.geometry.index,index)
    assert.equal(far.material.uniforms.reduced.value,reduced)
    assert.deepEqual(shade,start.shade)
    if(reduced)assert.deepEqual(poses,start.poses)
    else assert.ok(poses.every(Boolean))
  }
  checkFrame(false,5)
  checkFrame(true,5.25)
  frame({offset,reduced:true,eco:true})
  checkFrame(true,6)
})

test('Norway instanced kelp stays chart aligned across turns and floor snaps',()=>{
  const frame=norway()
  const start=frame({offset:105})
  const turned=frame({offset:105,heading:1.13})
  assert.deepEqual(turned.poses,start.poses)
  const shifted=frame({heading:1.13,offset:70})
  assert.ok(start.poses.every(Boolean))
  assert.equal(shifted.poses[0],null)
  assert.ok(shifted.poses[1])
  assert.notDeepEqual(start.anchor,shifted.anchor)
  start.meshes.forEach((mesh,i)=>assert.equal(mesh,shifted.meshes[i]))
  assert.deepEqual(turned.shade,start.shade)
  // One snap is exactly 128 texels. Compare a central square covered by
  // both placement disks, clear of the edges where distant sites drop out.
  assert.equal(start.anchor.x-shifted.anchor.x,62.5)
  let shaded=0
  for(let j=192;j<320;j++)for(let i=128;i<256;i++){
    const index=j*512+i
    assert.equal(start.shade[index],shifted.shade[index+128])
    if(start.shade[index])shaded++
  }
  assert.ok(shaded>0)
  const restored=frame({offset:105})
  assert.deepEqual(restored.poses,start.poses)
  assert.deepEqual(restored.shade,start.shade)
})

test('Economy skips first allocation and hides a previous stand like deep water and surface views',()=>{
  const frame=norway()
  assert.equal(frame({eco:true}).meshes.length,0)
  const start=frame()
  for(const hidden of [{eco:true},{deep:true},{surface:true}]){
    const versions=start.meshes.map(mesh=>mesh.instanceMatrix.version)
    const inactive=frame(hidden)
    assert.deepEqual(inactive.meshes.map(mesh=>mesh.instanceMatrix.version),versions)
    const restored=frame()
    start.meshes.forEach((mesh,i)=>assert.equal(mesh,restored.meshes[i]))
    assert.deepEqual(restored.shade,start.shade)
    assert.deepEqual(restored.poses,start.poses)
  }
})

test('kelp follows replay time through pause, wrap and rewind without reseeding',()=>{
  const frame=norway()
  const start=frame({time:4.75})
  for(const time of [4.75,5,5.125,134.75,0,4.75]){
    assert.deepEqual(frame({time}).poses,start.poses)
  }
})

test('each growth form survives a 25 m detail switch at the same root',()=>{
  const ground=new T.Object3D(),camera=new T.PerspectiveCamera(46,16/9,.25,400)
  const bed={id:'gebco26-2-0',elevation:()=>-15}
  const update=kelpBed({},'')
  ground.material={uniforms:{anchor:{value:new T.Vector2()},hasKelp:{value:false},rootShade:{value:null}}}
  const sites=kelpSites(bed,0,0)
  for(const form of [0,1,2]){
    const p=sites.find(p=>Math.hypot(p.x,p.z)<50&&Math.floor(3*p.form)===form)
    assert.ok(p)
    const root=new T.Vector3(p.x,p.y,p.z)
    for(const range of [24.99,25.01,24.99]){
      camera.position.copy(root).add(new T.Vector3(0,3,Math.sqrt(range*range-9)))
      camera.lookAt(root)
      update(ground,bed,camera,1.25,false)
      const matches=[]
      for(const [tier,mesh] of ground.children.entries()){
        const m=new T.Matrix4()
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,m)
          if(Math.hypot(m.elements[12]-p.x,m.elements[14]-p.z)<.00001)
            matches.push([tier,mesh.geometry.attributes.habit.getX(i)])
        }
      }
      assert.deepEqual(matches,[[Number(range>25),Math.fround(p.form)]])
    }
  }
})

test('reduced stem edges widen symmetrically around their original centres',()=>{
  const {meshes:[,far]}=norway()({offset:105,reduced:true})
  const {position,normal}=far.geometry.attributes,index=far.geometry.index
  const match=far.material.vertexShader.match(/blade\.xz\+=(\.[0-9]+)\*n\.xz/)
  assert.ok(match)
  const amount=Number(match[1])
  const point=i=>new T.Vector2(position.getX(i),position.getZ(i))
  const edge=i=>point(i).addScaledVector(new T.Vector2(normal.getX(i),normal.getZ(i)),amount)
  // Nine diametral strips follow the 48 stone triangles.
  for(let i=48*3;i<(48+18)*3;i+=6){
    for(const [a,b] of [[0,1],[2,5]]){
      const left=index.getX(i+a),right=index.getX(i+b)
      const mid=point(left).lerp(point(right),.5)
      const x=edge(left),y=edge(right),width=x.distanceTo(y)
      assert.ok(width>.03&&width<.045)
      assert.ok(x.lerp(y,.5).distanceTo(mid)<.001)
    }
  }
})
