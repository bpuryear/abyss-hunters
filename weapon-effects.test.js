import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Euler} from 'three'
import {weaponEffects} from './weapon-effects.js'
import {weaponTrack,impactSeconds} from './weapon-track.js'

test('paused launch, breach and impact effects replay from clock alone within particle capacity',()=>{
  const scene=new Scene(),draw=weaponEffects(scene)
  const [particles,flash]=scene.children
  const g=particles.geometry
  const sample=({x,y,depth,heading,pitch,...rest},height)=>{
    const track={x,y,depth,heading,pitch,...rest}
    draw(track,new Vector3(x,38-depth,-y),38,height,new Euler(pitch*Math.PI/180,-heading*Math.PI/180,0,'YXZ'))
    assert.ok(g.instanceCount<=g.attributes.centerSize.count)
    const data=g.attributes.centerSize.array.slice(0,g.instanceCount*4)
    assert.ok(data.every(Number.isFinite))
    assert.ok(g.attributes.rgba.array.subarray(0,g.instanceCount*4).every(Number.isFinite))
    return data
  }
  for(const [type,end,depth] of [['torpedo',36,44],['torpedo',36,0],['vls',24,0]]){
    const weapon={type,start:0,end,targetId:'t',from:{x:4,y:0,depth:32}}
    const s={battle:{weapon,seen164:{t:true}},contacts:[{id:'t',depth,x:10000,y:3000}]}
    for(const height of [480,1080]){
      for(let tick=0;tick<(end+impactSeconds)*8;tick++){
        s.time=Math.floor(tick/8)
        weapon.hit=s.time>=end
        const frame=weaponTrack(s,tick%8/8)
        const first=sample(frame,height)
        assert.equal(flash.visible,weapon.hit)
        draw(null)
        assert.ok(!particles.visible&&!flash.visible)
        assert.deepEqual(sample(frame,height),first)
        draw({visible:false})
        assert.ok(!particles.visible&&!flash.visible)
      }
    }
  }
})
