import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {reviewFrame,bindReview,holdLosses,outcomeLine,singleTitle,reviewMarkup} from './review.js'

function readLog(t,frames){
  const prior=globalThis.document
  const element=()=>({
    setAttribute(k,v){this[k]=v},
    replaceChildren(...children){this.children=children}
  })
  t.after(()=>{if(prior)globalThis.document=prior;else delete globalThis.document})
  globalThis.document={createElement:element}
  const nodes={}
  bindReview({querySelector:key=>nodes[key]??=element()},frames)
  return ['#reviewLog','#reviewReadout'].flatMap(k=>nodes[k].children.map(el=>el.textContent)).join(' ')
}

for(const outer of [false,true])test('Regional review keeps convoy events at West exit even when returning via '+(outer?'West':'East'),t=>{
  const s=startEncounter(1987,outer,0,true,'ocean166-2','manual')
  const first=reviewFrame(s)
  const frames=[first,{...first,time:1,outerTraffic:'Bergen'},{...first,time:2}]
  const text=[reviewMarkup(s,frames).replace(/<[^>]+>/g," "),readLog(t,frames),outcomeLine(s,frames)].join(' ')
  assert.match(text,/Bergen entering West exit/)
  assert.match(text,/Convoy traffic clear of West exit/)
  assert.match(text,outer?/West exit · Objective incomplete/:/East exit · Objective incomplete/)
  assert.doesNotMatch(text,/Outer reach|passage|hold locked/i)
  const late={...first,secure:1,time:2,passage:'54 m outside'}
  assert.match(outcomeLine(s,[late]),new RegExp('54 m outside the '+s.goal.name))
})

test('Review distinguishes traffic interruption from a closed exit and names the exit in legacy patrols',()=>{
  for(const version of [165,166]){
    const f=reviewFrame(startEncounter(1987,true,0,true,'ocean'+version+'-2','manual'))
    const detail=trafficClosed=>holdLosses([{...f,hold:2},{...f,time:1,passage:'Closed',trafficClosed,outerTraffic:'Bergen'}])[0].detail
    assert.match(detail(true),/Bergen in West exit/)
    assert.match(detail(false),version===166?/West exit closed/:/Exit closed/)
  }
})

test('single debrief separates final costs from the optional chronology',()=>{
  const s=startEncounter(1987,true,0,true,'ocean166-2','manual')
  s.repairs=4
  s.battle.support.left=39
  s.hull=.004
  const [sheet,review]=reviewMarkup(s,[reviewFrame(s)],'West exit','Restart').split('<details id="singleReview">')
  assert.match(sheet,/id="reason".*Patrol cost.*&lt;0.01%.*Repair kits left.*>4<.*00:39.*Confirmed.*Campaign.*Unchanged.*Restart/s)
  assert.doesNotMatch(sheet,/reviewChart|retryMoment|reviewLog/)
  assert.match(review,/reviewChart.*reviewLog.*reviewTime.*id="retryMoment" disabled/s)
})

test('a closed exit does not imply that a hold was interrupted',()=>{
  const s=startEncounter(1987,true,0,true,'ocean166-2','manual')
  const f={...reviewFrame(s),secure:180,passage:'Closed'}
  assert.match(outcomeLine(s,[f]),/West exit was closed when time ran out\.$/)
})

test('the title distinguishes a lost boat from missed orders and a return without credit',()=>{
  const s={hull:0,time:185,battle:{duty:{}},result:'loss'}
  assert.equal(singleTitle(s),'Sable lost')
  s.hull=38
  assert.equal(singleTitle(s),'Orders missed')
  s.battle.duty.returned=true
  assert.equal(singleTitle(s),'Sable returned')
})
