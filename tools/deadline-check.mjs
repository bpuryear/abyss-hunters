import assert from 'node:assert/strict'
import {newTheatre} from '../breakwater.js'
import {sortie,step} from '../sim.js'
import {prepareCrossing} from '../crossing.js'
import {reviewFrame,outcomeLine,reviewMarkup,bindReview} from '../review.js'
import {setWater} from '../integrity.js'
import {switchRoute} from '../traffic.js'
function element(){return {querySelector:element,setAttribute(k,v){this[k]=v},replaceChildren(...nodes){this.children=nodes}}}
global.document={createElement:element}
for(const [scenario,expect,hold,copy] of [
 ['early','win',12,/consecutive seconds/],['deadline','win',12,/consecutive seconds/],
 ['late','loss',11,/11 of the required 12/],['closed','loss',0,/closed/],
 ['outside','loss',0,/1 m outside/],['flood','loss',11,/Flooding overwhelmed/],
 ['changed','loss',0,/outside/],['locked','loss',0,/incomplete/]
]){
  const s=prepareCrossing(sortie(newTheatre(1987,2),0)),b=s.battle
  assert.equal(s.deadline,330)
  b.enemyAt=999
  s.targetSpeed=s.speed=0
  const frames=[reviewFrame(s)]
  while(!s.result&&s.time<=330){
    const t=s.time+1
    if(t===300&&scenario!=='locked')b.secured=t
    if(t===(scenario==='early'?318:scenario==='late'?320:319)){
      s.x=s.goal.x;s.y=s.goal.y
    }
    if(t===330){
      if(scenario==='outside')s.x+=s.goal.radius+1
      if(scenario==='closed')Object.assign(b.traffic,{closes:330,opens:390})
      if(scenario==='flood'){b.own.helm=1;setWater(b.own,599)}
      if(scenario==='changed')switchRoute(s)
    }
    step(s)
    frames.push(reviewFrame(s))
  }
  assert.equal(s.time,scenario==='early'?329:330)
  assert.equal(s.result,expect)
  assert.equal(frames.at(-1).hold,hold)
  const line=outcomeLine(s,frames), markup=reviewMarkup(s,frames)
  assert.match(line,copy)
  const badge=expect==='win'?'Clear · 05:'+(s.time%60):scenario==='locked'?'Locked':'Best hold · '+(scenario==='changed'?0:11)+'/12 s'
  assert.ok(markup.includes(badge))
  const els={},panel={querySelector:q=>els[q]??=element()}
  bindReview(panel,frames)
  const readout=els['#reviewReadout'].children.map(el=>el.textContent).join(' / ')
  const detail={closed:'Inside closed East exit · 1s · Transit traffic',outside:'1 m outside circle',changed:'You chose West exit'}[scenario]
  if(detail){
    const stamp=scenario==='changed'?'05:29':'05:30'
    assert.ok(els['#reviewLog'].children.some(el=>el.textContent===stamp+'   '+detail+' · 11 s lost'+(scenario==='changed'?'':' · End')))
  }
  const prev=els['[data-review=previous]'],next=els['[data-review=next]']
  assert.ok(next.disabled)
  while(!prev.disabled)prev.onclick()
  assert.equal(els['#reviewTime'].value,0)
  while(!next.disabled)next.onclick()
  assert.equal(els['#reviewTime'].value,s.time)
  console.log(scenario, badge, line, readout)
}
