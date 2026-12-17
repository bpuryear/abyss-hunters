import test from 'node:test'
import assert from 'node:assert/strict'
import {volunteerPierWindow,lindenSecond,morrowWindow} from './captain-calendar.js'
import {commandReview,serviceLedger} from './captain-review.js'
import {serviceHistory,finalHeadlines} from './captain-timeline.js'

function survey(voluntary,returned,result={reportedAt:549,suppliesAt:960}){
  const events=['west-pier-replacement',morrowWindow]
  if(voluntary){
    events.push(lindenSecond,volunteerPierWindow)
    result={volunteeredAt:480,...result}
  }
  return {
    seed:8,mission:voluntary?'explore':'survey',events,
    portReport:{mission:'free',responder:'none',at:900,time:1300,reliefAvailable:false},
    departure:'1984-06-19T06:00:00Z',calendar:'1984-06-19T06:45:00Z',
    secondReport:returned?{time:1800,...result}:undefined,
    ending:{location:returned?'port':'sea',...result}
  }
}

for(const voluntary of [false,true])test((voluntary?'Volunteer':'Assigned')+' survey credit follows transmission and only delivered supplies earn a West Pier assist',()=>{
  for(const returned of [true,false]){
    const c=survey(voluntary,returned)
    const {assigned,completed,assisted,followupAssists}=serviceLedger(c)
    assert.deepEqual([assigned,completed,assisted,followupAssists],[Number(!voluntary),Number(!voluntary),Number(voluntary),Number(returned)])
    const review=commandReview(c)
    assert.match(review,voluntary?/06:09:09 · Sable sent the weather report. Assist credited on transmission/:/06:09:09 · Sable sent Morrow the weather report/)
    assert.match(review,/06:16:00 · West Pier supplies aboard/)
    assert.match(review,returned?/Delivered to Faslane. One West Pier assist credited/:/Still aboard at ceasefire. No delivery credited/)
    const history=serviceHistory(c),stories=finalHeadlines(c)
    assert.deepEqual(history.filter(e=>e.patrol===2).map(e=>e.title),['Weather report sent'])
    if(voluntary){
      assert.equal(history.find(e=>e.title==='Volunteered for the survey').second,86400+480)
      assert.match(history.find(e=>e.title==='Weather report sent').detail,/free patrol. One assist credited/)
    }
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

for(const voluntary of [false,true])test((voluntary?'Volunteer':'Assigned')+' · Port record credits the follow-up before ceasefire and requires both actions',()=>{
  const c=survey(voluntary,true)
  delete c.ending
  c.calendar='1984-06-19T06:30:00Z'
  assert.equal(serviceLedger(c).followupAssists,1)
  assert.match(commandReview(c),/One West Pier assist credited/)
  for(const result of [{reportedAt:549},{reportedAt:null,suppliesAt:960}]){
    const other=survey(voluntary,true,result)
    assert.equal(serviceLedger(other).followupAssists,0)
    assert.ok(!finalHeadlines(other).some(s=>s.title==='Sable collects pier supplies'))
    assert.doesNotMatch(commandReview(other),/West Pier assist/)
  }
})
