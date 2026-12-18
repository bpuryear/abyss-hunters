import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {bowFoam} from './bow-foam.js'
import {navalModel} from './models/naval.js'

test('only the Adams hull and its German derivative use the fitted bow and paint',()=>{
  const scene=new Scene(),foam=bowFoam(scene,{})
  let sheet
  // Switch between near-equal hull lengths and then to a civilian crossing.
  for(const [model,fitted] of [['rommel',true],['knox',false],['adams',true],[null,false]]){
    const ship=model?navalModel({model}):new Group()
    if(model){
      const {defines}=ship.children[0].material
      assert.equal(!!defines.ABYSS_ADAMS,fitted)
      assert.equal(defines.ABYSS_ENAMEL,1)
      assert.equal(defines.ABYSS_STEEL,undefined)
    }
    foam.begin()
    foam.show(ship,133.2,14.3,10)
    sheet??=scene.children[0]
    assert.equal(scene.children.length,1)
    assert.equal(scene.children[0],sheet)
    assert.ok(sheet.visible)
    assert.equal(sheet.material.uniforms.adamsHull.value,fitted)
  }
})
