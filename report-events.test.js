import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {reportEvent} from './report-events.js'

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
