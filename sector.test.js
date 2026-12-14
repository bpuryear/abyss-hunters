import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plan,progress} from './sector.js'

function state(index,seed=1987,turn=1){
  const route=plan({seed,turn},index)
  return {x:0,y:0,battle:{plan:route},goal:{...route.stops[0]},progress:0}
}

test('route layout is reproducible and the default heading misses each first stop',()=>{
  for(let index=0;index<5;index++){
    for(let seed=0;seed<100;seed++){
      const turn=1+seed%12
      const s=state(index,seed,turn)
      assert.deepEqual(s,state(index,seed,turn))
      assert.notDeepEqual(s,state(index,seed+1,turn))
      const [a,b]=s.battle.plan.stops
      const angle=Math.atan2(a.x,a.y)*180/Math.PI
      assert.ok(angle>=5 && angle<=25 && a.y>=1000 && a.y<=1300)
      assert.ok(a.y*Math.sin(Math.PI/5)-a.x*Math.cos(Math.PI/5)>a.radius)
      if(b){
        const distance=Math.hypot(b.x-a.x,b.y-a.y)
        assert.ok(distance>=1200 && distance<=1550 && b.x>a.x)
      }
    }
  }
})

test('manual chart piloting with one course per stop finishes within ten minutes',()=>{
  for(let index=0;index<5;index++)for(let seed=1;seed<=32;seed++){
    const s=state(index,seed)
    let heading=36,order=0,event='next'
    for(let t=0;t<600 && event!=='win';t++){
      if(event==='next')s.depth=s.goal.level??38
      if(event==='next')order=Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI
      heading+=Math.max(-2,Math.min(2,order-heading))
      s.x+=Math.sin(heading*Math.PI/180)*9*.514444
      s.y+=Math.cos(heading*Math.PI/180)*9*.514444
      event=progress(s)
    }
    assert.equal(event,'win',index+' / '+seed)
    assert.equal(s.progress,1)
    assert.equal(progress(s),null)
  }
})

test('interrupted watches reset only the current stop and snapshots resume exactly',()=>{
  const s=state(2)
  const enter=s=>{s.x=s.goal.x;s.y=s.goal.y;s.depth=s.goal.level}
  enter(s)
  for(let t=0;t<19;t++)assert.equal(progress(s),null)
  assert.equal(progress(s),'next')
  assert.equal(s.progress,.5)
  enter(s)
  for(let t=0;t<10;t++)progress(s)
  assert.equal(s.progress,.75)
  s.x=0
  progress(s)
  assert.equal(s.progress,.5)
  enter(s)
  for(let t=0;t<19;t++)assert.equal(progress(s),null)
  const copy=JSON.parse(JSON.stringify(s))
  assert.equal(progress(copy),'win')
  assert.equal(progress(s),'win')
  assert.deepEqual(s,copy)
})
