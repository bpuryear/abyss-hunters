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

test('both D187 broadside markings and the smaller stern number survive the distant cut',()=>{
  const root=navalModel(ship),g=root.children[0].geometry
  const p=g.attributes.position
  root.userData.detail(false)
  const distant=new Set(g.index.array.subarray(0,g.drawRange.count))
  const marks=[
    ...[-1,1].map(s=>(x,y,z)=>s*x>5&&y>1.8&&y<4.1&&Math.abs(z+35)<3.3),
    (x,y,z)=>z>66.62&&y>2&&y<4&&Math.abs(x)<2.1
  ]
  for(const inside of marks){
    // Ignore mid-grey streaks crossing the marking, which disappear at distance.
    const ink=[],paint=[]
    for(let i=0;i<p.count;i++){
      if(!inside(p.getX(i),p.getY(i),p.getZ(i)))continue
      const light=g.attributes.color.getY(i)
      if(light<.1)ink.push(i)
      if(light>.6)paint.push(i)
    }
    assert.ok(paint.length>=80)
    assert.equal(ink.length,paint.length)
    for(const i of [...ink,...paint])assert.ok(distant.has(i),'missing vertex '+i)
  }
})
