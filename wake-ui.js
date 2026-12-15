import {status} from './breakwater.js'
import {cards,pulse} from './resonance.js'

export function wakePanel(w){
  return `<div id="wakePanel"><p>Echo needs two sonar pulses to stay on track. Fewer means a miss. A perfect run takes an intact vessel straight to Lost. Drift and Tide always connect and give crew bonuses.</p>
    ${cards.map(({name,benefit,color},i)=>`<button data-card="${i}" style="--signal:${color}" aria-pressed="${w.card===i&&w.stock[i]>0}" ${w.stock[i]?'':'disabled'}>
      <b>${name}</b><span>${benefit}</span><strong>× ${w.stock[i]}</strong></button>`).join('')}
    <p>Press F once per sweep while the cursor is in the bright band. Early, late and repeated presses are ignored. Press W for the underwater view.</p></div>
    <button data-act="practice">Pulse practice · ${w.lastPattern?'Replay last pattern':'Try without spending ammo'}</button>`
}

export function updateWake(s,$,act,paused,following){
  const b=s.battle,w=b?.wake,run=w?.run
  const load=act('loadout'),box=$('wakeRun')
  const result=$('wakeResult')
  result.hidden=!w?.last||!!run||$('sea').hidden||s.time-w.lastAt>=5
  if(!result.hidden){
    result.classList.toggle('miss',!!w.missed)
    const unit=s.contacts.find(v=>v.id===b.lastEvent)
    const completed=b.secured===w.lastAt&&w.lastAt!=null
    const outcome=unit?unit.name+' · '+(w.missed?'Miss':completed?'Objective complete':status(unit))+'  /  ':''
    result.textContent=outcome+w.last
  }
  load.hidden=!w||!!run
  box.hidden=!run
  if(!w)return
  const type=cards[run?.card??w.card]
  const event=act('watchEvent')
  event.title='Watch this event in Exterior (W)'
  if(!run){
    load.disabled=false
    load.title='Choose ammo or practice'
    load.innerHTML='<small>Ammo · '+b.ammo+'</small><strong>'+(b.ammo?type.name+' × '+w.stock[w.card]:'Practice')+'</strong>'
    if(w.last){
      event.firstElementChild.textContent=w.last
      event.title='Last run · '+w.last
    }
    return
  }
  const p=pulse(s)
  const beat=act('beat')
  box.style.setProperty('--signal',type.color)
  box.style.setProperty('--band',p.start*100/run.span+'%')
  box.style.setProperty('--width',200/run.span+'%')
  $('wakeTitle').textContent=type.name+' · '+(b.pending-s.time)+'s'
  const score=run.notes.filter(Boolean).length
  const echo=run.card===1
  const expired=p.offset>=p.start+2
  const remaining=2-p.index+Number(!p.played&&!expired)
  const lost=echo&&score+remaining<2
  const track=[
    remaining===3?'2 to hold · 3 for full lock':'Both needed to hold',
    remaining===2?'1 more to hold · 2 for full':'1 more to hold',
    remaining?'Held · 1 for full lock':'Track held',
    'Full lock'
  ]
  const benefit=lost?'Contact lost':echo?track[score]:!score?type.benefit:
    run.card===0?'Support +'+5*score+'s at finish':'Drain up to '+10*score+'% at finish'
  const feedback=$('wakeBenefit')
  feedback.setAttribute('role','status')
  if(feedback.textContent!==benefit)feedback.textContent=benefit
  $('echoTrack').hidden=!echo
  box.style.setProperty('--echo-pos',lost?'91%':[9,30,50,50][score]+'%')
  box.classList.toggle('locked',score>=2)
  // A passed window may still have a null note. Mark it without writing
  // a synthetic input into the replay or changing the available controls.
  const marks=run.notes.map((n,i)=>{
    if(n)return 'hit'
    if(n===false||i<p.index||i===p.index&&expired)return 'miss'
    return i===p.index?'current':'next'
  })
  const notes=$('notes')
  const summary=score+' of 3 beats earned. '+marks.join(', ')
  if(notes.getAttribute('aria-label')!==summary){
    notes.setAttribute('role','img')
    notes.setAttribute('aria-label',summary)
    notes.innerHTML=score+'/3 '+marks.map((mark,i)=>
      '<b class="'+mark+'">'+(mark==='hit'?'✓':mark==='miss'?'×':i+1)+'</b>').join('')
  }
  box.dataset.beat=marks[p.index]
  beat.disabled=paused||p.played||!p.open
  beat.classList.toggle('ready',!beat.disabled)
  beat.textContent=paused?'Paused':marks[p.index]==='hit'?'Pulse OK':
    marks[p.index]==='miss'?'Missed':p.open?'Pulse F':'Wait'
  event.firstElementChild.textContent=following?'Torpedo camera':'Watch torpedo · W'
  if(following){
    $('watch').firstElementChild.textContent=type.name+' · '+(s.contacts.find(v=>v.id===b.committed)?.name??'')
    $('watch').lastElementChild.textContent='Torpedo camera · '+(b.pending-s.time)+'s'
    $('watch').classList.remove('urgent')
  }
}
