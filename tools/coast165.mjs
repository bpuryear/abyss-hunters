// Deterministic projected helm regression. Sample the first coast on 500
// rays per region, skipping rays that leave the tile or never hit shallows.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {regionalBed,navigable} from '../regional-bed.js'
import {keel} from '../seabed.js'
import {moveProjection,projectedBoat} from '../sim.js'

let seed=45854
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const r of [2,0,1,3]){
  const s=startEncounter(1987,false,0,true,'ocean165-'+r,'manual')
  const bed=regionalBed(s)
  let turns=0,locks=0,restuck=0,invalid=0
  for(let i=0;i<500;i++){
    const heading=random()*360
    const dx=Math.sin(heading*Math.PI/180),dy=Math.cos(heading*Math.PI/180)
    const valid=t=>navigable(bed,dx*t,dy*t,heading,keel)
    let hi=500
    while(hi<40000&&valid(hi))hi+=500
    if(hi===40000||bed.elevation(dx*hi,dy*hi)===null)continue
    let lo=hi-500
    for(let j=0;j<40;j++){
      const t=(lo+hi)/2
      if(valid(t))lo=t
      else hi=t
    }
    lo-=random()*20
    Object.assign(s,{x:dx*lo,y:dy*lo,heading,targetHeading:heading,depth:0,targetDepth:0,speed:12,targetSpeed:12})
    for(const dir of [-1,1]){
      const boat=projectedBoat(s)
      for(let j=0;j<10&&!boat.battle.coastStop;j++)moveProjection(boat)
      if(!boat.battle.coastStop)continue
      turns++
      boat.targetHeading=(heading+dir*178+360)%360
      for(let j=0;j<90;j++){
        moveProjection(boat)
        if(!navigable(bed,boat.x,boat.y,boat.heading,keel))invalid++
      }
      if(Math.abs(boat.heading-boat.targetHeading)>.01){
        if(!locks++)console.error('lock',s.x,s.y,heading,dir,boat.heading)
        continue
      }
      boat.targetSpeed=12
      for(let j=0;j<10;j++)moveProjection(boat)
      if(boat.battle.coastStop&&!restuck++)console.error('stuck',s.x,s.y,heading,dir,boat.heading)
    }
  }
  console.log({r,turns,locks,restuck,invalid})
  assert.equal(turns,[254,440,380,408][r])
  assert.equal(locks+restuck+invalid,0)
}
