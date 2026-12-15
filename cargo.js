// Broken convoy v17. The freighter sees its own progress and public port
// reports only. East Quay accepts deliveries through 11:00 inclusive.
import {reservePilot} from './return-pilot.js'
import {portBusy} from './ferry.js'
export const closing=660
export const recordCost=30
export const watchStart=180,bookingEnd=240,watchEnd=360
export const newCargo=ship=>({state:'Inbound',at:0,east:ship.x+2360,message:'Kelda bound for East Quay.'})

function change(c,state,time,message){
  if(state!=='Waiting'&&c.priority)delete c.priority
  c.state=state
  c.at=time
  c.message=message
  return message
}

export function moveCargo(c,ship,group,time,withdrawn=false){
  if(c.state==='Delivered'||c.state==='Stopped')return
  if(c.state==='Diverted'){
    ship.heading=Math.min(185,ship.heading+1)
    return
  }
  if(ship.loss===2||ship.speed===0)return change(c,'Stopped',time,'Kelda stopped. Cargo did not arrive.')
  const left=c.east-ship.x
  if(left<=0&&time<=closing){
    ship.speed=0
    const result=c.watchAt==null?'Assignment missed.':withdrawn?'Watch abandoned.':'Arrival recorded. Return to passage.'
    return change(c,'Delivered',time,'Kelda delivered to East Quay. '+result)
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

function crewIssue(b){
  if(b.support.left<recordCost)return 'Insufficient support time.'
  if(b.support.active>=0)return 'Finish or pause the current support job first.'
  return ''
}

export function watchIssue(s){
  const b=s.battle,c=b?.cargo
  if(!s.single||s.result||c?.revisions!==true||b.withdrawnAt!=null||b.secured)return 'No revised orders.'
  if(c.watchAt!=null)return 'Arrival watch already accepted.'
  if(!['Inbound','Waiting','Resumed'].includes(c.state))return 'Kelda’s passage has ended.'
  if(s.time<watchStart)return 'Arrival watch opens at 03:00.'
  if(s.time>=watchEnd)return 'Arrival watch closed at 06:00.'
  return crewIssue(b)
}

export function acceptWatch(s){
  if(watchIssue(s))return false
  const b=s.battle
  b.support.left-=recordCost
  b.cargo.watchAt=s.time
  b.report='Arrival watch accepted. Record Kelda’s delivery to East Quay. Diversion no longer earns credit.'
  return true
}

export function bookingIssue(s){
  const issue=watchIssue(s)
  if(issue)return issue
  if(s.time>=bookingEnd)return 'Pilot reservations closed at 04:00.'
  const t=s.battle.traffic
  if(t.main.hold===12&&t.alternate.hold===12)return 'Both passages already have pilots.'
  return ''
}

export function bookWatch(s){
  if(bookingIssue(s)||!acceptWatch(s))return false
  reservePilot(s)
  s.battle.report='Arrival watch accepted. Pilot reserved at '+s.goal.name+' · 12 s hold. Only delivery earns credit.'
  return true
}

export function filingIssue(s){
  const b=s.battle
  if(!s.single||s.result||b?.cargo?.state!=='Diverted'||b.withdrawnAt!=null||b.secured)return 'No open diversion report.'
  if(b.cargo.watchAt!=null)return 'Arrival watch requires delivery to East Quay.'
  return crewIssue(b)
}
export function fileDiversion(s){
  if(filingIssue(s))return false
  const b=s.battle
  b.support.left-=recordCost
  b.secured=b.cargo.filedAt=s.time
  b.report='Diversion filed. Return via '+s.goal.name+'. Helm unchanged.'
  return true
}
