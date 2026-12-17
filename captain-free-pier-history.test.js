import test from 'node:test'
import assert from 'node:assert/strict'
import {commandReview,serviceLedger} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function record(returned,collectedAt=1200){
  return {
    seed:7,mission:'explore',events:['west-pier-replacement','west-pier-volunteer'],
    portReport:{mission:'free',responder:'Lark',at:900,time:1300,reliefAvailable:true},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:returned?{time:1800,collectedAt}:undefined,
    ending:{location:returned?'port':'sea',collectedAt}
  }
}

test('Voluntary West Pier cargo earns one free patrol assist only on delivery',()=>{
  for(const returned of [true,false]){
    const c=record(returned)
    const {assigned,completed,assisted,followupAssists}=serviceLedger(c)
    assert.deepEqual([assigned,completed,assisted,followupAssists],[0,0,Number(returned),0])
    const review=commandReview(c)
    assert.match(review,/06:20:00 · Sable took supplies from West Pier on free patrol/)
    assert.match(review,returned?/Patrol 2 free patrol assist/:/No delivery credited/)
    assert.doesNotMatch(review,/West Pier assist/)
    const history=serviceHistory(c)
    assert.ok(!history.some(e=>e.title==='Pier pickup closed'))
    const pickup=history.find(e=>e.title==='Cargo aboard')
    assert.deepEqual([pickup.second,pickup.place],[86400+1200,'West Pier'])
    const links=history.filter(e=>e.patrol===2)
    assert.deepEqual(links.map(e=>e.title),[returned?'Return to Faslane':'Reykjavík accord'])
    assert.match(links[0].detail,returned?/One free patrol assist credited/:/pier supplies aboard. No delivery credited/)
    const story=finalHeadlines(c).at(-1)
    assert.equal(story.title,returned?'Sable delivers pier supplies':'Sable collects pier supplies')
    assert.equal(history[story.index],returned?links[0]:pickup)
    assert.match(story.detail,returned?/West Pier supplies.*free patrol/:/No delivery was credited/)
    if(returned){
      delete c.ending
      c.calendar='1984-06-19T06:30:00Z'
      assert.match(commandReview(c),/Delivered to Faslane on return/)
      assert.equal(serviceLedger(c).assisted,1)
      assert.equal(serviceHistory(c).find(e=>e.patrol===2).title,'Return to Faslane')
    }
  }
})

test('Passing West Pier preserves the departure link and the unassigned closure',()=>{
  for(const returned of [true,false]){
    const c=record(returned,null)
    const history=serviceHistory(c)
    assert.equal(serviceLedger(c).assisted,0)
    assert.match(commandReview(c),/No pickup assigned/)
    assert.deepEqual(history.filter(e=>e.patrol===2).map(e=>e.title),['Second departure'])
    const story=finalHeadlines(c).at(-1)
    assert.equal(history[story.index].title,'Pier pickup closed')
    assert.match(story.detail,/optional on free patrol.*supplies at West Pier/)
  }
})

test('Pier closure respects return time and the original offer',()=>{
  const c=record(true,null)
  delete c.ending
  c.secondReport.time=1199
  assert.match(commandReview(c),/Returned before the optional pickup closed/)
  assert.doesNotMatch(commandReview(c),/06:20 UTC/)
  assert.ok(!serviceHistory(c).some(e=>e.title==='Pier pickup closed'))
  c.secondReport.time=1200
  assert.match(commandReview(c),/Optional pickup closed at 06:20 UTC.*supplies at West Pier/)
  assert.equal(serviceHistory(c).filter(e=>e.title==='Pier pickup closed').length,1)
  c.events=['west-pier-replacement']
  assert.doesNotMatch(commandReview(c),/optional pickup/i)
  assert.match(serviceHistory(c).find(e=>e.title==='Pier pickup closed').detail,/did not take this assignment/)
})
