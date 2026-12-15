import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {fixedFormation,fitsFormation,formationPitch} from './formation.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'

const width=1280,height=510,left=350,right=290,free=width-left-right
function crossing(){
  const s=startEncounter(371,true,0,true,'crossing')
  for(let i=0;i<186;i++)step(s)
  return s
}
const member=(s,id)=>s.battle.convoy.members.find(v=>v.id===id)

// Measure the sea-level anchor, independent of wave-driven hull attitude.
function pixel(frame,ship,own){
  const heading=own.heading*Math.PI/180
  const world=v=>new Vector3(v.x-own.x,own.depth+2.3,own.y-v.y)
    .applyAxisAngle(new Vector3(0,1,0),heading)
  const pivot=world(frame)
  const camera=new PerspectiveCamera(46,width/height,.25,12000)
  camera.setViewOffset(width,height,(right-left)/2,0,width,height)
  camera.position.setFromSphericalCoords(frame.radius,Math.PI/2-formationPitch,Math.PI/2+heading).add(pivot)
  camera.lookAt(pivot)
  camera.updateMatrixWorld()
  const p=world(ship).project(camera)
  return {x:(1+p.x)*width/2,y:(1-p.y)*height/2}
}

test('a fixed civilian close view separates one knot from stopped over 30 seconds',()=>{
  const s=crossing()
  for(const id of ['G2','G3']){
    const ship=member(s,id)
    const frame=fixedFormation([ship],free,height)
    const p=pixel(frame,ship,s)
    const end=structuredClone(s)
    for(let i=0;i<30;i++){
      step(end)
      assert.ok(fitsFormation(frame,[member(end,id)],free,height))
    }
    const v=member(end,id)
    const metres=Math.hypot(v.x-frame.x,v.y-frame.y)
    const q=pixel(frame,v,end)
    const pixels=Math.hypot(q.x-p.x,q.y-p.y)
    const shifted=pixel(frame,v,{x:end.x+3200,y:end.y-400,heading:end.heading+123,depth:end.depth+40})
    assert.ok(Math.hypot(q.x-shifted.x,q.y-shifted.y)<1e-7)
    if(id==='G2'){
      assert.ok(Math.abs(metres-15.43)<.01)
      assert.ok(pixels>17&&pixels<19)
    }else{
      assert.equal(metres,0)
      assert.ok(pixels<1e-7)
    }
  }
})

test('a fixed view releases a departing liner or a view squeezed by panels',()=>{
  const s=crossing()
  const frame=fixedFormation([member(s,'G1')],free,height)
  const fits=w=>fitsFormation(frame,[member(s,'G1')],w,height)
  assert.ok(fits(free))
  assert.equal(fits(200),false)
  for(let i=0;i<10;i++)step(s)
  assert.ok(fits(free))
  for(let i=0;i<10;i++)step(s)
  assert.equal(fits(free),false)
})
