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
