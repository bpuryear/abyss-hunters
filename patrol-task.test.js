import test from 'node:test'
import assert from 'node:assert/strict'
import {setWater,systemsStatus,waterReadout} from './integrity.js'
import {respond} from './combat-watch.js'
import {commandWatch} from './command-watch.js'
import {manualOrders,waypointControls} from './helm-action.js'
import {startEncounter} from './planner.js'
import {crewDrill,decodeBattle,encodeBattle,pilotDrill,record} from './single-check.js'
import {forecast,order,step} from './sim.js'
import {patrolTask} from './patrol-task.js'

test('patrol task keeps the local deadline, report and remaining patrol time distinct',()=>{
  const {state}=decodeBattle('[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[160,"bookExit",null],[1315,"survey","Visual"]],2423851953]')
  const view=patrolTask(state)
  assert.match(view.deadline,/Assignment 0:01/)
  assert.equal(view.next,'Report in 8 s')
  assert.match(view.orders,/Patrol 98:01 left/)
  step(state)
  const expired=patrolTask(state)
  assert.equal(expired.task,'Free patrol')
  assert.match(expired.exception,/Assignment expired · Patrol continues/)
  assert.equal(expired.next,'Report in 7 s')
})

test('a saved repair shows the selected booking, live restriction and earliest pending report',()=>{
  const {state}=decodeBattle('[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"],[415,"bookExit",null]],2231184264]')
  const before=JSON.stringify(state)
  const view=patrolTask(state)
  assert.equal(view.task,'Hunt Petrel')
  assert.match(view.deadline,/East booked · 90 s/)
  assert.equal(view.next,'Report in 12 s')
  assert.match(view.exception,/Leak contained · Drive limited · Repair 60 s/)
  assert.equal(JSON.stringify(state),before)
})

test('sealed watch reveals the station check only on dispatch and updates after shore relief',()=>{
  const s=startEncounter(9,false,0,true,'ocean112')
  const task=()=>patrolTask(s,'',commandWatch(s))
  while(s.time<59)step(s)
  assert.equal(task().task,'Orders at 01:00')
  assert.doesNotMatch(task().orders,/Recall|Relief|900 m/)
  step(s)
  assert.match(task().task,/Recall · Beyond 900 m/)
  assert.match(task().deadline,/03:00.*Miss.*22:00/)
  assert.equal(order(s,'handover'),true)
  assert.match(task().task,/Return via East exit/)
  assert.match(task().deadline,/210 s hold/)
})

for(const [seed,forecast] of [[512345145,'East · Est. hold end 21:44'],[512345241,'East · No hold by 22:00']]){
  test('Pilot transfer '+seed+' shows the current forecast and changes it on selection',()=>{
    const {state:s}=pilotDrill(seed)
    const view=()=>patrolTask(s,'',commandWatch(s))
    const before=structuredClone(s)
    assert.equal(view().next,forecast)
    assert.match(view().deadline,/210 s hold · Patrol ends 22:00/)
    assert.match(view().orders,/Auto.*Selected · East exit.*Alternate · West exit/s)
    assert.deepEqual(s,before)
    assert.ok(order(s,'selectExit'))
    assert.equal(view().task,'Return via West exit')
    assert.match(view().deadline,/12 s hold/)
    assert.match(view().next,/^West · /)
    assert.match(view().orders,/Manual/)
    assert.equal(s.targetHeading,before.targetHeading)
  })
}

function convoyAt(time,version='kelda155'){
  const s=startEncounter(8,false,2,true,version,'auto')
  while(!s.result&&s.time<time)step(s)
  assert.equal(s.time,time)
  return s
}

test('Kelda separates the pilot deadline from the watch, quay and patrol deadlines',()=>{
  for(const [time,next] of [[179,''],[180,'Pilot [W] · 1:00'],[239,'Pilot [W] · 0:01'],
    [240,'Arrival watch [W] · 2:00'],[359,'Arrival watch [W] · 0:01'],[360,'']]){
    const view=patrolTask(convoyAt(time))
    assert.equal(view.next,next)
    assert.equal(view.deadline,'Quay closes 11:00 · Patrol ends 22:00')
  }
  const short=convoyAt(210)
  short.battle.support.left=29
  assert.match(patrolTask(short).next,/Insufficient support/)
  for(const version of ['kelda147','kelda151'])assert.equal(patrolTask(convoyAt(210,version)).next,'')
})

