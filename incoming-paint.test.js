import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Euler,Group,Scene,Vector3} from 'three'
import {chaseRounds} from './models/chase-rounds.js'
import {weaponEffects} from './weapon-effects.js'

const shot={type:'torpedo',visible:true,elapsed:3,depth:30,heading:0}

test('incoming paint preserves dome, markings, screw and outgoing round',()=>{
  const parent=new Group(),draw=chaseRounds(parent,()=>{})
  draw(shot)
  const [out]=parent.children
  const [shell,screw]=out.children.map(m=>m.geometry.attributes)
  const colors=shell.color.array.slice()
  draw({...shot,incoming:true})
  const inbound=parent.children[1]
  assert.equal(inbound.children.length,2)
  assert.equal(out.visible,false)
  const [painted,rotor]=inbound.children.map(m=>m.geometry.attributes)
  assert.deepEqual(rotor.color.array,screw.color.array)
  assert.deepEqual(painted.position.array,shell.position.array)
  let collar=0,upper=0
  for(let i=0;i<shell.color.count;i++){
    const old=new Color().fromBufferAttribute(shell.color,i)
    const now=new Color().fromBufferAttribute(painted.color,i)
    if(old.equals(now))continue
    assert.ok([0x415655,0x526667].includes(old.getHex()))
    const p=new Vector3().fromBufferAttribute(shell.position,i)
    assert.ok(Math.hypot(p.x,p.y)<.291)
    if(p.z< -1.14){
      assert.equal(now.getHex(),0xe0c889)
      collar++
    }else if(p.y>.23){
      assert.ok(now.g>old.g)
      upper++
    }
  }
  assert.ok(collar>0&&upper>0)
  draw(shot)
  assert.ok(out.visible&&!inbound.visible)
  assert.deepEqual(shell.color.array,colors)
})

test('incoming foam overlaps at the screw within the existing wake budget',()=>{
  const scene=new Scene(),draw=weaponEffects(scene)
  const [particles,flash]=scene.children
  const sample=(t,back=0)=>({x:0,y:t*22-back,depth:30})
  for(const height of [480,900]){
    const wake=incoming=>{
      draw({...shot,elapsed:3.6,...sample(3.6),sample,incoming},new Vector3(),30,height,new Euler())
      assert.ok(particles.visible&&!flash.visible)
      const {instanceCount:n,attributes:a}=particles.geometry
      assert.equal(n,height<540?96:160)
      return {centers:a.centerSize.array.slice(0,n*4),colors:a.rgba.array.slice(0,n*4)}
    }
    const original=wake(false),foam=wake(true)
    assert.ok(foam.colors.at(-5)>original.colors.at(-5))
    assert.ok(Math.abs(foam.centers.at(-6)-3.42)<.056)
    assert.ok(foam.centers.at(-14)-foam.centers.at(-6)<foam.centers.at(-5))
    draw(null)
    assert.deepEqual(wake(false),original)
    assert.deepEqual(wake(true),foam)
  }
})
