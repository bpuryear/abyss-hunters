import test from 'node:test'
import assert from 'node:assert/strict'
import {commandReview,serviceLedger} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function survey(returned,result={reportedAt:549,suppliesAt:960}){
  return {
    seed:8,mission:'survey',events:['west-pier-replacement','morrow-window'],
    portReport:{mission:'free',responder:'none',at:900,time:1300,reliefAvailable:false},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:returned?{time:1800,...result}:undefined,
    ending:{location:returned?'port':'sea',...result}
  }
}

test('Survey credit follows transmission and only delivered supplies earn a West Pier assist',()=>{
  for(const returned of [true,false]){
    const c=survey(returned)
    const {assigned,completed,assisted,followupAssists}=serviceLedger(c)
    assert.deepEqual([assigned,completed,assisted,followupAssists],[1,1,0,Number(returned)])
    const review=commandReview(c)
    assert.match(review,/06:09:09 · Sable sent Morrow the weather report.*06:16:00 · West Pier supplies aboard/)
    assert.match(review,returned?/Delivered to Faslane. One West Pier assist credited/:/Still aboard at ceasefire. No delivery credited/)
    const history=serviceHistory(c),stories=finalHeadlines(c)
    assert.deepEqual(history.filter(e=>e.patrol===2).map(e=>e.title),['Weather report sent'])
    assert.ok(!history.some(e=>e.title==='Pier pickup closed'))
    assert.ok(stories.some(s=>s.title==='Morrow sailed'))
    const pier=stories.find(s=>s.title==='Sable collects pier supplies')
    const pickup=history[pier.index]
    assert.deepEqual([pickup.place,pickup.second,pickup.source],['West Pier',86400+960,'HMS Sable'])
    assert.match(pier.detail,returned?/delivered West Pier supplies/:/remained aboard/)
    const status=history.find(e=>e.second===86400+(returned?1800:2700)&&e.source===(returned?'HMS Sable':'Elsewhere'))
    assert.match(status.detail,returned?/One West Pier assist credited/:/West Pier supplies.*No delivery credited/)
  }
})

test('Port record credits the follow-up before ceasefire and requires both actions',()=>{
  const c=survey(true)
  delete c.ending
  c.calendar='1984-06-19T06:30:00Z'
  assert.equal(serviceLedger(c).followupAssists,1)
  assert.match(commandReview(c),/One West Pier assist credited/)
  for(const result of [{reportedAt:549},{reportedAt:null,suppliesAt:960}]){
    const other=survey(true,result)
    assert.equal(serviceLedger(other).followupAssists,0)
    assert.ok(!finalHeadlines(other).some(s=>s.title==='Sable collects pier supplies'))
    assert.doesNotMatch(commandReview(other),/West Pier assist/)
  }
})
