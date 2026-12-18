import * as T from 'three'
import {plumeOffsets} from '../breach.js'

// A single authored contact on the starboard quarter. Read the actual mesh
// once, before display transforms. The later damage roll can open any bay.
export function incomingContact(hull,beam){
  hull.updateMatrixWorld(true)
  const y=Math.min(2.9,beam*.29),z=plumeOffsets[0]
  const ray=new T.Raycaster(new T.Vector3(beam,y,z),new T.Vector3(-1,0,0),0,beam)
  return ray.intersectObject(hull)[0]?.point??new T.Vector3(.4*beam,y,z)
}
