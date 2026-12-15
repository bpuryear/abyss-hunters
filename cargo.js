// Broken convoy v17. The freighter sees its own progress and public port
// reports only. East Quay accepts deliveries through 11:00 inclusive.
import {portBusy} from './ferry.js'
export const closing=660
export const recordCost=30
export const newCargo=ship=>({state:'Inbound',at:0,east:ship.x+2360,message:'Kelda bound for East Quay.'})

function change(c,state,time,message){
  if(state!=='Waiting'&&c.priority)delete c.priority
  c.state=state
  c.at=time
  c.message=message
  return message
}

export function moveCargo(c,ship,group,time){
  if(c.state==='Delivered'||c.state==='Stopped')return
  if(c.state==='Diverted'){
    ship.heading=Math.min(185,ship.heading+1)
    return
  }
  if(ship.loss===2||ship.speed===0)return change(c,'Stopped',time,'Kelda stopped. Cargo did not arrive.')
  const left=c.east-ship.x
  if(left<=0&&time<=closing){
    ship.speed=0
    return change(c,'Delivered',time,'Kelda delivered to East Quay. Assignment missed.')
  }
  // The liner has priority while it occupies port services. Slow down in
  // the queue. Release the reservation when even full pace cannot make it.
  const ferry=c.ferry?.state==='Berthed'
  const busy=ferry||portBusy(group)
  const queued=left<=1310&&busy
  const pace=ship.loss?ship.speed:8
  if(left>(closing-time)*pace*.514444*Math.sin(ship.heading*Math.PI/180)){
    return change(c,'Diverted',time,'Kelda diverted to South Harbour. East Quay out of reach.')
  }
  if(!ship.loss)ship.speed=queued?Math.max(2,ship.speed-.12):Math.min(8,ship.speed+.12)
  if(c.ferry&&queued){
    const cause=ferry?'Aster':'Bergen'
    if(c.priority!==cause){
      c.priority=cause
      return change(c,'Waiting',time,'Kelda waiting. '+cause+' has port priority.')
    }
  }
  if(c.ferry&&!queued&&c.state==='Waiting'){
    return change(c,'Resumed',time,'Port open. Kelda resumed for East Quay.')
  }
  if(queued&&c.state!=='Waiting')return change(c,'Waiting',time,'Kelda waiting. Bergen has port priority.')
  if(!queued&&c.state==='Waiting')return change(c,'Resumed',time,'Bergen cleared. Kelda resumed for East Quay.')
}

export function filingIssue(s){
  const b=s.battle
  if(!s.single||s.result||b?.cargo?.state!=='Diverted'||b.withdrawnAt!=null||b.secured)return 'No open diversion report.'
  if(b.support.left<recordCost)return 'Insufficient support time.'
  if(b.support.active>=0)return 'Finish or pause the current support job first.'
  return ''
}
export function fileDiversion(s){
  if(filingIssue(s))return false
  const b=s.battle
  b.support.left-=recordCost
  b.secured=b.cargo.filedAt=s.time
  b.report='Diversion filed. Return via '+s.goal.name+'. Helm unchanged.'
  return true
}
