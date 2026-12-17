import test from 'node:test'
import assert from 'node:assert/strict'
import {commandReview,serviceLedger,portUpdate} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function record(mission,collectedAt,time){
  return {
    seed:10,mission,events:['west-pier-replacement','recorder-window'],
    portReport:{mission:'free',responder:'Lark',at:900,time:1300,reliefAvailable:true},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:time?{time,collectedAt}:undefined,
    ending:{collectedAt,location:time?'port':'sea'}
  }
}

function links(c){
  const history=serviceHistory(c),stories=finalHeadlines(c)
  assert.equal(stories.length,5)
  assert.equal(new Set(stories.map(s=>s.index)).size,5)
  const assignments=history.filter(e=>e.patrol===2)
  assert.equal(assignments.length,c.stayed?0:1)
  return {assignment:assignments[0],pier:history[stories[3].index],recorder:history[stories[4].index]}
}

test('Recorder aboard on the last tick earns one assignment only after returning',()=>{
  for(const time of [null,1800]){
    const c=record('recovery',1080,time)
    const {assignment,pier,recorder}=links(c)
    assert.equal(pier.title,'Pier pickup closed')
    assert.equal(pier.patrol,undefined)
    assert.equal(assignment.title,time?'Return to Faslane':'Reykjavík accord')
    assert.equal(recorder.title,time?'Return to Faslane':'Recorder aboard')
    assert.match(commandReview(c),time?/Delivered to Faslane/:/No delivery credited/)
    const {assigned,completed,assisted}=serviceLedger(c)
    assert.deepEqual([assigned,completed,assisted],[1,time?1:0,0])
    assert.ok(!serviceHistory(c).some(e=>e.title==='Recorder signal lost'))
  }
})

test('Missed recovery links to the lost signal unless the boat returned early',()=>{
  for(const time of [null,1079,1080,1200]){
    const c=record('recovery',null,time)
    const {assignment,recorder,pier}=links(c)
    assert.equal(assignment.title,time===1079?'Return to Faslane':'Recorder signal lost')
    assert.equal(recorder.second,86400+1080)
    assert.equal(pier.second,86400+1200)
    assert.equal(serviceLedger(c).completed,0)
    if(time===1079){
      delete c.ending
      assert.ok(serviceHistory(c).every(e=>e.second<=86400+1079))
      assert.match(commandReview(c),/returned without the recorder/)
    }
  }
})

test('Declining recovery preserves supply credit, free patrol and stay decisions',()=>{
  for(const mission of ['replacement','explore','free']){
    const supply=mission==='replacement'
    const c=record(mission,supply?940:null,1600)
    if(mission==='free'){
      c.stayed=true
      delete c.secondReport
      assert.match(portUpdate(c),/Recorder signal lost at 06:18/)
    }
    const {recorder,pier}=links(c)
    assert.equal(recorder.title,'Recorder signal lost')
    assert.equal(recorder.patrol,undefined)
    assert.equal(pier.title,supply?'Return to Faslane':'Pier pickup closed')
    assert.equal(serviceLedger(c).assigned,supply?1:0)
    c.events.pop()
    assert.equal(finalHeadlines(c).length,4)
    assert.ok(serviceHistory(c).every(e=>e.place!=='Recorder'))
  }
})
