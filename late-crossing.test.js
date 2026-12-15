import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,mount,crossingMarkup as html} from './late-crossing.js'
function exercise(){
const {start,move,view}=crossing()
let checks=0
function verify(ok,a){if(!ok)throw Error(a);checks++}
let outputs=[]
for(let id=0;id<3;id++){
 const original=start(id)
 for(const actions of [[],['r0','confirm'],['r1','confirm']]){
 const pre=actions.reduce(move,original)
 verify(JSON.stringify(view(pre))===JSON.stringify(view(actions.reduce(move,start(0)))),'early leak')
 }
 for(const [args,expect] of [[['r0','confirm','report','finish'],[12,19,22]],[['r1','confirm','report','finish'],[21,16,11]],[['wait','r0','confirm'],[15,22,25]],[['wait','r1','confirm'],[24,19,14]],[['r0','confirm','report','r1','confirm'],[28,23,18]],[['r1','confirm','report','r0','confirm'],[19,26,29]]]){
 let t=original
 for(const a of args){
   const rollback=move(move(t,'r0'),'cancel')
   if(t.draft===-1)verify(JSON.stringify(rollback)===JSON.stringify(t),'cancel')
   const check=move(move(move(move(t,'i2'),'follow'),'i3'),'follow')
   verify(check.route===t.route&&check.draft===t.draft&&view(t).time===view(check).time,'inspection')
   verify(move(check,'back').follow===2,'return')
   t=move(t,a)
 }
 const v=view(t)
 verify(v.done&&v.time===expect[id],'bad time')
 verify(move(t,'retry').caseId===id&&move(t,'next').stage===0,'retry')
 outputs.push([id,args.join('/'),v.time])
 }
}
const nodes={},events={},document={activeElement:null}
for(const name of [...html.matchAll(/(?:data-action|id)="([^"]+)"/g)].map(m=>m[1]))nodes[name]={dataset:{action:name},setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}}
const root={ownerDocument:document,querySelector(q){if(q.startsWith("["))throw Error("unscoped selector");const n=nodes[q[0]==='#'?q.slice(1):q.split('"')[1]];if(!n)throw Error(q);return n},addEventListener(e,f){events[e]=f}}
mount(root,2)
function click(a){const el=nodes[a];verify(!el.hidden&&!el.disabled,a);el.focus();events.click({target:{closest(){return el}}})}
click('follow');click('i2');verify(nodes['ac-view'].textContent==='Bergen','view changed')
click('follow');click('back');verify(nodes['ac-view'].textContent==='Bergen','previous view')
click('r1');events.keydown({key:'Escape',preventDefault(){}});verify(nodes.confirm.hidden,'escape')
click('r0');click('confirm');click('report');click('r1');click('confirm')
verify(nodes['ac-time'].textContent.includes('00:18 / 00:18'),'arrival')
click('retry');click('wait');click('r1');click('confirm')
verify(nodes['ac-status'].textContent.includes('4 min spare'),'waiting')
click('next')
verify(nodes['ac-order'].textContent==='Hold','reset')
const planBest=[]
for(const kind of [0,1,2]){
 const pairs=[[0,4],[1,5],[2,3]][kind]
 const wins=[0,1,2].map(id=>Math.min(...pairs.map(j=>outputs[id*6+j][2])))
 verify(wins.some(v=>v>18)&&wins.some(v=>v<=18),'dominant or impossible')
 planBest.push(wins)
}
for(let clue=0;clue<3;clue++){
 const a=start((clue+1)%3,clue),b=start((clue+2)%3,clue)
 for(const act of ['i0','i1','i2','i3','follow','r0','r1']){
  verify(JSON.stringify(view(move(a,act)))===JSON.stringify(view(move(b,act))),'hidden report leaked')
 }
 verify(view(move(a,'wait')).note!==view(move(b,'wait')).note,'missing correction')
}
return {checks,outputs,planBest}
}
test('Late Crossing decision and interface contracts',()=>{assert.equal(exercise().checks,285)})

test('each opening clue leaves its two possible cases indistinguishable until the report',()=>{
  const {start,move,view}=crossing()
  for(const signal of [0,1,2]){
    const cases=[0,1,2].filter(id=>id!==signal)
    for(const actions of [[],['i3','follow'],['r0','confirm'],['r1','confirm']]){
      const [a,b]=cases.map(id=>view(actions.reduce(move,start(id,signal))))
      assert.deepEqual(a,b)
    }
  }
})
