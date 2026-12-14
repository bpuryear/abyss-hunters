import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {status} from './breakwater.js'
import {renderUnits} from './theatre-ui.js'

// Count every setter call, including replacements with identical text.
function chart(){
  const s=startEncounter(1,false,0,true,'ocean')
  const writes=[]
  function button(){
    const cells=['name','role','detail'].map(field=>{
      let text=''
      return {
        get textContent(){return text},
        set textContent(value){writes.push([row.dataset.unit,field]);text=value}
      }
    })
    let title=''
    const row={
      dataset:{},children:cells,firstElementChild:cells[0],lastElementChild:cells[2],
      get title(){return title},
      set title(value){writes.push([this.dataset.unit,'title']);title=value},
      getAttribute(key){return this[key]??null},
      setAttribute(key,value){writes.push([this.dataset.unit,key]);this[key]=value}
    }
    return row
  }
  const box={
    children:[],ownerDocument:{createElement:button},
    replaceChildren(...rows){writes.push(['roster']);this.children=rows}
  }
  const other={firstElementChild:{},classList:{toggle(){}},querySelector(){return {}}}
  function render(){
    writes.length=0
    renderUnits(s,null,id=>id==='unitList'?box:other,()=>other)
    return writes
  }
  render()
  return {s,box,render}
}

test('contact list preserves rows and only updates changed ranges through live ticks',()=>{
  const {s,box,render}=chart()
  const rows=box.children
  assert.equal(rows.length,s.contacts.length)
  let total=0
  for(let i=0;i<60;i++){
    step(s)
    const expected=[]
    const ranges=s.contacts.map((v,j)=>{
      const range=(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(2)+' km'
      if(rows[j].lastElementChild.textContent!==range)expected.push([v.id,'detail'],[v.id,'title'])
      return range
    })
    assert.deepEqual(render(),expected)
    total+=expected.length
    assert.equal(box.children,rows)
    rows.forEach((row,j)=>{
      assert.equal(row.lastElementChild.textContent,ranges[j])
      assert.ok(row.title.endsWith(ranges[j]))
    })
    assert.deepEqual(render(),[])
  }
  assert.ok(total>0&&total<60*rows.length*2)
})

test('selection, loss and roster changes reach the contact list immediately',()=>{
  const {s,box,render}=chart()
  const [a,b]=s.contacts
  const [first,second]=box.children
  assert.equal(first.getAttribute('aria-pressed'),'true')
  s.battle.selected=b.id
  assert.deepEqual(render(),[[a.id,'aria-pressed'],[b.id,'aria-pressed']])
  assert.equal(first.getAttribute('aria-pressed'),'false')
  assert.equal(second.getAttribute('aria-pressed'),'true')
  a.loss=2
  assert.deepEqual(render(),[[a.id,'detail'],[a.id,'title']])
  assert.equal(first.lastElementChild.textContent,status(a))
  s.contacts.reverse()
  assert.deepEqual(render()[0],['roster'])
  assert.deepEqual(box.children.map(r=>r.dataset.unit),s.contacts.map(v=>v.id))
  assert.deepEqual(render(),[])
})