test('the accepted watch changes the assignment and only a booked pilot promises a hold',()=>{
  for(const [time,action] of [[210,'bookWatch'],[330,'arrivalWatch']]){
    const s=convoyAt(time)
    assert.ok(order(s,action))
    const view=patrolTask(s,'',undefined,forecast(s))
    assert.equal(view.task,'Record Kelda at East Quay')
    assert.equal(view.deadline.includes('East booked · 12 s'),time===210)
    assert.equal(view.next,'East exit · ETA 10:45')
    assert.equal(s.battle.support.left,0)
  }
})

test('a second-zero withdrawal retains Auto and shows the planned leg in Orders',()=>{
  const s=convoyAt(0,'kelda145')
  assert.doesNotMatch(patrolTask(s).deadline,/Quay/)
  assert.ok(order(s,'withdraw'))
  assert.equal(patrolTask(s).task,'Withdraw via East exit')
  for(const [point,prefix] of [[[1000,500],'Via W1'],[[1000,500,'stop'],'Brake at W1'],[null,'East exit']]){
    assert.ok(order(s,'waypoint',point))
    const view=patrolTask(s,'',undefined,forecast(s))
    assert.ok(view.next.startsWith(prefix),view.next)
    assert.ok(view.orders.includes(view.next))
    assert.equal(s.battle.guided,true)
  }
})

test('crossing drills and dispatches keep the original waypoint helm',()=>{
  const start=mode=>startEncounter(145,true,0,true,mode)
  for(const mode of ['crossing75','crossing80','crossing','kelda155','relief','recall','sealed','berth','queue','slot','exchange']){
    const s=start(mode)
    assert.equal(waypointControls(s),true,mode)
    assert.equal(manualOrders(s),false,mode)
  }
})

test('crossing updates the forecast on release and on switching exits without advancing time',()=>{
  const s=startEncounter(145,true,0,true,'crossing')
  const view=()=>patrolTask(s,'',undefined,forecast(s))
  assert.equal(view().deadline,'Patrol ends 22:00')
  assert.equal(view().next,'West exit · ETA 15:18')
  order(s,'guide')
  assert.equal(s.battle.guided,false)
  assert.equal(view().next,'West exit · ETA 15:19')
  assert.ok(order(s,'divert'))
  assert.equal(s.battle.guided,true)
  assert.equal(view().next,'East exit · ETA 16:55')
  assert.equal(s.time,0)
})

test('crossing keeps both lane reports accessible when urgent water takes priority',()=>{
  const s=startEncounter(48,true,0,true,'crossing')
  while(!s.result&&s.time<860)step(s)
  const view=patrolTask(s,'',undefined,forecast(s))
  assert.equal(s.time,860)
  assert.match(view.exception,/Water 66% rising/)
  assert.match(view.orders,/Selected · West exit · Hold 12 s · Convoy · Bergen in circle/)
  assert.match(view.orders,/Alternate · East exit · Hold 12 s · Closed · Crossing traffic · 29 s left/)
})

test('a closed West exit replaces the five-second hold with the traffic state',()=>{
  // Isolate the same return phase as the seed 562 hold-loss regression.
  const s=startEncounter(562,true,0,true,'crossing')
  while(!s.result&&s.time<895)step(s)
  assert.equal(s.time,895)
  s.battle.secured=s.time
  for(let i=1;i<=5;i++){
    step(s)
    assert.equal(patrolTask(s).task,'Hold West exit · '+i+'/12 s')
  }
  step(s)
  const view=patrolTask(s)
  assert.equal(view.task,'West exit closed')
  assert.match(view.orders,/Bergen in circle/)
  assert.equal(s.battle.plan.seconds,0)
})

test('Coastal drill updates W1, Direct and exit forecasts without spending paused time',()=>{
  const s=startEncounter(1987,false,0,true,true)
  const view=()=>patrolTask(s,'',undefined,forecast(s))
  assert.equal(waypointControls(s),true)
  assert.equal(manualOrders(s),false)
  assert.equal(view().next,'East exit · Current course misses deadline')
  assert.equal(order(s,'waypoint',[100,500]),true)
  assert.match(view().next,/^Via W1 · East exit/)
  assert.equal(s.targetSpeed,16)
  assert.equal(order(s,'waypoint',null),true)
  assert.match(view().next,/^East exit/)
  assert.equal(s.battle.guided,true)
  order(s,'guide')
  assert.equal(s.battle.guided,false)
  assert.equal(order(s,'divert'),true)
  assert.equal(s.battle.guided,true)
  assert.match(view().next,/^West exit · ETA/)
  assert.equal(s.time,0)
})

