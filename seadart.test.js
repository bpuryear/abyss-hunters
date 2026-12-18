import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,navalModel,seadartMount} from './models/naval.js'

const model='bristol'
test('Sea Dart Photo targets the Bristol stern and leaves other installations alone',()=>{
  for(const model of ['type42','type21','leander','kidd',undefined])assert.equal(seadartMount({model}),undefined)
  const mount=seadartMount({model})
  assert.equal(mount.base[2],46)
  assert.equal(mount.joint[1],3.18)
})

test('Bristol keeps both overhead beams, load and paired cabinets at both distances',()=>{
  const ship=navalModel({model}),g=ship.children[0].geometry
  const {base:[,y,z],range:[start,arms,end]}=seadartMount({model})
  const p=g.attributes.position
  for(const near of [true,false]){
    ship.userData.detail(near)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const s of [-1,1]){
      const match=(from,to,check)=>{
        for(let i=from;i<to;i++){
          if(visible.has(i)&&s*p.getX(i)>1.1&&check(p.getY(i)-y,p.getZ(i)-z))return true
        }
        return false
      }
      assert.ok(match(start,arms,h=>h>1.2&&h<1.5),'flash door')
      assert.ok(match(arms,end,(h,d)=>h>4&&Math.abs(d)<.75),'arch above the round')
      assert.ok(match(arms,end,(h,d)=>h<3.3&&d>2.75),'forward end')
      assert.ok(match(arms,end,(h,d)=>h<3.3&&d< -1.05),'booster')
    }
  }
})

test('Bristol shadow follows the moving launcher, rests on pause and releases on exit',()=>{
  const ship=navalModel({model}),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
  ship.userData.naval=model
  const target=new Vector3(...seadartMount({model}).base)
  const [hull,flag]=ship.children
  draw(ship,target,'seadart')
  assert.ok(hull.castShadow&&hull.receiveShadow&&sun.castShadow)
  assert.ok(!flag.castShadow&&!flag.receiveShadow)
  assert.equal(sun.shadow.camera.right,9)
  for(const t of [3,9]){
    ship.userData.animateDeck(t,8,0,true,0)
    draw(ship,target,'seadart')
    assert.ok(sun.shadow.needsUpdate)
    sun.shadow.needsUpdate=false
    ship.userData.animateDeck(t,8,0,true,0)
    draw(ship,target,'seadart')
    assert.ok(!sun.shadow.needsUpdate)
  }
  draw(ship,target,'detail')
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})
