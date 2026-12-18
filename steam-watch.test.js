import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,navalModel,steamMount,mk42Mount,mk42bMount} from './models/naval.js'

for(const model of ['adams','knox']){
  const unit={model},ddg=model==='adams'
  const views=[['mk42',mk42Mount(unit)],['steam',steamMount(unit)]]
  if(ddg)views.push(['mk42b',mk42bMount(unit)])
  test(model+' keeps the single hood and barrel on the correct end at both distances',()=>{
    const ship=navalModel(unit),g=ship.children[0].geometry,p=g.attributes.position
    assert.equal(steamMount(unit).base[2],ddg?43.42:59.28)
    assert.equal(mk42Mount(unit).base[2],-42.12)
    assert.equal(mk42bMount(unit)?.base[2],ddg?25:undefined)
    for(const near of [true,false]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const [key,{base:[,y,z],range:[house,arm,end]}] of views){
        if(key==='steam')continue
        const hood=new Set()
        for(let i=house;i<arm;i++){
          if(visible.has(i)&&p.getY(i)>y+3.9)hood.add(Math.sign(p.getX(i)))
        }
        assert.deepEqual([...hood],[Math.sign(z)])
        let tube=false
        for(let i=arm;i<end;i++)if(visible.has(i)&&Math.sign(z)*(p.getZ(i)-z)>6.4)tube=true
        assert.ok(tube)
      }
    }
  })

  test(model+' trains and elevates separately during the launcher return',()=>{
    const ship=navalModel(unit),p=ship.children[0].geometry.attributes.position
    const {range:[house,arm,end]}=steamMount(unit)
    function snapshot(t){
      ship.userData.animateDeck(t,8,0,true,0)
      return [p.array.slice(house*3,arm*3),p.array.slice(arm*3,end*3)]
    }
    const [fixed,start]=snapshot(ddg?6:8),[still,finish]=snapshot(ddg?7:10)
    assert.ok(fixed.every((v,i)=>v===still[i]))
    assert.ok(start.some((v,i)=>Math.abs(v-finish[i])>.1))
  })

  test(model+' transfers the shadow between selected stations and releases it on exit',()=>{
    const ship=navalModel(unit),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
    ship.userData.naval=model
    for(const [key,mount] of views){
      const point=new Vector3(...mount.base)
      sun.shadow.needsUpdate=false
      draw(ship,point,key)
      assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(point))
      assert.equal(sun.shadow.camera.right,9)
      sun.shadow.needsUpdate=false
      draw(ship,point,key)
      assert.equal(sun.shadow.needsUpdate,false)
    }
    draw(ship,new Vector3(),'detail')
    assert.ok(!sun.castShadow&&!ship.children[0].castShadow&&!ship.children[0].receiveShadow)
  })
}
