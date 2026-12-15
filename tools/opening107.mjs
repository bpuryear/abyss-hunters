// Evaluate the actual seeded schedule and the original Outer alternative.
// No forced schedule changes. One 16 kn restart on Bergen release.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {slotEstimate} from '../slot-offer.js'

const pairs=JSON.parse(readFileSync(process.argv[2],'utf8'))
const margin=x=>x.finish?x.close-x.finish:-Infinity
const score={departures:0,initialOuter:0,initialNorthStay:0,initialNorthSwitch:0,initialNorthReview:0,followBothDisplays:0,best:0,changesAfterLeadingNorth:[],losses:[],rows:[]}
for(const row of pairs.rows){
  const s=startEncounter(row.seed,false,0,true,'exchange','auto')
  while(s.time<60)step(s)
  const lead=margin(slotEstimate(s,false))>=margin(slotEstimate(s,true))
  const early=structuredClone(s)
  assert.ok(order(early,'outerSlot'))
  while(!early.result){
    if(early.time===early.battle.secured)order(early,'speed',16)
    step(early)
  }
  assert.ok(order(s,'northSlot'))
  while(s.time<120)step(s)
  const schedule=s.deadline===885?'northEarly':'outerEarly'
  const stay=margin(slotEstimate(s,false))>=margin(slotEstimate(s,true))
  const {north,outer}=row[schedule]
  const switched=(stay?north:outer)>0
  const earlyWon=early.result==='win'
  score.departures++
  score.initialOuter+=earlyWon
  score.initialNorthStay+=north>0
  score.initialNorthSwitch+=outer>0
  score.initialNorthReview+=switched
  score.followBothDisplays+=lead?switched:earlyWon
  score.best+=earlyWon||north>0||outer>0
  if(lead&&north<0&&outer>0)score.changesAfterLeadingNorth.push(row.seed)
  if(!(lead?switched:earlyWon))score.losses.push(row.seed)
  score.rows.push({seed:row.seed,schedule,lead:lead?'north':'outer',earlyOuter:earlyWon?early.time:-early.time,north,outer})
}
console.log(JSON.stringify(score,null,2))
