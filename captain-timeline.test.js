import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaignHistory,serviceHistory} from './captain-timeline.js'
import {loadCaptain,stayCaptain,endCaptain} from './captain-save.js'

const {cases}=JSON.parse(readFileSync(new URL('./docs/evidence/service-ledger/report.json',import.meta.url)))
const career=raw=>loadCaptain({getItem:()=>raw}).career
const saved=id=>career(cases.find(c=>c.id===id).ending)

for(const {id,ending,first} of cases){
  test('Replay saved decisions in order and exclude the discarded future · '+id,()=>{
    const c=career(ending),before=structuredClone(c)
    const history=campaignHistory(c)
    assert.deepEqual(history.map(e=>e.second),history.map(e=>e.second).sort((a,b)=>a-b))
    assert.equal(history[0].second,0)
    assert.equal(history.at(-1).second,89100)
    assert.deepEqual(history.filter(e=>e.source==='Elsewhere').map(e=>e.second),[1200,88200,88500,89100])
    assert.equal(history.filter(e=>e.title==='Return to Faslane').length,c.secondReport?2:1)
    assert.equal(history.filter(e=>e.place==='Morrow').length,2)
    for(const event of history){
      assert.equal(event.east,event.second>=88200&&event.second<88500?'closed':'normal')
      assert.equal(event.haven,event.second>=1200?'closed':'normal')
    }
    assert.deepEqual(c,before)
    assert.deepEqual(campaignHistory(career(first)),[])
  })
}

test('Sable stays while Lark sails. Same-time decisions remain distinct.',()=>{
  const h=campaignHistory(saved('C'))
  assert.deepEqual(h.filter(e=>e.second===86400).map(e=>e.title),['Island mail sailed','Stayed at Faslane'])
  assert.equal(h.filter(e=>e.title.includes('departure')).length,1)
})

test('Pickup alone leaves mail aboard and the pier return delivers',()=>{
  const sea=campaignHistory(saved('B')),port=campaignHistory(saved('A'))
  assert.match(sea.at(-1).detail,/undelivered/)
  assert.equal(sea.find(e=>e.title==='Cargo aboard').second,86400+447)
  assert.match(port.find(e=>e.second===86400+1764).detail,/delivered the pier supplies/)
})

test('A free second day invents no pickup and a missing relief boat never sails',()=>{
  const c=saved('D')
  c.mission='explore'
  c.portReport={mission:'free',responder:'none',reliefAvailable:false,time:1200,at:900}
  const history=campaignHistory(c)
  assert.ok(history.some(e=>e.place==='West Sound'))
  assert.ok(history.every(e=>e.source!=='Lark'&&e.title!=='Cargo aboard'))
  assert.deepEqual(history.filter(e=>e.second===1200).map(e=>e.source),['Elsewhere','HMS Sable'])
})

test('The closure reports whether Sable was away without inventing an exit choice',()=>{
  const status=c=>campaignHistory(c).find(e=>e.second===88200).detail
  assert.match(status(saved('B')),/at sea/)
  assert.match(status(saved('C')),/in Faslane/)
  const c=saved('A')
  assert.match(status(c),/in Faslane/)
  c.secondReport.time=1801
  assert.match(status(c),/at sea/)
})

test('The ferry reported no relief before the storm, without blaming a free patrol',()=>{
  let {port}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-survey/report.json',import.meta.url)))
  const store={getItem:()=>port,setItem:(_,v)=>{port=v}}
  const wait=stayCaptain(career(port),port,store)
  assert.ok(wait.ok)
  assert.ok(endCaptain(wait.career,null,wait.raw,store).ok)
  const history=campaignHistory(career(port))
  const atDeadline=history.filter(e=>e.second===900)
  assert.equal(atDeadline.length,1)
  const [notice]=atDeadline
  assert.equal(notice.source,'Morrow')
  assert.equal(notice.place,'Morrow')
  assert.equal(notice.haven,'normal')
  assert.equal(notice.title,'No relief vessel available')
  assert.match(notice.detail,/Passengers still waiting aboard the ferry Morrow at Linden Roads/)
  assert.doesNotMatch(notice.detail,/missed|failed|storm/i)
  assert.equal(history.findIndex(e=>e.second===1200),history.indexOf(notice)+1)
})

test('Returning before the ferry deadline leaves no recorded no-relief event',()=>{
  const c=saved('D')
  c.portReport={mission:'ferry',responder:'none',at:null,reliefAvailable:false,time:899}
  const history=campaignHistory(c)
  assert.ok(history.every(e=>e.second!==900&&e.second!==null&&e.title!=='No relief vessel available'))
})

function links(c){
  const history=serviceHistory(c)
  const targets=history.filter(e=>e.patrol)
  assert.deepEqual(targets.map(e=>e.patrol),targets.length===1?[1]:[1,2])
  return targets
}

test('Patrol links follow the responder, then delivery or the end of the voyage',()=>{
  for(const {first,second,ending} of cases){
    const a=career(first),c=career(ending)
    const early=serviceHistory(a)
    assert.equal(early.at(-1).second,a.portReport.time)
    assert.ok(!early.some(e=>e.second>=86400))
    const [transfer]=links(a)
    assert.equal(transfer.second,a.portReport.at)
    assert.equal(transfer.title,a.portReport.responder==='Sable'?'Passengers aboard':'Lark covered the ferry')
    const [same,job]=links(c)
    assert.deepEqual(transfer,same)
    if(c.stayed)assert.equal(job,undefined)
    else if(second){
      const inPort=career(second)
      assert.equal(job.title,'Return to Faslane')
      assert.equal(job.second,86400+c.secondReport.time)
      assert.deepEqual(links(inPort)[1],job)
      assert.equal(serviceHistory(inPort).at(-1).second,job.second)
      assert.ok(!serviceHistory(inPort).some(e=>e.title==='Reykjavík accord'))
    }else{
      assert.equal(job.title,'Reykjavík accord')
      assert.match(job.detail,c.ending.collectedAt?/undelivered/:/without collecting/)
    }
  }
})

test('One morning can have multiple reports. Free patrol links to Sable’s decision.',()=>{
  const {runs}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-passage/comparison.json',import.meta.url)))
  for(const {choice,raw} of runs){
    const c=career(raw),[first,second]=links(c)
    assert.equal(first.title,'No relief vessel available')
    assert.equal(first.second,900)
    assert.equal(second?.title,({sent:'Weather report sent',missed:'Survey window closed',
      replacement:'Reykjavík accord',explore:'Second departure'})[choice])
    if(choice==='explore'){
      assert.equal(second.second,86400)
      assert.equal(second.source,'HMS Sable')
    }
  }
})

test('An early port record cannot reveal the next storm, sailing or missed survey',()=>{
  const c=career(cases[0].first)
  Object.assign(c.portReport,{responder:'none',at:null,time:899})
  assert.deepEqual(serviceHistory(c).map(e=>e.title),['First departure','Return to Faslane'])
  assert.equal(links(c)[0].second,899)
  const {runs}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-passage/comparison.json',import.meta.url)))
  const survey=career(runs.find(r=>r.choice==='sent').raw)
  delete survey.ending
  survey.secondReport={reportedAt:549,time:1199}
  assert.equal(links(survey)[1].second,86400+549)
  assert.equal(serviceHistory(survey).at(-1).second,86400+1199)
  survey.secondReport.reportedAt=null
  assert.equal(links(survey)[1].title,'Return to Faslane')
  survey.secondReport.time=1200
  assert.equal(links(survey)[1].title,'Survey window closed')
})
