import {holdClock} from './hold-clock.js'
import {clock} from './operations.js'

// Both holds are currently posted terms. The margin cannot predict arrival.
export function returnCheck(s){
  const {left,needed}=holdClock(s)
  const t=s.battle.traffic,other=t.diverted?t.main:t.alternate
  function row(name,seconds,selected){
    const gap=left-seconds
    return '<tr><th scope="row">'+name+(selected?' · Current':'')+'</th><td>'+seconds+' s</td><td>'+
      (gap<0?'<strong>'+(-gap)+' s short</strong>':gap+' s')+'</td></tr>'
  }
  return '<p>You give up mission credit. Helm orders stay unchanged.'+
    (s.battle.support.active>=0?' Crew work continues on resume.':'')+'</p>'+
    '<table class="returnCheck"><caption>Return by '+clock(s.deadline)+' · '+left+' s left</caption>'+
    '<thead><tr><th>Passage</th><th>Hold</th><th>Time after hold</th></tr></thead><tbody>'+
    row(s.goal.name,needed,true)+row(other.name,other.hold,false)+'</tbody></table>'+
    '<p>Allow time for travel and delays. Stay inside for the full hold. A closure resets it.</p>'
}
