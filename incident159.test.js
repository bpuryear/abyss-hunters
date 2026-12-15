import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {waterPreview,damageSheet} from './damage-sheet.js'
import {step,forecast,order} from './sim.js'
import {assignWatch,respond,shotAt} from './combat-watch.js'
import {cameraEvent} from './playback.js'
import {patchOffer} from './patch.js'

function loaded(){
  const s=startEncounter(1987,false,0,true,'ocean159','manual')
  Object.assign(s,{hazards:[],depth:185,targetDepth:185,speed:12,targetSpeed:12})
  s.battle.pressure.load=1
  s.battle.strain.wear[1]=9.95
  return s
}

for(const job of ['pump','patch','hold'])test('local leak honours '+job+' and preserves forecast without a false camera cut',()=>{
  const s=loaded(),b=s.battle
  assert.ok(assignWatch(s,job))
  const before=structuredClone(s),points=[]
  forecast(s,false,(t,x,y)=>points.push([x,y]))
  assert.deepEqual(s,before)
  for(let t=0;t<34;t++){
    step(s)
    respond(s)
    if(!t){
      assert.equal(b.lastOwn,s.time)
      assert.equal(b.leakReport,'Pressure · Helm breach')
      assert.equal(cameraEvent(s),undefined)
      assert.notEqual(shotAt(s)?.title,'Sable hit')
      assert.equal(b.watchJob,'hold')
      assert.equal(!!b.pumping,job==='pump')
      assert.equal(!!b.patch,job==='patch')
      if(job!=='patch')assert.equal(patchOffer(s).key,'helm')
    }
    assert.deepEqual(points[t],[s.x,s.y])
  }
  assert.equal(b.own.helm,job==='patch'?0:1)
  assert.equal(b.lastOwn,1)
})


for(const ascend of [true,false])for(const action of ['patch',1,'pump',undefined]){
  test('damage estimates follow '+(ascend?'ascent':'continued stress')+' during '+(action===1?'repair':action??'standby'),()=>{
    const s=loaded()
    step(s)
    order(s,'depth',ascend?100:195)
    const before=structuredClone(s)
    const estimate=waterPreview(s,action)
    assert.deepEqual(s,before)
    assert.match(damageSheet(s),/Over pressure limit/)
    if(action===1){
      order(s,'priority',1)
      order(s,'repair')
    }else if(action)assert.ok(order(s,action))
    for(let i=0;i<60;i++){
      step(s)
      respond(s)
    }
    assert.deepEqual(estimate.own,s.battle.own)
    assert.equal(estimate.hull,s.hull)
    assert.equal(estimate.kits,s.repairs)
    if(action==='patch'||action===1)assert.equal(estimate.own.helm===0,ascend)
  })
}

test('workshop delivery is recorded even if queued patch spends a kit first',()=>{
  const s=loaded()
  s.battle.lastOwn=0
  assert.ok(assignWatch(s,'patch'))
  const preview=waterPreview(s,undefined,0)
  assert.equal(preview.kits,s.repairs)
  assert.equal(preview.kitAt,45)
  step(s)
  assert.match(damageSheet(s),/current hull limit .* and falling/)
})
