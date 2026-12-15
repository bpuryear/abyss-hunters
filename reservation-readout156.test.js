import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {comparePassages,passageMarkup} from './passage-review.js'
import {convoyImpact} from './convoy-impact.js'
import {reviewFrame,bindReview} from './review.js'

function start(outer,action){
  const s=startEncounter(1,outer,2,true,'kelda155','auto')
  while(s.time<180)step(s)
  const frames=[reviewFrame(s)]
  assert.ok(order(s,action))
  while(s.time<204){
    step(s)
    frames.push(reviewFrame(s))
  }
  assert.equal(s.battle.convoy.splitAt,204)
  return {s,frames}
}

test('an unreserved Arrival watch still shows the upcoming pilot swap',()=>{
  const {s}=start(false,'arrivalWatch')
  assert.match(convoyImpact(s),/swaps holds/)
  assert.match(passageMarkup(s,comparePassages(s)),/After transfer/)
})

for(const outer of [false,true]){
  const gate=outer?'Outer reach':'North passage'
  test('reservation stays at '+gate+' across a route change and review',t=>{
    const {s,frames}=start(outer,'bookWatch')
    const notice='Pilot fixed at '+gate
    for(const held of [12,210]){
      const plan=comparePassages(s)
      assert.equal(plan.current.required,held)
      assert.equal(plan.alternate.required,held===12?210:12)
      const html=passageMarkup(s,plan)
      assert.ok(html.includes(notice))
      assert.doesNotMatch(html,/transfer|swap holds/i)
      assert.ok(convoyImpact(s).includes(notice))
      if(held===12)assert.ok(order(s,'divert'))
    }
    assert.equal(frames.filter(f=>f.booking).length,1)
    assert.equal(frames[1].booking,notice+' · '+(outer?'North 210 s · Outer 12 s':'North 12 s · Outer 210 s'))
    const element=()=>({setAttribute(){},replaceChildren(...children){this.children=children}})
    const original=globalThis.document
    t.after(()=>{if(original===undefined)delete globalThis.document;else globalThis.document=original})
    globalThis.document={createElement:element}
    const nodes={}
    bindReview({querySelector:key=>nodes[key]??=element()},frames,()=>{})
    const row=nodes['#reviewLog'].children.find(r=>r.textContent.includes(notice))
    assert.match(row.textContent,/^03:00 .*Arrival watch accepted · Support 30 → 0 s/)
    row.onclick()
    assert.equal(nodes['#retryMoment'].textContent,'Retry before orders')
  })
}
