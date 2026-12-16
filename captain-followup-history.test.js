import test from 'node:test'
import assert from 'node:assert/strict'
import {commandReview,serviceLedger} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function recovery(returned,suppliesAt=1200){
  const cargo={collectedAt:1080,suppliesAt}
  return {
    seed:10,mission:'recovery',events:['west-pier-replacement','recorder-window'],
    portReport:{mission:'free',responder:'Lark',at:900,time:1300,reliefAvailable:true},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:returned?{time:1800,...cargo}:undefined,
    ending:{location:returned?'port':'sea',...cargo}
  }
}

test('West Pier follow-up replaces the closure and preserves a single patrol credit link',()=>{
  for(const returned of [true,false]){
    const c=recovery(returned)
    const history=serviceHistory(c),stories=finalHeadlines(c)
    assert.equal(stories.length,5)
    assert.equal(new Set(stories.map(s=>s.index)).size,5)
    assert.ok(!history.some(e=>['Pier pickup closed','Recorder signal lost'].includes(e.title)))
    const [pier,recorder]=stories.slice(-2)
    const pickup=history[pier.index]
    assert.deepEqual([pickup.place,pickup.second,pickup.source],['West Pier',86400+1200,'HMS Sable'])
    assert.match(pier.detail,returned?/delivered West Pier supplies/:/remained aboard/)
    assert.equal(history[recorder.index].title,returned?'Return to Faslane':'Recorder aboard')
    const links=history.filter(e=>e.patrol===2)
    assert.deepEqual(links.map(e=>e.title),[returned?'Return to Faslane':'Reykjavík accord'])
    assert.match(links[0].detail,/recorder and West Pier supplies/)
    const {completed,assigned,assisted,followupAssists}=serviceLedger(c)
    assert.equal(followupAssists,Number(returned))
    assert.deepEqual([completed,assigned,assisted],[Number(returned),1,0])
    const review=commandReview(c)
    assert.equal(pier.detail.includes('West Pier assist'),returned)
    assert.equal(review.includes('West Pier assist'),returned)
    assert.match(review,/06:18:00 · Weather recorder aboard.*06:20:00 · West Pier supplies aboard/)
    assert.match(review,returned?/Both delivered to Faslane/:/Both still aboard at ceasefire. No delivery credited/)
  }
})

test('Pre-accord port record orders simultaneous pickups before the delivery',()=>{
  const c=recovery(true,1080)
  delete c.ending
  c.calendar='1984-06-19T06:30:00Z'
  const events=serviceHistory(c).filter(e=>e.second>=86400+1080&&e.source==='HMS Sable')
  assert.deepEqual(events.map(e=>e.place),['Recorder','West Pier','Faslane'])
  assert.match(events[2].detail,/delivered the weather recorder and West Pier supplies/)
  assert.match(commandReview(c),/Both delivered to Faslane/)
  assert.equal(serviceLedger(c).followupAssists,1)
})

test('A follow-up needs both deliveries on recovery and stays separate from free patrol service',()=>{
  const c=recovery(true)
  c.portReport.responder='Sable'
  const {assisted,followupAssists,completed}=serviceLedger(c)
  assert.deepEqual([assisted,followupAssists,completed],[1,1,1])
  for(const field of ['collectedAt','suppliesAt']){
    const incomplete=structuredClone(c)
    delete incomplete.secondReport[field]
    assert.equal(serviceLedger(incomplete).followupAssists,0)
  }
  assert.equal(serviceLedger({...c,mission:'replacement'}).followupAssists,0)
})
