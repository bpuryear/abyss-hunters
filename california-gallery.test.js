import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Vector3} from 'three'
import {deckSun,navalModel,phalanxMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const unit={model:'california'},stations=hulls.california.batteries
const port=phalanxMount(unit,-1),starboard=phalanxMount(unit,1)

test('California Photo selects Phalanx stations five and six by beam',()=>{
  assert.equal(stations.length,6)
  assert.equal(port,stations[4])
  assert.equal(starboard,stations[5])
  for(const side of [0,2,-2,undefined])assert.equal(phalanxMount(unit,side),undefined)
  for(const model of ['longbeach','virginia'])assert.equal(phalanxMount({model},1),undefined)
  for(const [side,mount] of [[-1,port],[1,starboard]]){
    assert.equal(mount.side,side)
    assert.deepEqual(mount.base,[side*7.06,15.05,17.3])
    assert.deepEqual(mount.joint,[side*.3,2.43,0])
  }
})

for(const near of [true,false]){
  test('California keeps both Phalanx mounts seated through training '+(near?'near':'distant'),()=>{
    const ship=navalModel(unit),[hull]=ship.children
    assert.equal(hull.material.defines.ABYSS_ENAMEL,1)
    assert.equal(hull.material.defines.ABYSS_STEEL,1)
    assert.equal(ship.userData.mountStart,stations[0].range[0])
    ship.userData.detail(near)
    const g=hull.geometry,p=g.attributes.position,rest=p.array.slice()
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    ship.userData.animateDeck(3,8,0,true,0)
    for(const {base:[x,y,z],range:[table,barrel,end]} of [port,starboard]){
      // The rotating table seats one centimetre into the fixed ring.
      const ray=new Raycaster(new Vector3(x+.1,y+1.06,z+.12),new Vector3(0,-1,0),0,1.1)
      const hits=ray.intersectObject(hull)
      const contact=(height,moving)=>hits.some(({face,point})=>
        (face.a>=table)===moving&&Math.abs(point.y-y-height)<.001)
      assert.ok(contact(0,false)&&contact(1.01,false)&&contact(1,true),'base, ring and table')
      let trained=false,elevated=false
      for(let i=table;i<end;i++){
        if(!visible.has(i))continue
        if(i<barrel)trained||=Math.abs(p.getX(i)-rest[3*i])>.05
        else elevated||=Math.abs(p.getY(i)-rest[3*i+1])>.05
      }
      assert.ok(trained&&elevated,'visible table trains and barrel elevates')
    }
    ship.userData.animateDeck(12,8,0,true,0)
    assert.deepEqual(p.array,rest)
  })
}

test('California refocuses close shadows across beams and restores cruiser lighting on Deck detail',()=>{
  const ship=navalModel(unit),[hull]=ship.children,sun=new DirectionalLight()
  ship.userData.naval=unit.model
  const draw=deckSun({shadowMap:{}},sun),{shadow}=sun
  for(const [view,mount] of [['phalanxPort',port],['phalanxStarboard',starboard]]){
    const point=new Vector3(...mount.base)
    draw(ship,point,view)
    assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
    assert.ok(shadow.needsUpdate&&sun.target.position.equals(point))
    assert.equal(shadow.camera.right,9)
    shadow.needsUpdate=false
    draw(ship,point,view)
    assert.equal(shadow.needsUpdate,false)
  }
  ship.userData.animateDeck(3,8,0,true,0)
  draw(ship,new Vector3(...starboard.base),'phalanxStarboard')
  assert.ok(shadow.needsUpdate)
  draw(ship,new Vector3(),'detail')
  assert.equal(shadow.camera.right,34)
  assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
  draw(null,new Vector3(),false)
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})

test('California keeps the forward quad racks, screens and both plate knees at reduced detail',()=>{
  const ship=navalModel(unit),[hull]=ship.children
  ship.userData.detail(false)
  for(const {base:[,y,z],side} of [port,starboard]){
    // Look inboard from each beam. Check the first visible surface so
    // a missing face cannot be masked by a hit on the deckhouse behind.
    function beam(height,aft,min,max){
      const ray=new Raycaster(new Vector3(10*side,height,aft),new Vector3(-side,0,0))
      const x=side*ray.intersectObject(hull)[0]?.point.x
      assert.ok(x>=min&&x<=max,'beam '+side+' height '+height+' aft '+aft+' hit '+x)
    }
    for(const aft of [10.17,11.13]){
      for(const lift of [0,.96])beam(y-6+2.30+lift,aft,8.4,8.5)
    }
    beam(y-6+1.6,13.47,8.78,8.92)
    beam(y+.51,z+.3,9.15,9.23)
    for(const aft of [z-1.72,z+1.72])beam(y-3,aft,6.75,7.27)
  }
})
