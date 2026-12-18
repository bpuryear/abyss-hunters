import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,mk10Mount,mk10bMount,navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const stations={leahy:[-51,57],belknap:[-42.5],longbeach:[-69,-42]}

test('Mk 10 views select only the installed stations',()=>{
  for(const model of [...Object.keys(hulls),undefined]){
    const expected=stations[model]??[]
    for(const [i,select] of [mk10Mount,mk10bMount].entries()){
      const mount=select({model})
      if(i>=expected.length)assert.equal(mount,undefined,model)
      else{
        assert.equal(mount,hulls[model].batteries[i])
        assert.equal(mount.base[2],expected[i])
      }
    }
  }
})

for(const model of Object.keys(stations)){
  test(model+' keeps two empty Mk 10 rails per station at both distances',()=>{
    const ship=navalModel({model}),g=ship.children[0].geometry,p=g.attributes.position
    for(const near of [true,false]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const {base:[,y,z],range:[,arm,end]} of hulls[model].batteries.slice(0,stations[model].length)){
        for(const side of [-1,1]){
          const rail=[]
          for(let i=arm;i<end;i++){
            if(!visible.has(i)||side*p.getX(i)<=2)continue
            // The aft Leahy launcher faces the opposite way.
            rail.push(-Math.sign(z)*(p.getZ(i)-z))
            assert.ok(p.getY(i)>y+2.45,'clear space under the rail')
          }
          assert.ok(Math.min(...rail)<-2&&Math.max(...rail)>3.85,'both ends visible')
          assert.ok(Math.min(...rail)>-2.1&&Math.max(...rail)<4,'no projecting round')
        }
      }
    }
  })

  test(model+' redraws the close shadow on station change and motion, then rests',()=>{
    const ship=navalModel({model}),sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
    ship.userData.naval=model
    const [hull,flag]=ship.children
    for(const [i,z] of stations[model].entries()){
      const point=new Vector3(...hulls[model].batteries[i].base)
      const view=i?'mk10b':'mk10'
      draw(ship,point,view)
      assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(point),String(z))
      assert.equal(sun.shadow.camera.right,9)
      assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
      assert.ok(!flag.castShadow&&!flag.receiveShadow)
      for(const moving of [true,false]){
        sun.shadow.needsUpdate=false
        ship.userData.animateDeck(i?9:3,8,0,true,0)
        draw(ship,point,view)
        assert.equal(sun.shadow.needsUpdate,moving)
      }
    }
    draw(ship,new Vector3(),model==='belknap'?'mk10b':'detail')
    assert.equal(sun.castShadow,model==='longbeach')
    if(sun.castShadow)assert.equal(sun.shadow.camera.right,34)
    draw(null,new Vector3(),false)
    assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
  })
}
