// From repo root run node tools/crew108.mjs. Synthetic flooding clock only.
import assert from 'node:assert/strict'
import {integrity,breach,tickIntegrity,validIntegrity,full} from '../integrity.js'
import {newSupport,chooseSupport,supportState,tickSupport,suspended} from '../support.js'
import {order} from '../sim.js'

const horizon=Number(process.env.HORIZON||180)
assert.ok(Number.isInteger(horizon)&&horizon>=180)
function run(first,second,t2,t3,initial,plan){
  const m={...integrity(),rooms:[0,0,0]}
  const s={single:true,hull:100,repairs:0,repairing:0,time:0,log:[],logTimes:[],battle:{own:m,lastOwn:0,support:newSupport()}}
  const stamps={workshop:null,quarters:null,repair:null,lost:null}
  const snapshots=[]
  let held=0
  const leak=i=>breach(m,(i+.5)/3)
  leak(first)
  m.rooms[first]=m.water=initial
  if(plan!=='idle')assert.ok(chooseSupport(s,0))
  for(let t=1;t<=horizon;t++){
    s.time=t
    tickIntegrity(m,s.repairing>0)
    if(s.repairing)s.repairing--
    if(suspended(s))held++
    const i=s.battle.support.active
    if(tickSupport(s))stamps[i===0?'workshop':'quarters']=t
    if(t===t2)leak(second)
    if(t===t3)leak(3-first-second)
    assert.ok(validIntegrity(m))
    if([t2,t3,t2+15,45,60,105,120,horizon].includes(t)||m.water===full)
      snapshots.push([t,...m.rooms,...s.battle.support.progress.slice(0,2)])
    if(m.water===full){stamps.lost=t;break}
    if(t===t2&&plan==='interrupt')assert.ok(chooseSupport(s,1))
    if(plan!=='idle'&&s.battle.support.active===-1){
      const next=plan==='interrupt'?0:1
      if(supportState(s,next).available)assert.ok(chooseSupport(s,next))
    }
    if(s.repairs){
      order(s,'repair')
      assert.equal(s.repairing,60)
      stamps.repair=t
    }
  }
  return {...stamps,held,water:m.water,snapshots}
}
const counts={finishOnly:0,interruptOnly:0,both:0,neither:0,idle:0}
const cases=[]
for(const first of [0,1,2])for(const second of [0,1,2]){
  if(first===second)continue
  for(const initial of [0,40])for(const t2 of [10,20,30,40])for(const t3 of [45,50,55,60,65,70,75,80,85,90,95,100,105,110,115,120,125,130]){
    if(t3<=t2)continue
    const test=plan=>run(first,second,t2,t3,initial,plan)
    const finish=test('finish'),interrupt=test('interrupt'),idle=test('idle')
    const result=finish.lost?(interrupt.lost?'neither':'interruptOnly'):(interrupt.lost?'finishOnly':'both')
    counts[result]++
    if(!idle.lost)counts.idle++
    cases.push({initial,first,second,t2,t3,result,finish,interrupt,idle})
  }
}
console.log(JSON.stringify({method:'Synthetic flooding only. Empty kits and 60 support seconds. First leak at 0 with initial water in first bay, second at t2, remaining room at t3 after flood and support ticks. Workshop then Quarters vs Workshop interrupted for Quarters at t2 and resumed vs idle. Start repair immediately on kit. No other interventions. Survival at '+horizon+' seconds. Room indices 0 Workshop, 1 Quarters, 2 Stores. Snapshots second, three water values, two job progress values. Held counts suspended support ticks.',counts,cases}))
