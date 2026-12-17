import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {commandReview,serviceLedger} from './captain-review.js'
import {loadCaptain} from './captain-save.js'

const {runs}=JSON.parse(readFileSync(new URL('./docs/evidence/captain-credit/report.json',import.meta.url)))
const firstReturn=run=>loadCaptain({getItem:()=>run.raw}).career

// Recorded patrol outcomes, including a relief boat and an unavailable relief.
for(const [id,assigned,completed,assisted,seaSeconds] of [
  ['A',1,1,0,3983],['B',2,2,0,2514],['C',1,1,1,3320],
  ['D',2,1,0,3129],['E',2,1,0,3129],['F',1,1,1,3817]
]){
  test('Service reconciles both returns and an earlier checkpoint · '+id,()=>{
    const run=runs.find(r=>r.id===id)
    const first=serviceLedger(firstReturn(run))
    const end=serviceLedger(run.final)
    assert.deepEqual(end,{entries:[...first.entries,{assigned:true,helped:true,seconds:run.final.secondReport.time}],
      assigned,completed,assisted,followupAssists:0,seaSeconds,commandSeconds:89100,returns:2})
    assert.equal(first.returns,1)
    assert.equal(first.commandSeconds,first.seaSeconds)
    assert.equal(first.assigned,assigned-1)
    assert.equal(first.completed,completed-1)
    assert.equal(first.assisted,assisted)
    assert.deepEqual(serviceLedger(firstReturn(run)),first)
  })
}

test('Cargo still aboard counts sea time and earns no delivery',()=>{
  const {secondReport,...career}=runs.find(r=>r.id==='B').final
  const ledger=serviceLedger({...career,ending:{location:'sea',collectedAt:secondReport.collectedAt}})
  assert.equal(ledger.seaSeconds,1247+2700)
  assert.equal(ledger.returns,1)
  assert.equal(ledger.assigned,2)
  assert.equal(ledger.completed,1)
  assert.equal(ledger.assisted,0)
})

const {cases}=JSON.parse(readFileSync(new URL('./docs/evidence/service-ledger/report.json',import.meta.url)))
function review(id,stage){
  const raw=cases.find(c=>c.id===id)[stage]
  const {career}=loadCaptain({getItem:()=>raw})
  const before=structuredClone(career)
  const html=commandReview(career)
  assert.deepEqual(career,before)
  assert.match(html,/No openings for another command/)
  const links=[...html.matchAll(/data-patrol-event="(\d+)"/g)].map(m=>m[1])
  assert.deepEqual(links,career.secondReport||career.ending?.location==='sea'?['1','2']:['1'])
  return html
}

test('Same date and boat, different service including a voluntary assist',()=>{
  const helped=review('C','ending'),missed=review('D','ending')
  for(const html of [helped,missed])assert.match(html,/19 June 1984 at 06:45:00 UTC/)
  assert.match(helped,/Eligible for consideration/)
  assert.match(helped,/Qualifying service · Patrol 1 free patrol assist/)
  assert.match(missed,/Ineligible at ceasefire/)
  assert.match(missed,/New campaign/)
  assert.doesNotMatch(missed,/Qualifying service/)
})

test('Only a return earns delivery credit and restoring an earlier save removes it',()=>{
  const before=review('A','first')
  assert.match(before,/Not yet eligible/)
  assert.doesNotMatch(before,/Patrol 2|19 June 1984|New campaign/)
  assert.match(review('A','second'),/Qualifying service · Patrol 2 assignment/)
  assert.equal(review('A','first'),before)
  assert.match(review('B','ending'),/Qualifying service · Patrol 1 assignment<\/p>/)
  assert.match(review('Long','ending'),/Qualifying service · Patrol 1 assignment · Patrol 2 assignment/)
})
