import test from 'node:test'
import assert from 'node:assert/strict'
import {recordStern,startStern,sternAt,writeSternPath} from './stern.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {decodeBattle,encodeBattle} from './single-check.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)

test('prehistory displaces the stern with the surface track while keeping the bow and wash water-relative',()=>{
  const v={x:120,y:40,heading:0,speed:6,course:90,groundSpeed:3}
  const prior=sternAt(v,40)
  near(prior.x,120-40*3*.514444)
  near(prior.y,40)
  assert.equal(prior.heading,0)
  assert.equal(prior.speed,6)
  recordStern(v)
  const path=Array.from({length:4},()=>({set(side,aft,power){
    this.side=side;this.aft=aft;this.power=power
  }}))
  writeSternPath(v,148,1,path)
  near(path[3].side,-40*3*.514444)
  near(path[3].aft,0)
  near(path[3].power,.5)
  Object.assign(v,{groundSpeed:0,course:180,heading:180})
  recordStern(v)
  assert.deepEqual(sternAt(v,40,0),prior)
  startStern(v)
  assert.deepEqual(sternAt(v,40),{x:120,y:40,heading:180,speed:6})
})

test('the first partial wake uses initial surface flow and survives journal replay',()=>{
  const s=startEncounter(1987,false,0,true,'ocean160','manual')
  const {members,flow}=s.battle.convoy
  const prior=members.map(v=>{
    const a=v.heading*Math.PI/180
    const p=sternAt(v,40)
    near(p.x,v.x-40*(Math.sin(a)*v.speed*.514444+flow.x))
    near(p.y,v.y-40*(Math.cos(a)*v.speed*.514444+flow.y))
    return p
  })
  step(s)
  members.forEach((v,i)=>assert.deepEqual(sternAt(v,40,0),prior[i]))
  for(let i=0;i<17;i++)step(s)
  const restored=decodeBattle(encodeBattle(s,[[0,'ocean160',0,'manual']])).state
  const others=restored.battle.convoy.members
  members.forEach((v,i)=>{
    for(let t=0;t<=40;t+=.5)assert.deepEqual(sternAt(v,t,.25),sternAt(others[i],t,.25))
  })
})
