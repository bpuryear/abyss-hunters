import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {boforsStations,boforsMount,navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const [model,indices,selected] of [
  ['essex',[8,9,10,11,12,13,14,15],11],
  ['casablanca',[1,2,3,4],4],
  ['cimarron',[3,4,9,10],9],
  ['lst',[0,1],0]
]){
  test(model+' keeps every Bofors mouth open and drops fine spring ribs at distance',()=>{
    const ship=navalModel({model}),mesh=ship.children[0]
    const g=mesh.geometry,p=g.attributes.position
    const mounts=boforsStations(model)
    assert.deepEqual(mounts,indices.map(i=>hulls[model].batteries[i]))
    assert.equal(boforsMount({model}),hulls[model].batteries[selected])
    const lips=[]
    for(const near of [true,false]){
      ship.userData.detail(near)
      ship.userData.animateDeck(near?0:3,0,0,near,false)
      for(const {base,side,joint} of mounts){
        const pivot=new Vector3(...base).add(new Vector3(...joint))
        const forward=side?new Vector3(side,0,0):new Vector3(0,0,Math.sign(base[2]))
        const across=new Vector3(forward.z,0,-forward.x)
        const end=(u,d)=>pivot.clone().addScaledVector(forward,d).addScaledVector(across,u)
        const back=u=>new Raycaster(end(u,2.5),forward.clone().negate(),0,.45).intersectObject(mesh,false)[0]
        for(const center of model==='essex'?[-.762,.762]:[0]){
          assert.equal(back(center),undefined,'gap between tubes')
          for(const dx of [-.1215,.1215]){
            const u=center+dx
            const face=back(u+.071),bore=back(u)
            assert.ok(Math.abs(face?.distance-.125)<.009,'flared tip')
            assert.ok(bore?.distance>face.distance+.21,'recessed bore')
            if(near)lips.push(face.face.a)
            // Each peak sits outside a continuous core retained in both LODs.
            const top=new Raycaster(end(u,.377).add(new Vector3(0,.2,0)),new Vector3(0,-1,0),0,.17)
            const hit=top.intersectObject(mesh,false)[0]
            assert.ok(near?hit?.distance<.105:hit?.distance>.108,'sleeve detail')
          }
        }
      }
      if(near){
        const ys=lips.map(i=>p.getY(i))
        ship.userData.animateDeck(3,0,0,true,false)
        lips.forEach((i,k)=>assert.ok(p.getY(i)>ys[k]+.4,'elevating muzzle'))
      }
    }
  })
}

test('other AA fits stay out of the 40 mm viewer',()=>{
  for(const id of Object.keys(hulls)){
    if(!['essex','casablanca','cimarron','lst'].includes(id))
      assert.equal(boforsMount({model:id}),undefined)
  }
  assert.equal(boforsMount(null),undefined)
})
