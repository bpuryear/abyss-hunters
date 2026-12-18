import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,navalModel,seacatMount} from './models/naval.js'

test('Sea Cat selection excludes Sea Dart and Sea Sparrow',()=>{
  for(const model of ['bristol','kidd','forrestal',undefined])assert.equal(seacatMount({model}),undefined)
})

for(const model of ['type21','leander']){
  test(model+' retains the aft aerial and its own Sea Cat load at both distances',()=>{
    const ship=navalModel({model}),g=ship.children[0].geometry
    const {base:[,y,z],joint:[,h],range:[,start,end]}=seacatMount({model})
    assert.ok(z>25&&h===1.54)
    const p=g.attributes.position
    for(const near of [false,true]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      const tips=new Set()
      for(let i=start;i<end;i++){
        if(!visible.has(i))continue
        const x=p.getX(i),a=p.getY(i)-y-h,d=p.getZ(i)-z
        if(Math.abs(x)<.18&&d>1.25)tips.add('aerial')
        if(Math.abs(x)>.69&&d>.93)tips.add((x>0?'R':'L')+(a>0?'U':'D'))
      }
      assert.deepEqual(tips,new Set(model==='type21'?['aerial','LU','RU']:['aerial','LU','RU','LD','RD']))
    }
  })

  test(model+' casts only in Sea Cat close-up and refreshes after travel',()=>{
    const ship=navalModel({model}),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
    ship.userData.naval=model
    const target=new Vector3(...seacatMount({model}).base)
    draw(ship,target,'seacat')
    assert.ok(sun.castShadow&&ship.children[0].castShadow&&ship.children[0].receiveShadow)
    assert.equal(sun.shadow.camera.right,9)
    sun.shadow.needsUpdate=false
    draw(ship,target,'seacat')
    assert.equal(sun.shadow.needsUpdate,false)
    ship.userData.animateDeck(3,8,0,true,0)
    draw(ship,target,'seacat')
    assert.ok(sun.shadow.needsUpdate)
    draw(ship,target,'detail')
    assert.ok(!sun.castShadow&&!ship.children[0].castShadow&&!ship.children[0].receiveShadow)
  })
}
