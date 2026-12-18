import {navalKite} from './models/naval-kite.js'
import {kiteWash} from './models/kite-wash.js'

export function kiteScene(scene){
  const actor=navalKite(),wash=kiteWash()
  scene.add(actor,wash)
  return {
    draw(path,locate,camera,heading,high,wave){
      actor.visible=wash.visible=false
      if(!path)return
      locate(actor.position,path)
      const distance=camera.position.distanceTo(actor.position)
      if(distance>1900)return
      actor.visible=true
      actor.rotation.set(path.pitch,heading-path.heading,path.bank,'YXZ')
      const near=high&&distance<160
      actor.userData.sample(path.time,1,near)
      if(!path.wash||distance>550)return
      wash.visible=true
      locate(wash.position,{x:420,y:550})
      wash.userData.sample(path.time,path.wash,near,(x,z)=>wave(x+wash.position.x,z+wash.position.z))
    },
    dispose(){
      const resources=new Set()
      for(const root of [actor,wash]){
        scene.remove(root)
        root.traverse(o=>{
          if(o.geometry)resources.add(o.geometry)
          if(o.material)resources.add(o.material)
        })
      }
      for(const item of resources)item.dispose()
    }
  }
}
