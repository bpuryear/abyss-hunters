import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,navalModel,singleMount,singlebMount} from './models/naval.js'

for(const [model,zs] of [['rommel',[47]],['brooke',[22.8]],['california',[-54.1,68]]]){
  const unit={model}
  const stations=[singleMount(unit),singlebMount(unit)].filter(Boolean)
  test(model+' retains both cheeks and the raised single guide on the distant mesh',()=>{
    assert.deepEqual(stations.map(m=>m.base[2]),zs)
    const ship=navalModel(unit),g=ship.children[0].geometry,p=g.attributes.position
    for(const near of [true,false]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const {base:[,y,z],range:[table,arm,end]} of stations){
        const cheeks=new Set()
        for(let i=table;i<arm;i++){
          if(visible.has(i)&&p.getY(i)>y+3.9)cheeks.add(Math.sign(p.getX(i)))
        }
        assert.ok(cheeks.has(-1)&&cheeks.has(1),'paired supports')
        let tip=false,heel=false
        for(let i=arm;i<end;i++){
          if(!visible.has(i))continue
          const height=p.getY(i)-y
          const forward=Math.sign(z)*(p.getZ(i)-z)
          tip||=height>5&&forward>0
          heel||=height<2.4&&forward< -2
          assert.ok(Math.abs(p.getX(i))<.55,'single centerline guide')
        }
        assert.ok(tip&&heel,'guide faces the correct end of the ship')
      }
    }
  })

  test(model+' changes close shadow with the single arm and releases it on exit',()=>{
    const ship=navalModel(unit),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
    ship.userData.naval=model
    const [hull]=ship.children
    for(const [i,m] of stations.entries()){
      const view=i?'singleb':'single',point=new Vector3(...m.base)
      draw(ship,point,view)
      assert.equal(sun.shadow.camera.right,9)
      assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(point))
      assert.ok(hull.castShadow&&hull.receiveShadow)
      for(const moving of [true,false]){
        sun.shadow.needsUpdate=false
        ship.userData.animateDeck(i?9:3,8,0,true,0)
        draw(ship,point,view)
        assert.equal(sun.shadow.needsUpdate,moving)
      }
    }
    draw(ship,new Vector3(),'detail')
    assert.equal(sun.castShadow,model==='california')
    if(sun.castShadow)assert.equal(sun.shadow.camera.right,34)
    draw(null,new Vector3(),false)
    assert.ok(!hull.castShadow&&!hull.receiveShadow&&!sun.castShadow)
  })
}
