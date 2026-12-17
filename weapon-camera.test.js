import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3,MathUtils} from 'three'
import {chaseWeapon} from './weapon-camera.js'
import {weaponTrack} from './weapon-track.js'

for(const [type,kind] of [['vls','ship'],['torpedo','ship'],['torpedo','sub']]){
  test(type+' chase holds the round and then the '+kind+' in frame at short and long range',()=>{
    const end=type==='vls'?24:36
    const length=kind==='sub'?106:162
    const camera=new PerspectiveCamera(46,1.45,.25,6000)
    const insert=new Group(),aim=new Vector3()
    function inFrame(point){
      const {x,y,z}=point.project(camera)
      assert.ok(Math.abs(x)<1&&Math.abs(y)<1&&Math.abs(z)<1)
    }
    for(const x of [100,3000,50000]){
      const contact={x,y:0,id:'target',depth:kind==='sub'?44:0,heading:290,kind}
      const weapon={type,start:0,end,targetId:contact.id,from:{x:0,y:0,depth:38}}
      const s={battle:{weapon,seen164:{target:true}},contacts:[contact]}
      for(let frame=0;frame<10*(end+6);frame++){
        s.time=Math.floor(frame/10)
        weapon.hit=s.time>=end
        const track=weaponTrack(s,frame%10/10)
        insert.position.set(track.x,-track.depth,-track.y)
        insert.rotation.set(MathUtils.degToRad(track.pitch),-MathUtils.degToRad(track.heading),0,'YXZ')
        chaseWeapon(camera.position,aim,insert,track,contact,length,camera.aspect)
        camera.lookAt(aim)
        camera.updateMatrixWorld()
        if(!weapon.hit){
          for(const z of [-3.65,3.42])inFrame(new Vector3(0,0,z).applyEuler(insert.rotation).add(insert.position))
        }else{
          assert.equal(camera.position.y>0,kind==='ship')
          for(const z of [-length/2,length/2])inFrame(new Vector3(0,0,z)
            .applyAxisAngle(camera.up,-MathUtils.degToRad(contact.heading)).add(new Vector3(x,-contact.depth,0)))
        }
      }
    }
  })
}
