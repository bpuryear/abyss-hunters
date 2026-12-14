import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordStern,sternAt,withStern,writeSternPath} from './stern.js'
import {newConvoy,moveConvoy} from './convoy.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {encodeBattle,decodeBattle} from './single-check.js'

const pose=({x,y,speed,heading})=>({x,y,speed,heading})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)

test('straight departure, first movement and north crossing use the public heading',()=>{
  const v={x:0,y:0,speed:10,heading:359}
  recordStern(v)
  const start=sternAt(v,40,0)
  near(Math.hypot(start.x,start.y),40*10*.514444)
  assert.ok(start.x>0&&start.y<0)
  Object.assign(v,{y:5,speed:8,heading:1})
  recordStern(v)
  assert.deepEqual(sternAt(v,0,.5),{x:0,y:2.5,speed:9,heading:0})
  assert.deepEqual(sternAt(v,40,0),start)
  assert.deepEqual(sternAt(v,0),pose(v))
})

test('a wrapped history spans 40 seconds even at the start of a frame',()=>{
  const g=newConvoy(1987),v=g.members[1],history=[pose(v)]
  for(let t=1;t<=1320;t++){
    moveConvoy(g,t)
    history.push(pose(v))
    if(t<41)continue
    assert.deepEqual(sternAt(v,40,0),history[t-41])
    assert.deepEqual(sternAt(v,40,1),history[t-40])
    const view=withStern(v,{...v,x:0})
    const past=sternAt(view,39.5,.25)
    for(const k of ['x','y','speed'])near(past[k],history[t-41][k]*.25+history[t-40][k]*.75)
  }
})

test('reloading during a slowdown restores the full wake without storing it in a save',()=>{
  const s=startEncounter(1987,false,0,true,'ocean')
  for(let t=0;t<170;t++)step(s)
  const inputs=[[0,'ocean',0]],raw=encodeBattle(s,inputs)
  assert.deepEqual(JSON.parse(raw)[3],inputs)
  const restored=decodeBattle(raw).state
  const v=s.battle.convoy.members[1],other=restored.battle.convoy.members[1]
  assert.ok(sternAt(v,40).speed>sternAt(v,0).speed)
  for(let t=0;t<=40;t+=.5)assert.deepEqual(sternAt(v,t,.3),sternAt(other,t,.3))
  assert.equal(encodeBattle(restored,inputs),raw)
})

test('advancing a visual fork cannot write into the source history',()=>{
  const group=newConvoy(1987)
  moveConvoy(group,1)
  const prior=group.members.map(v=>sternAt(v,1))
  const fork={...group,members:group.members.map(v=>withStern(v,{...v}))}
  moveConvoy(fork,2)
  assert.deepEqual(group.members.map(v=>sternAt(v,1)),prior)
  assert.deepEqual(group.members.map(v=>sternAt(v,0)),group.members.map(pose))
})

function pathFor(v,length=148,fraction=1){
  const rows=Array.from({length:4},()=>({set(...xyz){this.xyz=xyz}}))
  writeSternPath(v,length,fraction,[null,...rows,null],1)
  return rows.map(row=>row.xyz)
}

test('north, east and south departures project directly aft in hull metres',()=>{
  for(const heading of [0,90,180]){
    const v={x:-3800,y:4500,heading,speed:9}
    for(const [i,[side,aft,power]] of pathFor(v).entries()){
      near(side,0)
      near(aft,9*.514444*10*(i+1))
      near(power,.75)
    }
  }
})

test('a quarter turn includes the displacement of the rotating stern',()=>{
  const v={x:0,y:0,heading:0,speed:13}
  recordStern(v)
  for(let t=1;t<=10;t++){
    Object.assign(v,{x:t*2,y:t*3,heading:9*t})
    recordStern(v)
  }
  // Old stern (0,-21), new stern (-1,30), local starboard is south.
  const [side,aft,power]=pathFor(v,42)[0]
  near(side,51)
  near(aft,-1)
  near(power,1)
})

test('a stopped ship retains older wash until its four samples have aged out',()=>{
  const v={x:0,y:0,heading:0,speed:6}
  recordStern(v)
  for(let t=1;t<=41;t++){
    v.speed=0
    recordStern(v)
    const rows=pathFor(v)
    for(const [i,[side,aft,power]] of rows.entries()){
      const remaining=Math.max(0,(i+1)*10-t)
      near(side,0)
      near(aft,remaining*6*.514444)
      near(power,t<=(i+1)*10 ? .5 : 0)
    }
  }
})

test('1987 Bergen path matches recorded world stern positions through the slowdown',()=>{
  const s=startEncounter(1987,false,0,true,'ocean'),history=[]
  for(let t=0;t<=200;t++){
    if(t)step(s)
    const v=s.battle.convoy.members[1]
    const a=v.heading*Math.PI/180
    const x=v.x-74*Math.sin(a),y=v.y-74*Math.cos(a)
    history.push({x,y,speed:v.speed})
    if(![132,152,200].includes(t))continue
    const path=pathFor(v)
    const copy=decodeBattle(encodeBattle(s,[[0,'ocean',0]])).state
    assert.deepEqual(pathFor(copy.battle.convoy.members[1]),path)
    for(const [i,[side,aft,power]] of path.entries()){
      const p=history[t-10*(i+1)]
      near(x+side*Math.cos(a)-aft*Math.sin(a),p.x)
      near(y-side*Math.sin(a)-aft*Math.cos(a),p.y)
      near(power,p.speed/12)
    }
  }
})
