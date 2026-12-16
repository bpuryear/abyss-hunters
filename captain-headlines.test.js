import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaignHistory,finalHeadlines} from './captain-timeline.js'
import {loadCaptain} from './captain-save.js'

const fixture=name=>JSON.parse(readFileSync(new URL('./docs/evidence/'+name+'.json',import.meta.url)))
const read=raw=>loadCaptain({getItem:()=>raw}).career
const outcomes={
  A:['Sable delivers pier supplies','Return to Faslane'],
  B:['Sable collects island mail','Cargo aboard'],
  C:['Island mail pickup closes','Mail pickup closed'],
  D:['West Pier pickup closes','Pier pickup closed'],
  Long:['Sable delivers island mail','Return to Faslane']
}
for(const {id,ending,first} of fixture('service-ledger/report').cases){
  test('Final edition links to the recorded outcome · '+id,()=>{
    const c=read(ending),prior=structuredClone(c)
    const history=campaignHistory(c),stories=finalHeadlines(c)
    assert.equal(stories.length,4)
    assert.equal(new Set(stories.map(s=>s.index)).size,4)
    const events=stories.map(s=>history[s.index])
    assert.deepEqual(events.slice(0,2).map(e=>e.second),[89100,1200])
    assert.equal(events[2].second,c.portReport.at)
    assert.equal(events[3].title,outcomes[id][1])
    assert.equal(stories[3].title,outcomes[id][0])
    assert.match(stories[2].title,new RegExp(c.portReport.responder))
    if(id==='B')assert.match(stories[3].detail,/remained aboard/)
    if(id==='C')assert.match(stories[3].detail,/remained in port/)
    if(id==='D')assert.match(stories[3].detail,/did not collect/)
    assert.deepEqual(c,prior)
    assert.deepEqual(finalHeadlines(read(first)),[])
  })
}

test('A later return never displaces the accord in the final edition',()=>{
  const {fixtures}=fixture('late-return/report')
  for(const time of [89100,89101,90948,172801]){
    const c=read(fixtures[time]),history=campaignHistory(c)
    const [lead]=finalHeadlines(c)
    const event=history[lead.index]
    assert.equal(event.title,'Reykjavík accord')
    assert.equal(event.second,89100)
    assert.match(event.detail,time===89100?/in Faslane/:/at sea/)
    assert.ok(finalHeadlines(c).every(s=>history[s.index].second<=89100))
  }
})

test('Same Morrow service window, different passenger outcomes',()=>{
  const {runs}=fixture('morrow-passage/comparison')
  for(const {choice,raw} of runs){
    const c=read(raw),stories=finalHeadlines(c)
    assert.equal(stories[2].title,'No relief vessel available')
    assert.equal(stories[3].title,choice==='sent'?'Morrow sailed':'Morrow stayed at Linden Roads')
    assert.equal(campaignHistory(c)[stories[3].index].second,87900)
  }
})