test('Crew drill keeps blocked work and both route states across a journal restore',()=>{
  const {state,inputs}=crewDrill()
  const raw=encodeBattle(state,inputs)
  for(const s of [state,decodeBattle(raw).state]){
    assert.equal(waypointControls(s),true)
    assert.equal(manualOrders(s),false)
    const view=patrolTask(s,'',undefined,forecast(s))
    assert.equal(view.exception,'Water 17% rising · Damaged drive · 5 kn max')
    assert.equal(view.next,'East exit · ETA 05:10')
    assert.match(view.orders,/East exit · Hold 12 s · Closed · Crossing traffic · 01:00 left/)
    assert.match(view.orders,/West exit · Hold 12 s · Open/)
    assert.match(view.orders,/Workshop blocked/)
    assert.equal(encodeBattle(s,inputs),raw)
  }
})

test('Crew drill prioritizes the fatal breach warning over a repeated speed limit',()=>{
  const s=crewDrill().state
  order(s,'support',2)
  for(let i=0;i<16;i++)step(s)
  const view=patrolTask(s)
  assert.equal(view.next,'Stores in 14 s')
  assert.equal(view.exception,'Water 25% rising · Breach fatal')
  assert.match(view.orders,/Drive max 5 kn/)
})

test('original Open ocean keeps each chart version through W1, switching exits and Direct',()=>{
  for(const [mode,version] of [['ocean41',1],['ocean',2]]){
    const s=startEncounter(42,false,0,true,mode)
    const inputs=[[0,'ocean',0]]
    for(const [key,value] of [['waypoint',[200,350,'stop']],['divert',null],['waypoint',[200,350]],['waypoint',null]]){
      assert.ok(order(s,key,value))
      inputs.push([0,key,value])
      const raw=encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],version)
      const restored=decodeBattle(raw)
      assert.deepEqual(restored.state,s)
      assert.equal(encodeBattle(restored.state,restored.inputs),raw)
      assert.equal(waypointControls(restored.state),true)
      assert.equal(manualOrders(restored.state),false)
      assert.equal(s.battle.guided,true)
      assert.equal(s.battle.waypoint?.stop,value?.[2]==='stop'?true:undefined)
      if(!value)assert.equal(s.battle.waypoint,undefined)
    }
    assert.equal(s.goal.name,'West exit')
  }
  for(const mode of ['ocean166-0','ocean172-1','ocean197-2','ocean199-2','ocean204-1','ocean207-3'])
    assert.equal(waypointControls(startEncounter(145,false,0,true,mode)),false,mode)
})

test('original Open ocean reports the Workshop hold before work resumes',()=>{
  const raw='[2,0,359,[[0,"ocean",0],[352,"support",0],[359,"pump",null]],4097739365]'
  const {state:s,inputs}=decodeBattle(raw)
  const view=()=>patrolTask(s,'',undefined,forecast(s))
  assert.equal(view().next,'Workshop · Water hold')
  assert.match(view().orders,/Workshop blocked/)
  assert.equal(encodeBattle(s,inputs),raw)
  for(let i=0;i<3;i++)step(s)
  assert.equal(view().next,'Workshop in 42 s')
  assert.equal(s.time,362)
})

test('archived dispatches keep route controls and reveal the ring order only at 01:00',()=>{
  for(const [mode,seed,wait,version] of [
    ['relief',1987,true,6],['recall',1987,false,7],
    ['sealed',1,false,8],['sealed',2,true,8],['berth',159,true,9],['queue',1987,false,10]
  ]){
    const s=startEncounter(seed,true,0,true,mode,'auto')
    assert.ok(waypointControls(s))
    assert.equal(manualOrders(s),false)
    const inputs=[[0,mode,1,'auto']]
    if(wait){
      order(s,'speed',0)
      inputs.push([0,'speed',0])
    }
    const at=time=>{
      while(!s.result&&s.time<time)step(s)
      assert.equal(s.time,time)
      const raw=encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],version)
      const {state}=decodeBattle(raw)
      const task=boat=>patrolTask(boat,'',null,forecast(boat))
      assert.deepEqual(task(state),task(s))
      return task(state)
    }
    const pending=at(59)
    assert.match(pending.deadline,/Orders at 01:00/)
    assert.doesNotMatch(JSON.stringify(pending),/Recall|Relief|Within|Beyond|Petrel/)
    const issued=at(60)
    assert.equal(issued.task,(wait?'Within':'Beyond')+' 900 m at 03:00')
    assert.equal(issued.deadline,Math.ceil(Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y))+' m from start')
    if(mode==='queue')assert.equal(issued.next,'Bergen held')
    if(mode==='berth'){
      assert.match(issued.next,/Bergen \d+ m to line/)
      const late=at(180)
      assert.equal(late.task,'Stay within 900 m')
      assert.match(late.deadline,/Until arrival or 04:00/)
      assert.equal(at(239).task,late.task)
    }
    const end=at(mode==='berth'?240:180)
    assert.equal(end.task,'Return via West exit')
    assert.match(end.deadline,/12 s hold · Patrol ends 22:00/)
  }
  for(const mode of ['ocean112','ocean207-2'])
    assert.equal(waypointControls(startEncounter(0,false,0,true,mode)),false,mode)
})

