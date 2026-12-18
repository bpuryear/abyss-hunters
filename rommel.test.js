import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,mk42Mount,mk42bMount,navalModel,pennantPin,singleMount,steamMount} from './models/naval.js'

const ship={model:'rommel'}

test('D187 uses the forward mast, both Mk 42s and the single-arm launcher',()=>{
  assert.deepEqual(pennantPin(ship),[0,34.5,-5.6,2.25])
  assert.equal(steamMount(ship),undefined)
  assert.equal(singleMount({model:'adams'}),undefined)
  const guns=[mk42Mount(ship),mk42bMount(ship),singleMount(ship)]
  assert.deepEqual(guns.map(m=>m.base),[[0,5.96,-42.12],[0,8.1,33],[0,8.1,47]])
  const root=navalModel(ship)
  const p=root.children[0].geometry.attributes.position
  const sample=t=>{
    root.userData.animateDeck(t,8,0,true,0)
    return guns.flatMap(({range:[a,b,c]})=>[
      p.array.slice(3*a,3*b),p.array.slice(3*b,3*c)
    ])
  }
  const first=sample(3),second=sample(9)
  first.forEach((part,i)=>assert.notDeepEqual(part,second[i]))
  assert.deepEqual(sample(15),first)
})

test('D187 bridge shadow reframes for both guns and releases on exit',()=>{
  const root=navalModel(ship),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
  root.userData.naval=ship.model
  const [hull]=root.children
  for(const [view,width,base] of [['mk42',9,mk42Mount(ship).base],['bridge',18,[4.4,10.8,-31.8]],['mk42b',9,mk42bMount(ship).base]]){
    const point=new Vector3(...base)
    draw(root,point,view)
    assert.equal(sun.shadow.camera.right,width)
    assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(point))
    assert.ok(hull.castShadow&&hull.receiveShadow)
    sun.shadow.needsUpdate=false
    draw(root,point,view)
    assert.equal(sun.shadow.needsUpdate,false)
  }
  draw(root,new Vector3(),'quarter')
  assert.ok(!hull.castShadow&&!hull.receiveShadow&&!sun.castShadow)
})
