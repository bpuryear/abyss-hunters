import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recentWatch} from './recent-watch.js'
import {watchEntries} from './watch-history.js'
import {addReport} from './watch-stamps.js'
import {appendReport} from './ledger166.js'

const start=()=>({single:true,time:0,battle:{reports166:[]},log:['Started'],logTimes:[0]})
test('Sidebar clock matches Watch log through delivery, expiry and replay',()=>{
  const recent=recentWatch(),s=start()
  appendReport(s,'Visual',{name:'One'})
  for(const t of [0,1,179,180,300,179,0]){
    s.time=t
    const data=recent(s)
    assert.deepEqual(data,watchEntries(s,t))
    assert.equal(recent(s),data)
  }
  assert.deepEqual(s.log,['Started'])
})
test('A same-second event invalidates both capped lists and keeps repeated messages',()=>{
  const recent=recentWatch(),s=start()
  for(let i=0;i<67;i++){
    appendReport(s,'Visual',{name:'Card '+i})
    assert.deepEqual(recent(s),watchEntries(s,0))
    addReport(s,'Repeated')
    assert.deepEqual(recent(s),watchEntries(s,0))
  }
  assert.equal(recent(s).lines.length,96)
  assert.deepEqual(recent(s).lines.slice(0,32),Array(32).fill('Repeated'))
  assert.equal(recent(s).lines[32],'Visual · Card 66 reported')
})