test('pilot journals restore pending choices, locked exits and revised times',()=>{
  for(const [mode,seed,first,revision] of [
    ['slot',1987,'outerSlot'],['slot',1,'northSlot'],['exchange',159,'outerSlot'],
    ['exchange',70019,'northSlot','outerSlot'],['exchange',70019,'northSlot','northSlot'],
    ['exchange',70018,'northSlot','outerSlot'],['exchange',70018,'northSlot','northSlot']
  ]){
    const s=startEncounter(seed,false,0,true,mode,'auto')
    const inputs=[[0,mode,0,'auto']]
    function view(time,choice){
      while(!s.result&&s.time<time)step(s)
      assert.equal(s.time,time)
      if(choice){
        assert.equal(order(s,choice),true)
        record(inputs,s,choice)
      }
      const raw=encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],mode==='slot'?11:12)
      const {state}=decodeBattle(raw)
      assert.ok(waypointControls(state))
      const read=boat=>patrolTask(boat,'',null,forecast(boat))
      assert.deepEqual(read(state),read(s))
      return read(state)
    }
    assert.match(view(59).deadline,/01:00/)
    const pending=view(60)
    assert.match(pending.deadline,/Book East or West/)
    assert.doesNotMatch(pending.orders,/Booked|Selected/)
    const booked=view(60,first)
    if(first==='outerSlot'){
      assert.equal(s.targetSpeed,0)
      assert.match(booked.task,/Within 900/)
      assert.match(booked.orders,/Booked · West exit · By 20:15/)
      assert.doesNotMatch(booked.orders,/East exit/)
      const released=view(seed===159?240:180)
      assert.match(released.task,/Return via West/)
      assert.equal(released.next,'Set speed to depart')
    }else{
      assert.match(booked.task,/Return via East/)
      assert.doesNotMatch(booked.orders,/West exit/)
      if(!revision)continue
      assert.match(view(119).next,/02:00/)
      const review=view(120)
      assert.match(review.task,/Review East/)
      assert.match(review.orders,seed===70019?/14:45/:/18:15/)
      const final=view(120,revision)
      assert.equal(s.targetSpeed,16)
      assert.match(final.task,revision==='northSlot'?/Return via East/:/Return via West/)
      assert.doesNotMatch(final.orders,revision==='northSlot'?/West exit/:/East exit/)
      assert.doesNotMatch(final.next,/review|depart/i)
    }
  }
})

test('archived ocean crossings preserve manual starts, W1, both hold times and crew settings',()=>{
  const modes=['ocean110','ocean111','ocean112','ocean158','ocean159','ocean160',
    ...[164,165].flatMap(year=>[0,1,2,3].map(region=>'ocean'+year+'-'+region))]
  for(const [i,mode] of modes.entries())for(const automatic of [false,true]){
    const version=i<3?13+i:17+i
    const s=startEncounter(145,false,0,true,mode,'manual')
    const inputs=[[0,mode,0,'manual']]
    if(automatic)s.battle.wake.automatic=true
    function restore(){
      const raw=encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],version+(automatic?50:0),mode)
      const {state}=decodeBattle(raw)
      assert.deepEqual(state,s)
      assert.ok(waypointControls(state))
      assert.equal(manualOrders(state),false)
      return patrolTask(state,'',null,forecast(state))
    }
    assert.equal(s.battle.guided,false)
    const initial=restore()
    assert.equal(initial.task,'Hunt Petrel')
    assert.equal(initial.deadline,'Patrol ends 22:00')
    assert.match(initial.orders,/Selected · East exit · Hold 12 s/)
    assert.ok(initial.orders.includes('Alternate · West exit · Hold '+(version===13?12:210)+' s'))
    const point=[200,350,'stop']
    assert.ok(order(s,'waypoint',point))
    record(inputs,s,'waypoint',point)
    assert.match(restore().next,/Brake at W1/)
    assert.ok(order(s,'divert'))
    record(inputs,s,'divert')
    assert.match(restore().orders,/Selected · West exit/)
    assert.equal(s.battle.waypoint,undefined)
    assert.equal(s.battle.guided,true)
    assert.equal(s.time,0)
  }
})

