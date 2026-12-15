import {addReport} from './watch-stamps.js'
import {setWater} from './integrity.js'

// Rhythm data is retained only to reconstruct legacy journals.
export const cards=[
  {name:'Drift',color:'#8cdecb'},
  {name:'Echo',color:'#ffd089'},
  {name:'Tide',color:'#9bc9ff'}
]
export function newWake(){
  return {stock:[3,2,1],card:0,run:null,last:''}
}
export function pulse(s){
  const run=s.battle.wake?.run
  if(!run||s.battle.wake.automatic)return
  const elapsed=s.time-run.start,index=Math.floor(elapsed/run.span)
  if(index<0||index>=3)return
  const offset=elapsed%run.span,start=run.windows[index]
  return {index,offset,start,open:offset>=start&&offset<start+2,played:run.notes[index]!==null}
}
export function wakeOrder(s,key,value){
  const wake=s.battle?.wake
  if(!wake||s.result)return false
  if(key==='card'){
    if(wake.run||!Number.isInteger(value)||!(wake.stock[value]>0))return false
    wake.card=value
    return true
  }
  const p=pulse(s)
  if(key!=='beat'||value!==null||!p||p.played)return false
  wake.run.notes[p.index]=p.open
  return true
}
// Three cinematic sweeps. Freeze the pacing tier for the whole scene.
export function beginWake(s,contact){
  const b=s.battle,w=b.wake
  if(!w)return
  const card=w.card
  const distance=contact?Math.hypot(contact.x-s.x,contact.y-s.y):0
  const span=distance<3500?6:distance<4250?8:distance<5000?10:12
  if(contact)b.pending=s.time+span*3
  w.stock[card]--
  if(w.automatic){
    w.run={card,span,start:s.time}
  }else{
    const windows=[0,1,2].map(i=>1+(((s.seed>>>i)+s.time+card+i)%(span-3)))
    w.run={card,span,windows,start:s.time,notes:[null,null,null]}
  }
  // Freeze public chart artwork when the scene starts. Replaying an input
  // journal reproduces these anchors without saving any rendered frames.
  if(contact)w.run.anchors=[{x:s.x,y:s.y},{x:contact.x,y:contact.y}]
  w.last=''
  if(!w.stock[card])w.card=Math.max(0,w.stock.findIndex(n=>n>0))
}
export function finishWake(s){
  const b=s.battle,w=b.wake
  if(!w?.run)return 1
  if(w.automatic){
    w.last=cards[w.run.card].name
    w.lastAt=s.time
    w.run=null
    return 1
  }
  const {card,notes}=w.run
  const n=notes.filter(Boolean).length
  let reward='No bonus',stages=1
  if(card===0&&n){
    b.support.left+=5*n
    reward='+'+5*n+'s support'
  }else if(card===1){
    stages=Math.max(0,n-1)
    reward=['Lost contact','Track held','Full lock'][stages]
  }else if(card===2&&n){
    const before=b.own.water
    setWater(b.own,Math.max(0,before-60*n))
    reward=(before-b.own.water)+' water removed'
  }
  w.last=cards[card].name+' · '+n+'/3 · '+reward
  w.lastAt=s.time
  // Practice reuses only the completed rhythm, without live notes or chart data.
  w.lastPattern={span:w.run.span,windows:w.run.windows.slice()}
  w.run=null
  addReport(s,w.last)
  return stages
}
