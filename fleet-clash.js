import {clock} from './operations.js'
import {finishWake} from './resonance.js'
import {breach,condition} from './integrity.js'

// A three-way arcade round. Use public game tokens and the simulation
// clock only. The presentation consumes the result without advancing it.
export function beginClash(s){
  const b=s.battle
  const ship=s.contacts.find(v=>v.id==='C05')
  Object.assign(ship,{id:'Iowa',name:'Iowa',role:'Rival battleship'})
  b.clash={next:8,turn:0,inFlight:false,opponent:null,flash:-100}
  b.report='Fleet clash · Iowa challenges Sable and Tern. Hunt Petrel.'
  s.log[s.log.length-1]=b.report
  s.depth=s.targetDepth=0
}

export function advanceClash(s,log,report,finish,random){
  const b=s.battle,round=b.clash
  if(s.time!==round.next)return
  const ship=s.contacts.find(v=>v.id==='Iowa')
  const rival=s.contacts.find(v=>v.id==='C06')
  const ready=ship&&ship.loss<2
  const afloat=rival&&rival.loss<2
  if(!round.opponent){
    if(!ready)return
    // Alternate the spotlight when both participants are in play.
    const player=s.depth===0
    if(!player&&!afloat){
      round.next+=4
      return
    }
    round.opponent=player&&(!afloat||round.turn%2===0)?'Sable':'Tern'
    round.poseAt=s.time
    round.side=round.opponent==='Sable'?1:-1
    round.next+=4
    log(s,report,'Iowa challenges '+round.opponent+' · Fire at '+clock(round.next)+'.','click')
    return
  }
  const target=round.opponent
  const present=target==='Sable'?s.depth===0:afloat
  if(!round.inFlight){
    if(ready&&present){
      round.inFlight=true
      round.flash=s.time
      round.next+=3
      log(s,report,'Iowa fires at '+target+'.','clash')
      return
    }
    log(s,report,'Iowa stands down.','click')
  }else if(!present){
    log(s,report,'Iowa missed '+target+'.','click')
  }else if(target==='Sable'){
    b.lastOwn=s.time
    log(s,report,'Iowa hit Sable. '+breach(b.own,random(s)),'breach')
    if(condition(b.own).lost){
      s.hull=0
      return finish(s,'loss','Sable foundered.')
    }
  }else{
    rival.hit=s.time
    rival.loss++
    rival.speed=rival.loss===2?0:rival.speed*.5
    // A pending player action cannot give a lost ship a second impact
    // timestamp. End its camera sequence without rewinding the sinking pose.
    const cancel=rival.loss===2&&b.committed===rival.id
    if(cancel){
      finishWake(s)
      b.wake.missed=true
      b.committed=null
      b.pending=0
    }
    log(s,report,'Iowa hit Tern · '+(rival.loss===2?'Lost.':'Damaged.')+
      (cancel?' Outstanding action ended.':''),'impact')
  }
  round.inFlight=false
  round.turn++
  round.next+=28
  round.opponent=null
}
