import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {assignWatch,respond} from '../combat-watch.js'
import {supportState} from '../support.js'
import {patchOffer} from '../patch.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const seeds=JSON.parse(readFileSync(new URL('../docs/evidence/core147/fresh.json',import.meta.url))).runs.filter(r=>r.file).map(r=>r.seed)
const modes=['control','next','manual','repair']
function play(base,file,mode){
  const s=structuredClone(base),b=s.battle
  const actions=[]
  function issue(key,value){
    assert.ok(order(s,key,value)||key==='repair'&&s.repairing||key==='speed'&&s.targetSpeed===value)
    actions.push([s.time,key,value])
  }
  issue(file?'fileDiversion':'withdraw')
  if(mode==='next'){
    assert.ok(assignWatch(s,'patch'))
    actions.push([s.time,'watch','patch'])
  }
  let restart=false
  while(!s.result&&s.time<s.deadline){
    if(b.own.water>0&&b.support.active<0&&supportState(s,2).available)issue('support',2)
    if(restart&&!s.repairing){
      if(!process.env.HOLD_INSIDE||Math.hypot(s.goal.x-s.x,s.goal.y-s.y)>s.goal.radius)issue('speed',16)
      restart=false
    }
    if((mode==='manual'||mode==='repair')&&s.time-b.lastOwn>=5&&!s.repairing&&!b.patch?.remaining){
      const offer=patchOffer(s)
      if(offer&&!offer.unsafe)issue('patch')
      else if(mode==='repair'&&(b.own.drive||b.own.helm||b.own.trim)&&s.repairs&&s.deadline-s.time>=60){
        issue('repair')
        restart=true
      }
    }
    step(s)
    respond(s)
  }
  assert.ok(s.result)
  return {end:s.result==='win'?'credit':b.returned?'home':s.hull?'timeout':'lost',time:s.time,actions}
}
const rows=[],summary={}
for(const seed of seeds){
  const s=startEncounter(seed,false,2,true,'kelda147','auto')
  while(!s.result&&s.battle.cargo.state!=='Diverted')step(s)
  assert.ok(!s.result)
  const row={seed,at:s.time,breached:s.battle.lastOwn>=0}
  for(const mode of modes){
    const pair=[play(s,true,mode),play(s,false,mode)]
    row[mode]=pair
    const score=summary[mode]??={pairs:{},orders:0}
    const key=pair.map(v=>v.end).join('/')
    score.pairs[key]=(score.pairs[key]||0)+1
    score.orders+=pair.reduce((a,v)=>a+v.actions.length,0)
  }
  rows.push(row)
}
console.log(JSON.stringify({summary,rows},null,2))
