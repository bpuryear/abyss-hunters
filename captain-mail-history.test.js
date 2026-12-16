import test from 'node:test'
import assert from 'node:assert/strict'
import {commandReview,serviceLedger} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function record(collectedAt,returned){
  return {
    mission:'explore',events:['lark-sailing'],
    portReport:{mission:'ferry',responder:'Sable',at:800,time:1400,reliefAvailable:true},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:returned?{time:1800,collectedAt}:undefined,
    ending:{collectedAt,location:returned?'port':'sea'}
  }
}

test('Free patrol mail links to the transfer and earns an assist only on delivery',()=>{
  for(const returned of [false,true]){
    const c=record(900,returned)
    const history=serviceHistory(c)
    const {assigned,completed,assisted}=serviceLedger(c)
    assert.deepEqual([assigned,completed,assisted],[1,1,Number(returned)])
    const review=commandReview(c)
    assert.match(review,/06:15.*island mail from Lark on free patrol/)
    assert.match(review,returned?/Patrol 2 free patrol assist/:/No delivery credited/)
    assert.ok(!history.some(e=>e.title==='Mail pickup closed'))
    const pickup=history.find(e=>e.title==='Cargo aboard')
    assert.deepEqual([pickup.second,pickup.place],[86400+900,'Lark'])
    assert.deepEqual(history.filter(e=>e.patrol===2).map(e=>e.title),[returned?'Return to Faslane':'Reykjavík accord'])
    const story=finalHeadlines(c).at(-1)
    assert.equal(story.title,returned?'Sable delivers island mail':'Sable collects island mail')
    assert.equal(history[story.index].title,returned?'Return to Faslane':'Cargo aboard')
    if(returned){
      delete c.ending
      c.calendar='1984-06-19T06:30:00Z'
      assert.match(commandReview(c),/Delivered to Faslane on return/)
      assert.equal(serviceHistory(c).find(e=>e.patrol===2).title,'Return to Faslane')
    }
  }
})

test('Passing up mail leaves the free patrol departure link and unassigned closure',()=>{
  const c=record(null,true)
  assert.equal(serviceLedger(c).assisted,0)
  assert.match(commandReview(c),/No pickup assigned/)
  const history=serviceHistory(c)
  assert.equal(history.find(e=>e.patrol===2).title,'Second departure')
  assert.equal(history[finalHeadlines(c).at(-1).index].title,'Mail pickup closed')
})
