import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaignHistory,serviceHistory} from './captain-timeline.js'
import {loadCaptain,stayCaptain,endCaptain,nextCaptain,settleCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {advanceCareer} from './captain-watch.js'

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
    assert.equal(history[0].place,c.portReport.mission==='free'?'West Sound':'Morrow')
    assert.equal(history.slice(1).filter(e=>e.place==='Morrow').length,1)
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
    }else if(c.ending.collectedAt===null){
      assert.equal(job.title,'Pier pickup closed')
      assert.match(job.detail,/accepted the assignment/)
    }else{
      assert.equal(job.title,'Reykjavík accord')
      assert.match(job.detail,/undelivered/)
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
      replacement:'Pier pickup closed',explore:'Second departure'})[choice])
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

for(const [id,deadline,title] of [['B',900,'Mail pickup closed'],['D',1200,'Pier pickup closed']]){
  test(title+' · link the first event that prevented delivery, never a future deadline',()=>{
    const c=saved(id)
    c.ending.collectedAt=null
    const closure=()=>serviceHistory(c).filter(e=>e.title===title)
    assert.equal(closure().length,1)
    assert.equal(links(c)[1].second,86400+deadline)
    assert.equal(links(c)[1].title,title)
    delete c.ending
    c.secondReport={time:deadline-1,collectedAt:null}
    assert.deepEqual(closure(),[])
    assert.equal(links(c)[1].title,'Return to Faslane')
    c.ending={location:'port',collectedAt:null}
    assert.equal(links(c)[1].title,'Return to Faslane')
    assert.match(closure()[0].detail,/returned without cargo/)
    delete c.ending
    c.secondReport.time=deadline
    assert.equal(links(c)[1].title,title)
    assert.equal(closure().length,1)
    c.secondReport.time+=500
    c.secondReport.collectedAt=deadline
    assert.deepEqual(closure(),[])
    assert.match(links(c)[1].detail,/delivered/)
    assert.equal(serviceHistory(c).find(e=>e.title==='Cargo aboard').second,86400+deadline)
  })
}

test('Unaccepted work is a public event, never a missed assignment',()=>{
  const stay=saved('C')
  const mail=campaignHistory(stay).find(e=>e.title==='Mail pickup closed')
  assert.equal(mail.second,87300)
  assert.equal(mail.patrol,undefined)
  assert.match(mail.detail,/remained in port/)
  const {runs}=JSON.parse(readFileSync(new URL('./docs/evidence/morrow-passage/comparison.json',import.meta.url)))
  for(const {choice,raw} of runs){
    const history=campaignHistory(career(raw))
    const atClose=history.filter(e=>e.second===87600)
    const pier=atClose.find(e=>e.title==='Pier pickup closed')
    assert.equal(pier.patrol,choice==='replacement'?2:undefined)
    if(choice==='missed'){
      assert.equal(atClose.length,2)
      assert.deepEqual(atClose.filter(e=>e.patrol).map(e=>e.title),['Survey window closed'])
    }
  }
})

for(const [mission,due] of [['onward',900],['replacement',1200]]){
  test(mission+' · last tick collection survives the port checkpoint and reload',()=>{
    const fixture=cases.find(c=>c.id===(mission==='onward'?'B':'A'))
    let raw=fixture.first
    const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
    const next=nextCaptain(career(raw),mission)
    const state=startCareerPatrol(mission,mission==='onward',next.seed)
    const {pickup}=state.battle.career
    assert.equal(pickup.due,due)
    // Isolate the inclusive deadline with a controlled position and return.
    state.time=due
    state.x=mission==='onward'?500+due:pickup.x
    state.y=pickup.y
    advanceCareer(state)
    assert.equal(pickup.at,due)
    state.time+=600
    state.result='win'
    assert.ok(settleCaptain(next,state,raw,store).ok)
    const restored=loadCaptain(store).career
    assert.equal(restored.secondReport.collectedAt,due)
    assert.match(links(restored)[1].detail,/delivered/)
    assert.ok(!serviceHistory(restored).some(e=>e.title.endsWith('pickup closed')))
  })
}

test('Each return focuses its recorded exit without assigning a route to older saves',()=>{
  const c=saved('A')
  const arrivals=()=>campaignHistory(c).filter(e=>e.title==='Return to Faslane')
  const original=arrivals()
  assert.deepEqual(original.map(e=>e.place),['Faslane','Faslane'])
  assert.ok(original.every(e=>!e.detail.includes(' via ')))
  c.secondReport.exit='West'
  assert.deepEqual(arrivals()[0],original[0])
  c.portReport.exit='East'
  const [first,second]=arrivals()
  assert.deepEqual(first,{...original[0],place:'East',detail:'Returned via East exit. '+original[0].detail})
  assert.deepEqual(second,{...original[1],place:'West',detail:'Returned via West exit. '+original[1].detail})
  assert.deepEqual(campaignHistory(c).filter(e=>e.source==='Elsewhere').map(e=>e.second),[1200,88200,88500,89100])
})
