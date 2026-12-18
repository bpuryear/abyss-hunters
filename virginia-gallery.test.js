import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Vector3} from 'three'
import {deckSun,navalModel,phalanxMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const unit={model:'virginia'},stations=hulls.virginia.batteries

test('Virginia uses the last two mounts for the beam views and releases close shadows',()=>{
  const ship=navalModel(unit),[hull]=ship.children,sun=new DirectionalLight()
  ship.userData.naval=unit.model
  const draw=deckSun({shadowMap:{}},sun)
  assert.equal(hull.material.defines.ABYSS_ENAMEL,1)
  assert.equal(ship.userData.mountStart,stations[0].range[0])
  for(const [side,view,i] of [[-1,'phalanxPort',4],[1,'phalanxStarboard',5]]){
    const mount=phalanxMount(unit,side)
    assert.equal(mount,stations[i])
    assert.deepEqual(mount.base.map(v=>+v.toFixed(2)),[side*7.65,14.72,7.5])
    const point=new Vector3(...mount.base)
    draw(ship,point,view)
    assert.ok(sun.target.position.equals(point)&&hull.castShadow&&hull.receiveShadow)
    assert.equal(sun.shadow.camera.right,9)
  }
  draw(ship,new Vector3(),'detail')
  assert.equal(sun.shadow.camera.right,34)
  draw(null,new Vector3(),false)
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})

for(const near of [true,false]){
  test('Virginia preserves open landings, pillars and ten raft cases per beam '+(near?'near':'reduced'),()=>{
    const ship=navalModel(unit),[hull]=ship.children
    ship.userData.detail(near)
    for(const side of [-1,1]){
      const beam=(height,aft)=>side*new Raycaster(new Vector3(side*11,6.52+height,aft),
        new Vector3(-side,0,0)).intersectObject(hull)[0]?.point.x
      for(const aft of [5.63,9.37]){
        for(const height of [5.56,6.7,7.72]){
          assert.ok(beam(height,aft)>9.43,'pillar')
        }
      }
      assert.ok(beam(6.7,7.5)<7,'gap between equipment cases')
      for(const [row,count] of [4,4,2].entries()){
        for(let i=0;i<4;i++){
          const x=beam(4.99-row*.94,1.10-2.40*i)
          assert.equal(x>9.9,i<count,'case '+i+' row '+row)
        }
      }
      const [x,y,z]=phalanxMount(unit,side).base
      const ring=new Raycaster(new Vector3(x+.18,y+1.05,z+.1),new Vector3(0,-1,0))
      const hits=ring.intersectObject(hull)
      for(const h of [0,1,1.01])assert.ok(hits.some(hit=>Math.abs(hit.point.y-y-h)<.001))
    }
  })
}

test('Virginia seats both staggered launchers inside the clipped forecastle',()=>{
  const [hull]=navalModel(unit).children
  for(const side of [-1,1]){
    for(const dx of [-2.08,2.08])for(const dz of [-1.08,1.08]){
      const at=new Vector3(.95*side+dx,9.47,-18-side*1.25+dz)
      const hits=new Raycaster(at,new Vector3(0,-1,0),0,.26).intersectObject(hull)
      for(const height of [9.22,9.36])assert.ok(hits.some(hit=>Math.abs(hit.point.y-height)<.001))
    }
  }
})

test('Virginia drops small housing details but keeps both moving barrel groups intact',()=>{
  const ship=navalModel(unit),g=ship.children[0].geometry
  ship.userData.detail(false)
  const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
  const p=g.attributes.position,rest=p.array.slice()
  ship.userData.animateDeck(3,8,0,true,0)
  for(const {range:[first,barrel,end]} of stations.slice(4)){
    let moving=false,dropped=false,elevated=false
    for(let i=first;i<barrel;i++){
      if(!visible.has(i))dropped=true
      else if(Math.abs(p.getX(i)-rest[i*3])>.05)moving=true
    }
    for(let i=barrel;i<end;i++){
      assert.ok(visible.has(i),'missing barrel vertex '+i)
      if(Math.abs(p.getY(i)-rest[i*3+1])>.05)elevated=true
    }
    assert.ok(dropped&&moving&&elevated)
  }
})
