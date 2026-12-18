import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {step,order} from './sim.js'
import {startCareerPatrol} from './captain-patrol.js'
import {respond} from './combat-watch.js'
import {status} from './breakwater.js'
import {renderUnits} from './theatre-ui.js'

// Count every setter call, including replacements with identical text.
function chart(s=startEncounter(1,false,0,true,'ocean')){
  const writes=[]
  function button(){
    const cells=['name','role','time','detail'].map(field=>{
      let text=''
      return {
        classList:{toggle(){}},setAttribute(key,value){this[key]=value},
        get textContent(){return text},
        set textContent(value){writes.push([row.dataset.unit,field]);text=value}
      }
    })
    let title=''
    const row={
      scrollIntoView(){this.revealed=true},
      remove(){box.children.splice(box.children.indexOf(this),1)},
      dataset:{},children:cells,firstElementChild:{children:[cells[0],{textContent:""}]},lastElementChild:cells[3],
      get title(){return title},
      set title(value){writes.push([this.dataset.unit,'title']);title=value},
      getAttribute(key){return this[key]??null},
      setAttribute(key,value){writes.push([this.dataset.unit,key]);this[key]=value}
    }
    return row
  }
  const box={
    children:[],ownerDocument:{createElement:button},
    closest:()=>true,
    append(row){this.insertBefore(row,null)},
    insertBefore(row,anchor){
      writes.push(['roster'])
      assert.notEqual(row,this.ownerDocument.activeElement)
      if(this.children.includes(row))row.remove()
      this.children.splice(anchor?this.children.indexOf(anchor):this.children.length,0,row)
    }
  }
  const control=()=>({focus(){box.ownerDocument.activeElement=this}})
  const close=control(),map=control(),chartSwitch=control()
  const controls={unitList:box,deskClose:close,map}
  const other={firstElementChild:{},classList:{toggle(){}},querySelector(){return {}}}
  function render(camera){
    writes.length=0
    renderUnits(s,null,id=>controls[id]??other,key=>key==='chart'?chartSwitch:other,true,camera)
    return writes
  }
  render()
  return {s,box,render,close,map,chartSwitch}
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

test('expiry, reappearance and reorder keep a surviving focused button connected',()=>{
  const {s,box,render,close}=chart()
  const last=box.children.at(-1)
  box.ownerDocument.activeElement=last
  const removed=s.contacts.shift()
  const check=()=>{
    render()
    assert.deepEqual(box.children.map(row=>row.dataset.unit),s.contacts.map(v=>v.id))
    assert.equal(last.revealed,true)
    assert.equal(box.ownerDocument.activeElement,last)
    assert.equal(box.children.find(row=>row.dataset.unit===last.dataset.unit),last)
  }
  check()
  s.contacts.unshift(removed)
  check()
  s.contacts.reverse()
  check()
  s.contacts.shift()
  render()
  assert.equal(box.ownerDocument.activeElement,close)
  assert.ok(!box.children.includes(last))
})

test('an expired row outside the station returns focus to a visible chart control',()=>{
  for(const exterior of [true,false]){
    const {s,box,render,map,chartSwitch}=chart()
    box.closest=selector=>exterior&&selector==='.exterior'
    box.ownerDocument.activeElement=box.children[0]
    s.contacts.shift()
    render()
    assert.equal(box.ownerDocument.activeElement,exterior?chartSwitch:map)
  }
})

test('selection names the current contact without masking camera actions',()=>{
  const {s,box,render}=chart()
  const [first,second]=box.children
  const cue=row=>row.firstElementChild.children[1].textContent
  box.ownerDocument.activeElement=first
  for(const [camera,selected,other] of [
    ['keep','Selected','Select only'],
    ['lens','Selected · Return to lens','Select & return to lens'],
    ['home','Selected · Return to Sable','Select & return to Sable'],
    ['leave','Selected · Leave chase','Select & leave chase'],
    ['observe','Select & view','Select & view'],
    ['member','View','View']
  ]){
    render(()=>camera)
    assert.equal(cue(first),selected)
    assert.equal(cue(second),other)
    assert.equal(box.ownerDocument.activeElement,first)
    assert.equal(first.getAttribute('aria-pressed'),'true')
  }
  s.battle.selected=second.dataset.unit
  render(()=>'keep')
  assert.equal(cue(first),'Select only')
  assert.equal(cue(second),'Selected')
  assert.equal(box.ownerDocument.activeElement,first)
})

test('a second report leaves the Fleet source attached until Sable completes its own update',()=>{
  const {s,box,render}=chart(startCareerPatrol('pursuit',true))
  const row=id=>box.children.find(button=>button.dataset.unit===id)
  const role=id=>row(id).children[1].textContent
  const until=time=>{while(s.time<time){step(s);respond(s)}}
  const kelda=row('C05')
  assert.match(role('C05'),/^Fleet · /)
  box.ownerDocument.activeElement=kelda
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  render()
  assert.match(role('C05'),/^Fleet · /)
  assert.match(role('C06'),/^Sonar · /)
  assert.doesNotMatch(role('P8'),/Fleet|Sonar/)
  s.battle.selected='C05'
  assert.ok(order(s,'updateContact','C05'))
  until(23)
  render()
  assert.match(role('C05'),/^Fleet · /)
  until(24)
  render()
  assert.match(role('C05'),/^Sable · /)
  assert.equal(row('C05'),kelda)
  assert.equal(box.ownerDocument.activeElement,kelda)
  assert.deepEqual(render(),[])
  until(204)
  render()
  assert.equal(row('C05'),undefined)
})

test('the prepared target survives inspection without claiming launch or hiding camera changes',()=>{
  const {s,box,render}=chart(startCareerPatrol('raider'))
  const b=s.battle
  assert.ok(order(s,'survey','Sonar'))
  for(let i=0;i<12;i++){step(s);respond(s)}
  b.selected='C05'
  assert.ok(order(s,'prepare','vls'))
  render(()=>'keep')
  const row=id=>box.children.find(r=>r.dataset.unit===id)
  const target=row('C05'),traffic=row('P8')
  const cue=r=>r.firstElementChild.children[1].textContent
  assert.equal(target.firstElementChild.children[0].textContent,'Kelda · Target')
  assert.equal(cue(target),'Selected')
  box.ownerDocument.activeElement=traffic
  b.selected='P8'
  for(const [camera,text] of [['keep','Confirm, keep view'],['home','Select & return to Sable'],['lens','Select & return to lens']]){
    render(()=>camera)
    assert.equal(cue(target),text)
    assert.equal(target.dataset.target,'true')
    assert.equal(target.getAttribute('aria-pressed'),'false')
    assert.equal(traffic.getAttribute('aria-pressed'),'true')
    assert.doesNotMatch(cue(traffic),/Target/)
    assert.equal(box.ownerDocument.activeElement,traffic)
  }
  b.seen164.C05=false
  render(()=>'keep')
  assert.equal(row('C05'),undefined)
  b.seen164.C05=true
  assert.ok(order(s,'prepare','cancel'))
  render(()=>'keep')
  assert.equal(cue(row('C05')),'Select only')
  assert.equal(row('C05').dataset.target,undefined)
  assert.equal(row('C05').firstElementChild.children[0].textContent,'Kelda')
})
