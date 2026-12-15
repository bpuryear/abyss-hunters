import {civilianSpeed,civilianReport} from './civilian-report.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {formationPitch,seaRuler} from './formation.js'

test('bar endpoints project a measured horizontal sea-level distance at the drawn row',()=>{
  for(const [width,height,left,right] of [[1024,394,340,290],[1280,510,350,290],[1920,845,800,0]]){
    for(const radius of [450,2250,4100,9800])for(const heading of [0,1.75,3.4,6]){
      const camera=new PerspectiveCamera(46,width/height,.25,30000)
      camera.setViewOffset(width,height,Math.round((right-left)/2),0,width,height)
      const origin=new Vector3(950,40,-620)
      camera.position.setFromSphericalCoords(radius,Math.PI/2-formationPitch,Math.PI/2+heading).add(origin)
      camera.lookAt(origin)
      camera.updateMatrixWorld()
      for(const row of [34,height/2,height-40]){
        const {metres,x,pixels}=seaRuler(camera,origin.y,width,height,left,right,row)
        assert.ok(x-pixels/2>left&&x+pixels/2<width-right)
        const ray=new Vector3((x-pixels/2)*2/width-1,1-row*2/height,.5).unproject(camera).sub(camera.position)
        const start=camera.position.clone().addScaledVector(ray,(origin.y-camera.position.y)/ray.y)
        const end=start.add(new Vector3(0,0,-metres).applyAxisAngle(new Vector3(0,1,0),heading)).project(camera)
        assert.ok(Math.abs((end.x+1)*width/2-(x+pixels/2))<.001)
        assert.ok(Math.abs((1-end.y)*height/2-row)<.001)
      }
    }
  }
})
test('an obstructed view or a horizontal ray cannot carry a ruler',()=>{
  const c=new PerspectiveCamera()
  c.position.y=10
  c.updateMatrixWorld()
  assert.equal(seaRuler(c,0,1280,500,0,0,250),null)
  assert.equal(seaRuler(c,0,1280,500,950,300),null)
})
test('a positive speed never reads as stopped',()=>{
  assert.equal(civilianSpeed(0,'Stopped'),'Stopped')
  assert.equal(civilianSpeed(.01),'<0.1 kn')
  assert.equal(civilianSpeed(1),'1.0 kn')
  assert.equal(civilianSpeed(9),'9.0 kn')
})

test('Puffin in Open ocean 2 is still moving at 03:03',()=>{
  const s=startEncounter(2,false,0,true,'ocean112')
  for(let t=0;t<183;t++)step(s)
  const tug=s.battle.convoy.members.find(v=>v.id==='G3')
  assert.ok(tug.speed>0&&tug.speed<.05)
  assert.equal(civilianReport(s,'G3').speed,'<0.1 kn')
  assert.equal(civilianSpeed(tug.speed,'Stopped'),civilianReport(s,'G3').speed)
  assert.equal(civilianSpeed(0),'0.0 kn')
})
