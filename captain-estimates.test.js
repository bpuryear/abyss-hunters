import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {patrolEstimate} from './captain-ui.js'
import {campaignSeeds,reliefScheduled} from './captain-calendar.js'
import {startCareerPatrol} from './captain-patrol.js'

for(const seed of campaignSeeds)test('Route selection and direct travel match sailing conditions · '+seed,()=>{
  for(const choice of ['free','explore','ferry','replacement',seed===8?'survey':'onward']){
    const s=startCareerPatrol(choice,false,seed)
    const plan=patrolEstimate(choice,seed)
    assert.equal(plan.speed,s.speed)
    assert.equal(plan.east.selected,s.goal.name==='East exit')
    assert.equal(plan.west.selected,s.goal.name==='West exit')
    for(const route of [plan.east,plan.west])assert.ok(route.low>0&&route.low<route.high)
    if(choice==='free')assert.deepEqual(plan,patrolEstimate('explore',seed))
  }
})

for(const [seed,at,east,west] of [[7,462,1457,1764],[8,449,1550,1761],[10,459,1787,1627]]){
  test('West Pier · automatic transfer at 334° and immediate turn · seed '+seed,()=>{
    const plan=patrolEstimate('replacement',seed)
    for(const [exit,time] of [['east',east],['west',west]]){
      const s=startCareerPatrol('replacement',false,seed)
      order(s,'heading',334)
      while(s.time<at){step(s);respond(s)}
      assert.equal(s.battle.career.pickup.at,at)
      if(exit==='east')order(s,'selectExit')
      order(s,'guide')
      order(s,'speed',9)
      while(!s.result&&s.time<2700){step(s);respond(s)}
      assert.equal(s.result,'win')
      assert.equal(s.time,time)
      assert.equal(s.goal.name.toLowerCase(),exit+' exit')
      assert.ok(time>=plan[exit].low*60&&time<=plan[exit].high*60)
      assert.equal(plan[exit].delayed,false)
    }
  })
}

test('Survey adds a minute at the same site, free patrol skips the stop',()=>{
  const survey=patrolEstimate('survey',8),ferry=patrolEstimate('ferry',8)
  for(const side of ['east','west'])for(const key of ['low','high'])assert.equal(survey[side][key],ferry[side][key]+1)
  assert.equal(survey.west.high,34)
  assert.equal(patrolEstimate('explore',8).west.high,30)
})

for(const [choice,seed,heading,side] of [['survey',8,22,'east'],['replacement',7,338,'west']]){
  test(choice+' via '+side+' at departure speed finishes inside its preview',()=>{
    const forecast=patrolEstimate(choice,seed)[side],s=startCareerPatrol(choice,false,seed,choice==='survey')
    function advance(until){
      while(!s.result&&s.time<until){step(s);respond(s)}
    }
    order(s,'heading',heading)
    advance(575)
    const c=s.battle.career
    if(c.survey){
      order(s,'speed',0)
      advance(644)
      assert.ok(c.survey.at)
    }else assert.ok(c.pickup.at)
    order(s,'guide')
    order(s,'speed',9)
    advance(2700)
    assert.equal(s.result,'win')
    assert.ok(s.time>=forecast.low*60&&s.time<=forecast.high*60,'Return at '+s.time+' s')
  })
}

test('Survey estimates flag both closures only via West Pier',()=>{
  const plan=patrolEstimate('survey',8)
  assert.equal(plan.speed,9)
  assert.equal(plan.pier.minutes,8)
  assert.deepEqual(plan.east,{selected:true,low:23,high:28,delayed:false})
  assert.deepEqual(plan.west,{selected:false,low:30,high:34,delayed:false})
  assert.deepEqual(plan.pier.east,{selected:true,low:35,high:39,delayed:true})
  assert.deepEqual(plan.pier.west,{selected:false,low:34,high:43,delayed:true})
})

function advance(s,until){
  while(!s.result&&s.time<until){step(s);respond(s)}
}

