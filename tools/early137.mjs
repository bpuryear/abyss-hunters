import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {select,staffed} from './north123.mjs'
import {recalled} from '../patrol-duty.js'
import {comparePassages} from '../passage-review.js'

export function early(seed){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  const lane=staffed(s)
  select(s,lane)
  while(s.time<60)step(s)
  if(!recalled(s))order(s,'speed',0)
  while(s.time<180)step(s)
  select(s,lane)
  let turned=null,lateTurn=null
  while(!s.result&&s.time<s.deadline){
    const b=s.battle
    if(b.convoy.splitAt===s.time||s.time===180&&b.convoy.splitAt){
      const {current:c,alternate:a}=comparePassages(s)
      if(c.revised&&c.eta&&s.time+c.eta+c.revised.hold-1>s.deadline&&a.revised?.finish){
        turned=s.time
        order(s,'divert')
      }
    }
    if(b.transfer?.time===s.time){
      const {current:c,alternate:a}=comparePassages(s)
      if(c.noWindow&&a.finish){lateTurn=s.time;order(s,'divert')}
    }
    step(s)
  }
  return {turned,lateTurn,result:s.result,time:s.time}
}
