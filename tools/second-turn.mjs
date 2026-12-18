// node tools/second-turn.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startWarPatrol} from '../captain-patrol.js'
import {loadCaptain} from '../captain-save.js'
import {order} from '../sim.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
import {unit,marginCm,tick} from './escort-sampling.mjs'
import {regionalBed} from '../regional-bed.js'

const legacy=readFileSync('docs/evidence/second-turn/legacy.jsonl','utf8').trim().split('\n').map(JSON.parse)
for(const outcome of ['no-fire','damaged','sunk']){
  const port=loadCaptain({getItem:()=>readFileSync('docs/evidence/faslane-service/1440-'+outcome+'-port.json','utf8')})
  const {sunk,heavySpent,service}=port.reports[0]
  // Repeat the same service outcome on each regional layout.
  for(const seed of [7,8,10]){
    const baseline=legacy.find(row=>row.seed===seed&&row.outcome===outcome)
    const restore=raw=>decodeBattle(raw,'wolf',true,false,false,false,false,sunk,heavySpent,service)
    const fresh=startWarPatrol({...port,career:{seed}},'wolf')
    assert.notEqual(order(fresh,'speed',0),false)
    for(const s of [restore(baseline.raw).state,fresh]){
      const inputs=[[0,'ocean207-2',0,'manual'],[0,'speed',0]]
      const raw=encodeBattle(s,inputs)
      const bed=regionalBed(s),v=unit(s,'C04')
      let jumps=0,first=null,min=100000,peak=0,after=100000
      for(let t=1;t<=14400;t++){
        const from=v.heading
        tick(s)
        const turn=Math.abs((v.heading-from+540)%360-180)
        peak=Math.max(peak,turn)
        if(turn>1){jumps++;first??=t}
        min=marginCm(bed,v,min)
        if(t>=330)after=marginCm(bed,v,after)
        if([329,331,1000].includes(t)){
          const save=encodeBattle(s,inputs)
          const replay=restore(save)
          assert.deepEqual(replay.state,s)
          assert.equal(encodeBattle(replay.state,replay.inputs),save)
        }
      }
      const result={seed,outcome,raw,jumps,first,peakDeg:+peak.toFixed(4),minCm:min,afterCm:after}
      if(s!==fresh)assert.deepEqual(result,baseline)
      else{
        assert.equal(JSON.parse(raw)[0],118)
        assert.ok(peak<=.300001&&after>1000)
        console.log(JSON.stringify(result))
      }
    }
  }
}