for(const [mission,linden] of [['survey',false],['explore',false],['explore',true]]){
  const free=mission==='explore'
  const area=free?(linden?'Linden':'West Sound'):'Assigned survey'
  test(area+' at 9 kn matches the return estimates and waits only via West Pier',()=>{
    const survey=patrolEstimate('survey',8)
    const plan=free?patrolEstimate('explore',8,linden):survey
    const start=startCareerPatrol(mission,false,8,true,linden)
    assert.equal(start.speed,plan.speed)
    assert.equal(plan.speed,9)
    assert.equal(plan.east.selected,start.goal.name==='East exit')

    function finish(s,exit,estimate){
      if(!plan[exit].selected)order(s,'selectExit')
      order(s,'guide')
      order(s,'speed',plan.speed)
      assert.equal(s.goal.name.toLowerCase(),exit+' exit')
      assert.equal(estimate.delayed,Boolean(s.battle.career.suppliesAt))
      if(estimate.delayed){
        // East arrives during the diversion. West loses 206 seconds to Morrow.
        const [close,open,held]=exit==='east'?[1800,2100,0]:[2220,2340,206]
        for(const [time,seconds] of [[close-1,held],[close,0],[open-1,0],[open,1]]){
          advance(s,time)
          assert.equal(s.battle.plan.seconds,seconds,exit+' at '+time)
        }
      }
      advance(s,2700)
      assert.equal(s.result,'win')
      assert.equal(s.battle.career.mission,mission)
      assert.ok(s.time>=estimate.low*60&&s.time<=estimate.high*60,exit+' at '+s.time+' s')
    }

    if(free)for(const exit of ['east','west']){
      const s=structuredClone(start)
      if(linden){
        order(s,'heading',22)
        advance(s,528)
      }
      finish(s,exit,plan[exit])
      assert.equal(s.battle.career.survey,undefined)
      assert.equal(s.battle.career.suppliesAt,undefined)
    }

    order(start,'heading',22)
    advance(start,480)
    if(free){
      const before=structuredClone(start)
      assert.ok(order(start,'volunteerSurvey'))
      for(const key of ['time','targetDepth','targetHeading','targetSpeed'])assert.equal(start[key],before[key])
    }
    order(start,'speed',0)
    advance(start,550)
    assert.equal(start.battle.career.survey.at,549)
    for(const exit of ['east','west'])for(const detour of [false,true]){
      const s=structuredClone(start)
      if(detour){
        order(s,'heading',255)
        order(s,'speed',9)
        advance(s,960)
        assert.ok(order(s,'takeSupplies'))
      }
      finish(s,exit,(detour?survey.pier:survey)[exit])
      assert.equal(s.battle.career.survey.volunteeredAt,free?480:undefined)
      assert.equal(s.battle.career.survey.at,549)
      assert.equal(s.battle.career.suppliesAt,detour?960:undefined)
    }
  })
}

test('Reid can compare the pier detour and both exit holds before departure',()=>{
  const plan=patrolEstimate('recovery',10)
  assert.equal(plan.speed,9)
  assert.equal(plan.pier.minutes,3)
  assert.deepEqual(plan.west,{selected:true,low:27,high:31,delayed:false})
  assert.deepEqual(plan.pier.west,{selected:true,low:30,high:34,delayed:false})
  assert.deepEqual(plan.east,{selected:false,low:29,high:39,delayed:true})
  assert.deepEqual(plan.pier.east,{selected:false,low:35,high:39,delayed:true})
  assert.equal(patrolEstimate('replacement',10).pier,undefined)
  const start=startCareerPatrol('recovery',false,10)
  order(start,'heading',323)
  advance(start,576)
  order(start,'speed',0)
  advance(start,608)
  assert.equal(start.battle.career.pickup.at,590)

  for(const exit of ['east','west']){
    const returns=[]
    for(const detour of [false,true]){
      const s=structuredClone(start)
      if(detour){
        order(s,'heading',108)
        order(s,'speed',9)
        advance(s,768)
        assert.ok(order(s,'takeSupplies'))
      }
      if(exit==='east')order(s,'selectExit')
      order(s,'guide')
      order(s,'speed',plan.speed)
      advance(s,2700)
      assert.equal(s.result,'win')
      const estimate=(detour?plan.pier:plan)[exit]
      assert.ok(s.time>=estimate.low*60&&s.time<=estimate.high*60,exit+' at '+s.time)
      returns.push(s.time)
    }
    // The East closure resets both holds. At West the extra leg costs time.
    if(exit==='east')assert.deepEqual(returns,[2309,2309])
    else assert.deepEqual(returns,[1678,1867])
  }
})

