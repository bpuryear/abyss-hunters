import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {reviewFrame,bindReview} from './review.js'

// Minimal DOM surface used by bindReview. Exercise its real row handlers.
function element(){
  return {
    setAttribute(key,value){this[key]=value},
    replaceChildren(...children){this.children=children}
  }
}

for(const [seed,start,end,first,last] of [[55,241,415,'04:01','06:55'],[1987,132,333,'02:12','05:33']]){
  test('convoy review keeps one accessible event per second on seed '+seed,t=>{
    const s=startEncounter(seed,false,0,true,'ocean'),frames=[reviewFrame(s)]
    while(!s.result){step(s);frames.push(reviewFrame(s))}
    assert.deepEqual(frames.filter(f=>f.convoy).map(f=>[f.time,f.convoy]),[
      [start,'Bergen reports engine trouble.'],[end,'Bergen reports engine trouble cleared.']
    ])
    const original=globalThis.document
    t.after(()=>{
      if(original===undefined)delete globalThis.document
      else globalThis.document=original
    })
    globalThis.document={createElement:element}
    const nodes={},panel={querySelector:key=>nodes[key]??=element()}
    bindReview(panel,frames)
    const rows=nodes['#reviewLog'].children,slider=nodes['#reviewTime']
    const times=rows.map(row=>row.textContent.slice(0,5))
    assert.equal(new Set(times).size,rows.length)
    const events=rows.filter(row=>row.textContent.includes('Bergen'))
    assert.equal(events.length,2)
    if(seed===55)assert.match(events[1].textContent,/^06:55 +Drive breach · Bergen reports engine trouble cleared\.$/)
    function selected(i,time,stamp){
      assert.equal(+slider.value,time)
      assert.equal(slider['aria-valuetext'],stamp)
      assert.deepEqual(rows.filter(row=>row['aria-current']==='time'),[events[i]])
      assert.equal(events[i].textContent.slice(0,5),stamp)
    }
    events[0].onclick()
    selected(0,start,first)
    nodes['[data-review=next]'].onclick()
    selected(1,end,last)
    nodes['[data-review=previous]'].onclick()
    selected(0,start,first)
  })
}
