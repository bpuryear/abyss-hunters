// From the repository root run node tools/parity42.mjs > parity42.json.
// Repeat the routes41 policy unchanged for both routes and both layouts.
// Each seed gets two independent games. No state is edited between ticks.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {assignWatch,respond} from '../combat-watch.js'

function finishTime(mode,seed,outer){
  const s=startEncounter(seed,outer,0,true,mode),b=s.battle
  assert.ok(b.bluewater,mode+' missing open ocean geometry')
  assert.equal(b.traffic.diverted,outer)
  assert.ok(assignWatch(s,'patch'))
  if(!b.guided)order(s,'guide')
  assert.ok(order(s,'fire'))
  while(!s.result){
    step(s)
    respond(s)
    if(!b.pending&&b.ammo===5&&!s.result)assert.ok(order(s,'fire'))
    assert.ok(s.time<=s.deadline)
  }
  return s.result==='win'?s.time:null
}

function compare(mode,first,last){
  const count=last-first+1
  const wins={north:0,outer:0}
  const exclusive={north:[],outer:[]},bothLossSeeds=[]
  const fasterWhenBothWin={north:0,outer:0,tied:0}
  let bothWon=0
  for(let seed=first;seed<=last;seed++){
    const north=finishTime(mode,seed,false),outer=finishTime(mode,seed,true)
    if(north!==null)wins.north++
    if(outer!==null)wins.outer++
    if(north===null&&outer===null)bothLossSeeds.push(seed)
    else if(north===null)exclusive.outer.push(seed)
    else if(outer===null)exclusive.north.push(seed)
    else{
      bothWon++
      fasterWhenBothWin[north===outer?'tied':north<outer?'north':'outer']++
    }
  }
  const exclusiveWins={north:exclusive.north.length,outer:exclusive.outer.length}
  const bothLost=bothLossSeeds.length
  assert.equal(bothWon+exclusiveWins.north+exclusiveWins.outer+bothLost,count)
  return {mode,first,last,seedCount:count,games:2*count,wins,bothWon,exclusiveWins,bothLost,
    fasterWhenBothWin,
    firstSuccessfulFinish:{
      north:fasterWhenBothWin.north+exclusiveWins.north,
      outer:fasterWhenBothWin.outer+exclusiveWins.outer,
      tied:fasterWhenBothWin.tied,neither:bothLost
    },
    exclusiveSeeds:exclusive,bothLossSeeds}
}

const evaluate=mode=>({initial:compare(mode,1,256),holdout:compare(mode,257,512)})
console.log(JSON.stringify({
  policy:'routes41, Standard crew, guided helm and one automatic patch',
  comparison:'First successful finish includes exclusive wins. Faster when both win excludes them.',
  baseline:evaluate('ocean41'),revised:evaluate('ocean')
},null,2))