for(const linden of [false,true])test('West Pier is an alternative to '+(linden?'Linden':'a direct return')+' on free patrol',()=>{
  const plan=patrolEstimate('explore',7,linden,true)
  const usual=patrolEstimate('explore',7,linden)
  assert.equal(usual.pier,undefined)
  // The alternate area changes selection only. Sweep the whole voluntary
  // transfer window once when reproducing the 272-return comparison.
  const pickups=process.env.ALL_PIER_TICKS&&!linden?Array.from({length:136},(_,i)=>470+i):[470,512,605]
  assert.equal(plan.speed,9)
  for(const exit of ['east','west']){
    assert.deepEqual(plan[exit],usual[exit])
    assert.equal(plan.pier[exit].selected,usual[exit].selected)
    for(const pickup of [null,...pickups]){
      const s=startCareerPatrol('explore',false,7,false,linden,true)
      function advance(until){
        while(!s.result&&s.time<until){step(s);respond(s)}
      }
      if(pickup){
        order(s,'heading',338)
        advance(pickup)
        assert.ok(order(s,'takeSupplies'))
        assert.equal(s.battle.career.pickup.at,pickup)
      }else if(linden){
        order(s,'heading',22)
        advance(528)
      }
      if(!plan[exit].selected)order(s,'selectExit')
      order(s,'guide')
      order(s,'speed',plan.speed)
      advance(2700)
      assert.equal(s.result,'win')
      assert.equal(s.goal.name.toLowerCase(),exit+' exit')
      const estimate=(pickup?plan.pier:plan)[exit]
      assert.ok(s.time>=estimate.low*60&&s.time<=estimate.high*60,exit+' at '+s.time+' s, pickup='+pickup)
    }
  }
})

for(const seed of campaignSeeds.filter(reliefScheduled))for(const linden of [false,true]){
  test('Free patrol via Lark or '+(linden?'Linden':'a direct return')+' at 9 kn · '+seed,()=>{
    const plan=patrolEstimate('explore',seed,linden,false,true)
    const usual=patrolEstimate('explore',seed,linden)
    assert.equal(usual.mail,undefined)
    assert.equal(plan.pier,undefined)
    assert.equal(plan.speed,9)
    for(const exit of ['east','west']){
      assert.deepEqual(plan[exit],usual[exit])
      assert.equal(plan.mail[exit].selected,usual[exit].selected)
      for(const pickup of [false,true]){
        const s=startCareerPatrol('explore',true,seed,false,linden)
        function advance(until){
          while(!s.result&&s.time<until){step(s);respond(s)}
        }
        if(pickup||linden){
          order(s,'heading',22)
          advance(pickup?512:528)
          if(pickup)assert.ok(order(s,'takeMail'))
        }
        if(!plan[exit].selected)order(s,'selectExit')
        order(s,'guide')
        order(s,'speed',plan.speed)
        advance(2700)
        assert.equal(s.result,'win')
        assert.equal(s.goal.name.toLowerCase(),exit+' exit')
        assert.equal(s.battle.career.pickup?.at,pickup?512:undefined)
        const estimate=(pickup?plan.mail:plan)[exit]
        assert.ok(s.time>=estimate.low*60&&s.time<=estimate.high*60,exit+' at '+s.time+' s, pickup='+pickup)
      }
    }
  })
}

for(const [seed,first,last] of [[7,447,608],[10,452,608]]){
  test('Lark return time includes automatic transfer and both voluntary pickup boundaries · '+seed,()=>{
    for(const assigned of [true,false]){
      const mission=assigned?'onward':'explore'
      const plan=patrolEstimate(mission,seed,!assigned,false,!assigned)
      for(const tick of assigned?[first]:[first,last])for(const exit of ['east','west']){
        const s=startCareerPatrol(mission,true,seed,false,!assigned)
        order(s,'heading',22)
        while(!s.result&&s.time<tick){step(s);respond(s)}
        if(!assigned)assert.ok(order(s,'takeMail'))
        assert.equal(s.battle.career.pickup.at,tick)
        if(exit==='west')order(s,'selectExit')
        order(s,'guide')
        order(s,'speed',9)
        while(!s.result&&s.time<2700){step(s);respond(s)}
        assert.equal(s.result,'win')
        assert.equal(s.goal.name.toLowerCase(),exit+' exit')
        const estimate=(assigned?plan:plan.mail)[exit]
        assert.ok(s.time>=estimate.low*60&&s.time<=estimate.high*60,mission+' at '+tick+' via '+exit+' returned at '+s.time)
      }
    }
  })
}
