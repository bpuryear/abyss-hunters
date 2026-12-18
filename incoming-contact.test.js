import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Group,MathUtils,Vector3} from 'three'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'
import {plumeOffsets} from './breach.js'
import {incomingContact} from './models/incoming-contact.js'
import {incomingPass} from './incoming-watch.js'
import {chaseRounds} from './models/chase-rounds.js'
import {submergedLift,surfaceLine} from './hull-water.js'

const rad=MathUtils.degToRad
function view(s,p){
  return new Vector3(p.x-s.x,s.depth-p.depth,s.y-p.y).applyAxisAngle(new Vector3(0,1,0),rad(s.heading))
}
function pose(s,track){
  return new Euler(rad(track.pitch),rad(s.heading-track.heading),0,'YXZ')
}
function boat(heading,evaded){
  return {x:-9408,y:11403,depth:38,heading,time:153,
    battle:{incoming:{phase:'confirmed',confirmed:130,evaded}}}
}

test('The packed round nose reaches the visible aft shoulder across headings',()=>{
  const root=new Group()
  chaseRounds(root,()=>{})(incomingPass(boat(36)))
  const nose=new Box3().setFromObject(root,true).min.z
  assert.ok(Math.abs(nose+3.65)<1e-5)
  for(const [region,{year}] of regions.entries()){
    const unit=vesselFor({region},'Sable')
    const hull=historical(unit,year,true,true)
    const anchor=incomingContact(hull,unit.beam)
    assert.equal(anchor.z,plumeOffsets[0])
    assert.ok(anchor.x>0&&anchor.x<unit.beam*.5)
    const lift=submergedLift(38,new Box3().setFromObject(hull,true).min.y)
    const end=anchor.clone().applyEuler(new Euler(.03,0,-.015))
    end.y+=lift-surfaceLine
    for(const heading of [0,36,179,270,359]){
      const s=boat(heading)
      const before=structuredClone(s)
      const track=incomingPass(s,1-1e-7,end)
      const tip=view(s,track).add(new Vector3(0,0,nose).applyEuler(pose(s,track)))
      assert.ok(tip.distanceTo(end)<1e-5,unit.name)
      assert.deepEqual(s,before)
    }
  }
})

test('Both early and last-second Evade keep the screw and wake together on seek',()=>{
  for(const evaded of [130,147,151,153]){
    const s=boat(276,evaded)
    for(let frame=0;frame<13*24;frame++){
      s.time=147+Math.floor(frame/24)
      if(s.time>=154)s.battle.incoming.phase='miss'
      const track=incomingPass(s,(frame%24)/24)
      const screw=view(s,track).add(new Vector3(0,0,3.42).applyEuler(pose(s,track)))
      assert.ok(screw.distanceTo(view(s,track.sample(track.elapsed,3.42)))<1e-6)
      if(s.time>=154)assert.ok(track.depth>s.depth+8)
      if(s.time<evaded){
        const undecided=boat(276)
        undecided.time=s.time
        assert.deepEqual(track.sample(track.elapsed),incomingPass(undecided).sample(track.elapsed))
      }
    }
  }
})

test('Impact removes the solid, stops fresh bubbles and fades the residual trail',()=>{
  const s=boat(36)
  s.time=154
  s.battle.incoming.phase='hit'
  const a=incomingPass(s),b=incomingPass(s,.4)
  assert.ok(a.wakeOnly&&b.wakeOnly)
  assert.equal(a.emissionEnd,7)
  assert.equal(b.emissionEnd,a.emissionEnd)
  assert.ok(b.fade<a.fade&&b.fade>0)
  assert.equal(incomingPass(s,.71),null)
})
