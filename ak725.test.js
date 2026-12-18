import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {navalModel,twinStations} from './models/naval.js'

for(const model of ['grisha','kresta1','kresta2']){
  test(model+' retains the AK-725 domes and open twins through a detail change',()=>{
    const root=navalModel({model}),mesh=root.children[0]
    const p=mesh.geometry.attributes.position
    const mounts=twinStations(model)
    assert.deepEqual(mounts.map(m=>m.side??0).sort(),model==='grisha'?[0]:[-1,1])
    for(const near of [true,false]){
      root.userData.detail(near)
      // Start at rest, then switch directly from the moving pose to distant.
      root.userData.animateDeck(near?0:4,0,0,near,false)
      const roofs=[],rims=[]
      for(const {base:[x,y,z],side} of mounts){
        const label=[model,x,near?'near':'distant'].join(' ')
        const local=(u,h,v)=>new Vector3(x+(side?side*v:u),y+h,z+(side?u:v))
        const down=new Vector3(0,-1,0)
        const top=u=>new Raycaster(local(u,3,0),down,0,1.5).intersectObject(mesh)[0]
        const crown=top(0),shoulder=top(1.1)
        assert.ok(crown?.distance<.6&&shoulder?.distance>crown.distance+.15,label+' dome')
        roofs.push(shoulder.face.a)

        // Look back along each tube. The bore must end behind the lip.
        const back=side?new Vector3(-side,0,0):new Vector3(0,0,-1)
        const bearing=new Raycaster(local(0,.28,2),back,0,1).intersectObject(mesh)[0]
        assert.ok(Math.abs(bearing?.distance-.77)<.02,label+' bearing ring')
        const hit=u=>new Raycaster(local(u,1.47,4.7),back,0,.6).intersectObject(mesh)[0]
        assert.ok(!hit(0),label+' barrel gap')
        for(const u of [-.265,.265]){
          const lip=hit(u+.07),bore=hit(u)
          assert.ok(lip?.distance<.2&&bore?.distance>lip.distance+.15,label+' bore '+u)
          rims.push(lip.face.a)
        }
      }
      if(near){
        const rest=p.clone()
        root.userData.animateDeck(4,0,0,true,false)
        for(const i of roofs)assert.ok(Math.hypot(p.getX(i)-rest.getX(i),p.getZ(i)-rest.getZ(i))>.1,'house trains')
        for(const i of rims)assert.ok(p.getY(i)>rest.getY(i)+.1,'both barrels elevate')
      }
    }
  })
}
