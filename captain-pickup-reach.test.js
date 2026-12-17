import test from 'node:test'
import assert from 'node:assert/strict'
import {mailSite,optionalMail,optionalSupplies,pickupBlocker,pierSite} from './captain-calendar.js'
import {startCareerPatrol} from './captain-patrol.js'
import {advanceCareer,careerTask} from './captain-watch.js'
import {order} from './sim.js'

function recovered(){
  const s=startCareerPatrol('recovery',false,10)
  s.battle.career.pickup.at=1000
  return s
}

const freePier=()=>startCareerPatrol('explore',false,7,false,false,true)
const mail=()=>startCareerPatrol('explore',true)
const pier={site:pierSite,offer:optionalSupplies,key:'takeSupplies'}
const pickups=[
  {...pier,label:'Free patrol',start:freePier},
  {...pier,label:'Recorder aboard',start:recovered},
  {label:'Island mail',start:mail,site:mailSite(900),offer:optionalMail,key:'takeMail'}
]

function helm({targetHeading,targetSpeed,targetDepth,battle}){
  return [targetHeading,targetSpeed,targetDepth,battle.wake.automatic]
}

for(const {label,start,site,offer,key} of pickups){
  test(label+' · ten seconds allow 160 m beyond the deadline circle',()=>{
    const s=start()
    s.time=site.due-10
    s.y=site.y
    // Lark is travelling toward a boat to the east and away from one to the west.
    for(const side of [-1,1]){
      s.x=site.x+side*560
      assert.equal(pickupBlocker(s),'')
      assert.deepEqual(offer(s),key==='takeMail'?mailSite(s.time):pierSite)
      s.x+=side*.01
      const before=structuredClone(s)
      assert.match(pickupBlocker(s),new RegExp(site.name+' out of reach'))
      assert.equal(offer(s),undefined)
      assert.equal(order(s,key),false)
      assert.deepEqual(s,before)
    }
    s.time=site.due+1
    assert.equal(pickupBlocker(s),'')
    s.x=site.x
    assert.equal(offer(s),undefined)
    assert.equal(order(s,key),false)
  })

  test(label+' · last tick still allows a transfer at exactly 400 m',()=>{
    const s=start()
    Object.assign(s,{time:site.due,x:site.x+1,y:site.y+400})
    assert.match(pickupBlocker(s),new RegExp(site.name+' out of reach'))
    assert.equal(order(s,key),false)
    s.x=site.x
    const before=helm(s)
    assert.equal(pickupBlocker(s),'')
    assert.equal(order(s,key),true)
    assert.deepEqual(helm(s),before)
    const c=s.battle.career
    assert.equal(c.suppliesAt??c.pickup.at,site.due)
    s.x+=1000
    assert.equal(offer(s),undefined)
    assert.equal(pickupBlocker(s),'')
    assert.equal(order(s,key),false)
  })
}

for(const mission of ['onward','replacement','recovery']){
  test(mission+' · assigned pickup stays on watch even when too far away',()=>{
    const s=startCareerPatrol(mission,false,mission==='recovery'?10:7)
    const p=s.battle.career.pickup
    Object.assign(s,{time:p.due-1,y:p.y+2000})
    assert.equal(pickupBlocker(s),'')
    assert.equal(optionalMail(s),undefined)
    assert.equal(optionalSupplies(s),undefined)
    assert.ok(careerTask(s).task.includes(p.name))
    Object.assign(s,{time:p.due,x:mission==='onward'?mailSite(p.due).x:p.x,y:p.y,speed:2})
    advanceCareer(s)
    assert.equal(p.at,p.due)
  })
}
