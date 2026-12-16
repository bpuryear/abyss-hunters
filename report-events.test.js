import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {archivedReportDue,reportEvent} from './report-events.js'

for(const station of ['Radar','Sonar',null]){
  test('Report boundary with '+(station??'no new request'),()=>{
    const s=startEncounter(1987,false,0,true,'ocean166-2','manual')
    assert.ok(order(s,'survey','Radar'))
    const events=[]
    while(s.time<193){
      if(station&&s.time===180)assert.ok(order(s,'survey',station))
      step(s)
      respond(s)
      const message=reportEvent(s)
      if(message)events.push([s.time,message])
    }
    assert.deepEqual(events,[[12,'Radar · Petrel reported'],[192,station==='Radar'?
      'Radar · Petrel renewed':station==='Sonar'?'Petrel expired · Sonar · Kelda reported':'Petrel · Report expired']])
  })
}

for(const mode of ['ocean164-0','ocean165-3'])for(const renew of [false,true]){
  test(mode+' · stop once on report arrival and '+(renew?'renewal':'expiry'),()=>{
    const s=startEncounter(145,false,0,true,mode,'manual')
    assert.ok(order(s,'survey','Visual'))
    const events=[]
    while(!s.result&&s.time<193){
      if(renew&&s.time===180)assert.ok(order(s,'survey','Visual'))
      const due=archivedReportDue(s)
      step(s)
      respond(s)
      const text=reportEvent(s,due)
      if(text)events.push([s.time,text])
    }
    assert.deepEqual(events,[[12,'Visual · Petrel reported'],[192,renew?'Visual · Petrel reported':'Petrel · report expired']])
  })
}
