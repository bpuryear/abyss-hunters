import test from 'node:test'
import assert from 'node:assert/strict'
import {mediterraneanStudies,navalRegister} from './naval-register.js'
import {navalModel} from './models/naval.js'
import {funnels,plumeTriangles} from './models/funnels.js'
import {weatherHull} from './weathering.js'

test('Only the three Mediterranean studies carry funnel effects',()=>{
  assert.deepEqual(navalRegister.filter(v=>plumeTriangles(v.model)),mediterraneanStudies)
})
for(const unit of mediterraneanStudies){
  test(unit.name+' smoke follows the funnel rims, clock, detail and disposal',()=>{
    const model=weatherHull(navalModel(unit))
    const smoke=model.getObjectByName('Funnel smoke')
    const rims=funnels[unit.model]
    assert.equal(smoke.parent,model.children[0])
    assert.equal(smoke.geometry.index.count,3*plumeTriangles(unit.model))
    const p=smoke.geometry.attributes.position
    const hull=smoke.parent.geometry.attributes.position
    const step=p.count/rims.length
    for(const [j,[height,forward,width]] of rims.entries()){
      let hits=0
      for(let i=0;i<hull.count;i++){
        if(Math.abs(hull.getY(i)-height)<.01&&Math.abs(hull.getZ(i)+forward)<.1&&
           Math.abs(Math.abs(hull.getX(i))-width)<.2)hits++
      }
      assert.ok(hits>=2,'No matching rim on '+unit.name)
      for(let i=j*step;i<(j+1)*step;i++){
        assert.equal(p.getX(i),0)
        assert.ok(Math.abs(p.getY(i)-height)<.001)
        assert.equal(p.getZ(i),-forward)
      }
    }
    const {animate,detail}=model.userData
    const time=smoke.material.uniforms.time
    animate(2.75)
    assert.equal(time.value,2.75)
    detail(false)
    animate(7)
    assert.equal(smoke.visible,false)
    assert.equal(time.value,2.75)
    detail(true)
    animate(7)
    assert.equal(smoke.visible,true)
    assert.equal(time.value,1)
    animate(14.75)
    assert.equal(time.value,2.75)
    let released=0
    for(const resource of [smoke.geometry,smoke.material])resource.addEventListener('dispose',()=>released++)
    for(const o of model.children){o.material.dispose();o.geometry.dispose()}
    assert.equal(released,2)
  })
}
