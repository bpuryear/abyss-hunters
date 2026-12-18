import test from 'node:test'
import assert from 'node:assert/strict'
import {watchEntries,reportFilter,watchBack} from './watch-history.js'

test('Regional watch log shows awarded reports and only elapsed expirations',()=>{
  const state={log:['Crew ready','Started'],logTimes:[20,0],battle:{reports166:[
    {time:192,name:'Kelda',station:'Radar'},
    {time:12,name:'Kelda',station:'Sonar'}
  ]},get contacts(){throw Error('Hidden world read')}}
  const before=structuredClone([state.log,state.logTimes,state.battle])
  assert.deepEqual(watchEntries(state,191),{
    lines:['Crew ready','Sonar · Kelda reported','Started'],times:[20,12,0]
  })
  assert.deepEqual(watchEntries(state,192),{
    lines:['Radar · Kelda reported','Kelda · report expired','Crew ready','Sonar · Kelda reported','Started'],
    times:[192,192,20,12,0]
  })
  assert.deepEqual([state.log,state.logTimes,state.battle],before)
})

test('Contact history retains patrol entries and their order on ties',()=>{
  const log=Array.from({length:32},(_,i)=>'Event '+i)
  const reports166=Array.from({length:64},(_,i)=>({time:800-i*12,name:'Kelda',station:'Visual'}))
  const result=watchEntries({log,logTimes:log.map(()=>900),battle:{reports166}},980)
  assert.deepEqual(result.lines.slice(0,2),['Kelda · report expired','Kelda · report expired'])
  assert.deepEqual(result.lines.filter(line=>line.startsWith('Event')),log)
  assert.equal(result.lines.length,160)
  assert.equal(result.times.length,160)
})

test('Older journals keep original log and timestamp arrays',()=>{
  const state={log:['Started'],logTimes:[0],battle:{}}
  const {lines,times}=watchEntries(state,0)
  assert.equal(lines,state.log)
  assert.equal(times,state.logTimes)
})

test('Watch search combines public report words and timestamps in any order',()=>{
  const entries=['00:36 Tern inbound · West exit.','00:36 Petrel · Damaged.','00:12 Visual · Petrel reported']
  assert.deepEqual(entries.filter(reportFilter(' 00:36 ')),entries.slice(0,2))
  assert.deepEqual(entries.filter(reportFilter('pETrel  visual 00:12')),entries.slice(2))
  assert.deepEqual(entries.filter(reportFilter('  ')),entries)
  assert.deepEqual(entries.filter(reportFilter('.*')),[])
})

test('Watch keeps the held time and names the actual exit mode',()=>{
  assert.equal(watchBack(532,true,32,false),'Back to 08:52 · Stay paused')
  assert.equal(watchBack(532,false,32,true),'Back to 08:52 · Resume to next event')
  assert.equal(watchBack(532,false,32,false),'Back to 08:52 · Resume at 32×')
  assert.equal(watchBack(18,false,1,false),'Back to 00:18 · Resume at 1×')
})

test('only full Watch labels a recorded sinking at its own impact time',()=>{
  const impact='Kelda · Lost. Counterstrike prevented. Withdraw via East exit.'
  const confirmed='Kelda · Confirmed sunk. Counterstrike prevented. Withdraw via East exit.'
  const other='Unidentified vessel inbound · East exit.'
  const career={war:true,engagements:[{id:'C05',sunkAt:72}]}
  const state={log:[other,impact,'Kelda · Damaged.'],logTimes:[72,72,40],
    battle:{career,reports166:[{time:12,name:'Kelda',station:'Sonar'}]},
    get contacts(){throw Error('Hidden world read')}}
  const recent=watchEntries(state,192)
  const full=watchEntries(state,192,[])
  assert.deepEqual(full.times,[192,72,72,40,12])
  assert.deepEqual(full.lines,['Kelda · Sonar report expired (issued 00:12)',other,confirmed,'Kelda · Damaged.','Sonar · Kelda reported'])
  assert.deepEqual(watchEntries(state,71,[]),{times:[40,12],lines:full.lines.slice(3)})
  assert.deepEqual(recent.lines,['Kelda · report expired',other,impact,'Kelda · Damaged.','Sonar · Kelda reported'])
  assert.equal(state.log[1],impact)
  for(const record of [{id:'C04',sunkAt:72},{id:'C05',sunkAt:73},{id:'C05',enemyAt:72}]){
    career.engagements=[record]
    assert.deepEqual(watchEntries(state,192,[]).lines.slice(1),recent.lines.slice(1))
  }
  career.engagements=[{id:'C05',sunkAt:72}]
  state.log.splice(1,1)
  state.logTimes.splice(1,1)
  assert.deepEqual(watchEntries(state,192,[]).times,[192,72,40,12])
})

test('a renewal at expiry names the old source and keeps both clocks searchable',()=>{
  const state={log:[],logTimes:[],battle:{career:{war:true,engagements:[]},reports166:[
    {time:192,name:'Kelda',station:'Radar'},
    {time:12,name:'Kelda',station:'Sonar'}
  ]}}
  const {lines,times}=watchEntries(state,192,[])
  assert.deepEqual(times,[192,192,12])
  assert.deepEqual(lines,['Radar · Kelda reported','Kelda · Sonar report expired (issued 00:12)','Sonar · Kelda reported'])
  assert.ok(reportFilter('03:12 00:12 sonar expired')('03:12 '+lines[1]))
  assert.equal(watchEntries(state,372,[]).lines[0],'Kelda · Radar report expired (issued 03:12)')
})
