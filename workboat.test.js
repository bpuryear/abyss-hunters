import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Euler,Matrix4} from 'three'
import {convoyHull,seaOrbit} from './formation.js'
import {crossingModel} from './models/crossing.js'
import {floatPose} from './float.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {roughWater,extraSea} from './rough-water.js'

test('solo convoy framing preserves liner and unscaled distances throughout wheel travel',()=>{
  const liner=convoyHull('liner'),tug=convoyHull('tug')
  assert.deepEqual(liner,{length:148,beam:22})
  assert.deepEqual(tug,{length:42,beam:11})
  let last=0
  for(let r=64;r<=224;r++){
    assert.equal(seaOrbit(r,liner),1.49*r)
    assert.equal(seaOrbit(r),1.49*r)
    const distance=seaOrbit(r,tug)
    assert.ok(distance>last&&distance>tug.length/2+12)
    assert.ok(distance<seaOrbit(r,liner))
    assert.ok(tug.length/distance<liner.length/seaOrbit(r,liner))
    last=distance
  }
})

// A static rest pose can miss the mast leaving the picture at the top of
// a swell. Project every vertex of the baked model in ship-relative axes.
test('the focused tug fits the presets and closest wheel stop through 90 seconds of swell',()=>{
  const p=crossingModel('G3').children[0].geometry.attributes.position.array
  const camera=new PerspectiveCamera(46,16/9,.25,90000)
  const s=startEncounter(1987,false,0,true,'ocean199-2')
  const poses=[[2.18,.105,105],[2.18,.205,105],[Math.PI/2,.04,122],[2.82,-.11,95],[1.57,1.28,145]]
  const matrix=new Matrix4(),boat=new Matrix4()
  let margin=1
  for(let t=0;t<=90;t++){
    if(t)step(s)
    const group=s.battle.convoy,c=group.members.find(c=>c.kind==='tug')
    const hull=convoyHull(c.kind)
    const storm=s.storm+extraSea*roughWater(group,t,c.y)
    const pose=floatPose(c.x,-c.y,-c.heading*Math.PI/180,hull.length,hull.beam,t,storm)
    boat.makeRotationFromEuler(new Euler(pose.pitch,0,pose.roll,'YXZ')).setPosition(0,pose.heave,0)
    for(const [a,e,r] of poses)for(const radius of [64,r]){
      camera.position.setFromSphericalCoords(seaOrbit(radius,hull),Math.PI/2-e,a+.025*Math.sin(t*.24))
      camera.position.y+=3+.46*Math.cos(t*.36)
      camera.lookAt(0,3,-6)
      camera.updateMatrixWorld()
      const m=matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(boat).elements
      for(let k=0;k<p.length;k+=3){
        const x=p[k],y=p[k+1],z=p[k+2]
        const w=m[3]*x+m[7]*y+m[11]*z+m[15]
        const u=m[0]*x+m[4]*y+m[8]*z+m[12]
        const v=m[1]*x+m[5]*y+m[9]*z+m[13]
        margin=Math.min(margin,.5-.5*Math.max(Math.abs(u),Math.abs(v))/w)
      }
    }
  }
  assert.ok(margin>.025,'minimum frame margin '+margin)
})

test('only the detailed workboat gets the tinted glass and new deck occlusion',()=>{
  for(const id of ['G1','G2','G3']){
    const [{material,geometry}]=crossingModel(id).children
    const shader={uniforms:{},vertexShader:'',fragmentShader:''}
    material.onBeforeCompile(shader)
    const {deckHeight,deckUV,tintedPanes}=shader.uniforms
    assert.equal(tintedPanes.value,id==='G3')
    const {data,width,height}=deckHeight.value.image
    if(id==='G3'){
      const top=(x,z)=>data[Math.floor((.5+z*deckUV.value.y)*height)*width+
        Math.floor((.5+x*deckUV.value.x)*width)]/6
      assert.ok(top(0,-5.4)>10,'bridge')
      assert.ok(top(0,5.15)>5,'winch')
      assert.equal(top(0,11),0,'open deck')
    }else assert.ok(data.every(y=>y===0))
    material.dispose()
    geometry.dispose()
  }
})
