import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sediment} from './sediment.js'

const bed={elevation:(x,y)=>-100-y*.03+x*.001}
const eye=new T.Vector3(0,0,80)
const stamp={x:0,y:0,heading:0,speed:8,time:40,depth:94}
test('contact patch stays at the shallow end as the camera and hull move',()=>{
  const scene=new T.Scene(),draw=sediment(scene,{},'')
  draw(stamp,[stamp],bed,eye,96,.25,false)
  const [mesh]=scene.children
  const {centre,trait}=mesh.geometry.attributes
  const first=centre.array.slice()
  const strength=trait.getX(0)
  assert.equal(mesh.geometry.instanceCount,18)
  for(let i=0;i<18;i++)assert.ok(centre.getZ(i)>30)
  draw(stamp,[stamp],bed,new T.Vector3(81,1,20),96,.25,false)
  assert.deepEqual(centre.array,first)
  draw({...stamp,x:10,y:30,heading:90,depth:90},[stamp],bed,eye,92,.25,false)
  for(let i=0;i<18;i++){
    assert.ok(Math.abs(centre.getX(i)-(first[i*4+2]+30))<1e-5)
    assert.ok(Math.abs(centre.getZ(i)-(10-first[i*4]))<1e-5)
    assert.ok(Math.abs(centre.getY(i)-(first[i*4+1]-4))<1e-5)
  }
  draw({...stamp,time:47},[stamp],bed,eye,96,.25,true)
  assert.equal(mesh.geometry.instanceCount,9)
  assert.ok(trait.getX(0)<strength*.15)
  draw({...stamp,time:48},[stamp],bed,eye,96,0,false)
  assert.equal(mesh.visible,false)
})

test('unused sediment has no geometry and repeated scraping reuses one bounded batch',()=>{
  const scene=new T.Scene(),draw=sediment(scene,{},'')
  draw(stamp,[],bed,eye,96,0,false)
  draw(stamp,[stamp],bed,new T.Vector3(0,0,500),96,0,false)
  assert.equal(scene.children.length,0)
  const history=Array.from({length:8},(_,i)=>({...stamp,time:40-i}))
  draw(stamp,history,bed,eye,96,0,false)
  const [mesh]=scene.children
  const {material,geometry}=mesh,attr=geometry.attributes.centre
  for(let i=0;i<1000;i++){
    draw(stamp,history,bed,eye,96,0,false)
    assert.ok(mesh.visible)
    assert.equal(geometry.instanceCount,144)
    draw(stamp,null,bed,eye,96,0,false)
    assert.ok(!mesh.visible)
  }
  assert.equal(scene.children.length,1)
  assert.equal(mesh.material,material)
  assert.equal(mesh.geometry,geometry)
  assert.equal(attr,geometry.attributes.centre)
})
