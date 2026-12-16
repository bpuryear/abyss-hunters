import test from 'node:test'
import assert from 'node:assert/strict'
import {command,lineBrief} from './campaign.js'
import {newFront,advance,threat,outlook,sectors} from './front.js'
import {plan} from './sector.js'
import {clock} from './operations.js'

test('North Line opens on the announced push with exactly one departure',()=>{
  for(let seed=1;seed<=32;seed++){
    const c=newFront(seed),i=threat(c),html=command(c,true,false)
    assert.equal(html.match(/data-pick=/g).length,5)
    assert.equal(html.match(/data-sector=/g).length,1)
    assert.ok(html.includes('data-pick="'+i+'" class="threat" tabindex="0" aria-pressed="true"'))
    assert.ok(html.includes('data-sector="'+i+'"'))
    assert.ok(html.includes('Covered refit · 1 left'))
  }
})
test('last turn orders show both possible verdicts without advancing the front',()=>{
  const c={...newFront(),turn:12,front:[0,0,0,0,0]}
  const before=structuredClone(c)
  for(const [i,name] of sectors.entries()){
    const text=lineBrief(c,i),route=plan(c,i)
    const {success,failure}=outlook(c,i)
    assert.ok(text.includes(name)&&text.includes(route.title)&&text.includes(clock(route.deadline)))
    assert.equal(success.result,'win')
    assert.equal(failure.result,'loss')
    assert.match(text,/Campaign won\./)
    assert.match(text,/Return without a win · Defeat/)
  }
  assert.deepEqual(c,before)
})
test('terminal boards show the reason without selectable markers or stale actions',()=>{
  const c={...newFront(),turn:12}
  for(const front of [[0,0,0,0,0],[1,1,1,1,1]]){
    const result=advance({...c,front},0,null)
    const html=command(result,true,false)
    assert.ok(result.result&&html.includes(result.reason))
    assert.doesNotMatch(html,/data-sector=|data-pick=|data-act="(?:cover|refit)"/)
    assert.match(html,/data-act="newWar"/)
  }
})