test('Skip keeps the current leak and breach risk separate from the crew receipt',()=>{
  for(const [elapsed,warning] of [[0,'Water 17% rising'],[11,'Water 22% rising · Breach fatal']]){
    const {state:s,inputs}=crewDrill()
    for(let i=0;i<elapsed;i++)step(s)
    assert.equal(patrolTask(s).floodWarning,warning)
    assert.equal(patrolTask(s).floodDanger,true)
    assert.equal(order(s,'declinePatch'),true)
    record(inputs,s,'declinePatch')
    const restored=decodeBattle(encodeBattle(s,inputs)).state
    for(const boat of [s,restored]){
      assert.equal(patrolTask(boat).floodWarning,warning)
      assert.equal(boat.time,183+elapsed)
    }
  }
})

test('weapon countdown keeps Orders complete without displacing another job at the clock',()=>{
  const s=startEncounter(4,false,0,true,true)
  s.battle.pending=5
  s.battle.observation={until:12,station:'Sonar'}
  assert.equal(patrolTask(s).next,'Impact in 5 s')
  s.battle.weapon={start:0,end:5}
  const view=patrolTask(s)
  assert.equal(view.next,'Report in 12 s')
  assert.match(view.orders,/Impact in 5 s/)
})

const heldWater='[117,7,251,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[103,"depth",38],[103,"speed",0],[246,"pump",null]],3075992328]'
const fallingWater='[117,7,541,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[536,"pump",null]],1051557750]'

test('a stopped leak can leave Sable critical with the pump restriction still in force',()=>{
  const {state:s,inputs}=decodeBattle(heldWater,'raider')
  const view=patrolTask(s)
  assert.equal(view.floodWarning,'Critical · Water 75% holding')
  assert.equal(view.exception,view.floodWarning+' · Pumps limit speed to 4 kn')
  assert.ok(view.floodDanger&&view.orders.includes(view.floodWarning))
  assert.equal(encodeBattle(s,inputs),heldWater)
  // Boundary cases on this same damage pattern.
  for(const [units,warning,danger] of [
    [420,'Critical · Water 70% holding',true],
    [419,'Water 69% holding',false],
    [240,'Water 40% holding',false],
    [239,'Leak contained',false]
  ]){
    setWater(s.battle.own,units)
    const task=patrolTask(s)
    assert.equal(task.floodWarning,warning)
    assert.equal(task.floodDanger,danger)
    assert.equal(systemsStatus(s,waterReadout(s.battle.own,false,true))==='Critical',danger)
  }
})

test('pumping through 70% clears critical emphasis only below the threshold, including Continue',()=>{
  const {state:s,inputs}=decodeBattle(fallingWater,'raider')
  for(let t=541;t<=552;t++){
    const task=patrolTask(s),critical=t<=551
    assert.equal(s.time,t)
    assert.equal(task.floodDanger,critical)
    assert.ok(task.exception.endsWith('falling · Pumps limit speed to 4 kn'))
    if(t===541)assert.equal(task.floodWarning,'Critical · Water 73% falling')
    if(t>=551){
      assert.equal(task.floodWarning,critical?'Critical · Water 70% falling':'Water 69% falling')
      const replay=decodeBattle(encodeBattle(s,inputs),'raider')
      assert.deepEqual(patrolTask(replay.state),task)
    }
    step(s)
    respond(s)
  }
})

test('a pending Sonar report survives the critical threshold and a drained leak still limits speed',()=>{
  const {state:s,inputs}=decodeBattle(fallingWater,'raider')
  assert.ok(order(s,'survey','Sonar'))
  record(inputs,s,'survey','Sonar')
  while(s.time<761&&!s.result){
    if(s.time===551||s.time===552){
      const task=patrolTask(s)
      assert.equal(task.next,'Sonar report in '+(553-s.time)+' s')
      assert.equal(task.floodDanger,s.time===551)
    }
    step(s)
    respond(s)
  }
  assert.equal(s.battle.reports166.filter(report=>report.time===553&&report.station==='Sonar').length,1)
  assert.equal(s.battle.own.water,0)
  assert.equal(patrolTask(s).exception,'Leak contained · Pumps limit speed to 4 kn')
  assert.deepEqual(decodeBattle(encodeBattle(s,inputs),'raider').state,s)
})

test('The strip names drive damage only while it sets the speed limit',()=>{
  const {state:s}=crewDrill()
  assert.match(patrolTask(s).exception,/Damaged drive · 5 kn max/)
  assert.match(patrolTask(s).orders,/Drive max 5 kn/)
  assert.ok(order(s,'patch'))
  assert.equal(patrolTask(s).exception,'Water 17% rising · Patch max 4 kn · 30 s')
})
