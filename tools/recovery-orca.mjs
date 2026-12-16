// After tools/tab-watch-deadline.mjs --speech exits, retain only the save comparison.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'

const out=process.env.OUT||'results/tab-watch-deadline'
const log=await readFile(out+'/orca.log','utf8')
const lines=[...log.matchAll(/ - SPEECH OUTPUT: '(.+?)'(?: \{|$)/gm)].map(m=>m[1])
const start=lines.indexOf('Manual save · 21:59 button.')
const end=lines.indexOf('main content',start)
assert.ok(start>=0&&end>start)
const speech=lines.slice(start,end)
const visits=speech.flatMap((line,i)=>/^(Manual save|Resume tab).*button\.$/.test(line)?[i]:[])
assert.equal(visits.length,4)
await writeFile(out+'/speech.txt',speech.join('\n')+'\n')
if(!process.argv.includes('--baseline')){
  for(const [i,start] of visits.entries()){
    const tab=i%2
    const text=speech.slice(start,visits[i+1]).join(' ')
    for(const fact of [tab?'Resume tab · 22:00':'Manual save · 21:59','Sable · Norwegian Sea',
      tab?'98:00 left':'98:01 left',tab?'Report in 7 seconds':'Report in 8 seconds',
      'East exit booked','East open',tab?'Assignment expired':'Assignment due 22:00','Speed 0 knots','Depth 38 meters']){
      assert.equal(text.split(fact).length,2,fact+' in '+text)
    }
    assert.equal(text.split('Manual save unchanged').length,1+tab)
    assert.doesNotMatch(text,tab?/Assignment due|Report in 8/:/Assignment expired|Report in 7/)
  }
}
