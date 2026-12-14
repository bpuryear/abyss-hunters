import {cards,pulse} from './resonance.js'

export function wakePanel(w){
  return `<div id="wakePanel"><p>Echo needs two sonar pulses to stay on track. Fewer means a miss. A perfect run takes an intact vessel straight to Lost. Drift and Tide always connect and give crew bonuses.</p>
    ${cards.map(({name,benefit,color},i)=>`<button data-card="${i}" style="--signal:${color}" aria-pressed="${w.card===i}" ${w.stock[i]?'':'disabled'}>
      <b>${name}</b><span>${benefit}</span><strong>× ${w.stock[i]}</strong></button>`).join('')}
    <p>Press F once per sweep while the cursor is in the bright band. Extra presses in the same sweep have no effect. Press W for the underwater view.</p></div>`
}

export function updateWake(s,$,act,paused,following){
  const b=s.battle,w=b?.wake,run=w?.run
  const load=act('loadout'),box=$('wakeRun')
  const result=$('wakeResult')
  result.hidden=!w?.last||!!run||$('sea').hidden||s.time-w.lastAt>=5
  if(!result.hidden){
    result.classList.toggle('miss',!!w.missed)
    const name=s.contacts.find(v=>v.id===b.lastEvent)?.name
    result.textContent=(name?name+'  /  ':'')+w.last
  }
  load.hidden=!w||!!run
  box.hidden=!run
  if(!w)return
  const type=cards[run?.card??w.card]
  const event=act('watchEvent')
  event.title='Watch this event in External (W)'
  if(!run){
    load.disabled=!b.ammo
    load.title='Choose ammo'
    load.innerHTML='<small>Ammo · '+b.ammo+'</small><strong>'+(b.ammo?type.name+' × '+w.stock[w.card]:'Empty')+'</strong>'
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
  const remaining=2-p.index+Number(!p.played&&p.offset<p.start+2)
  const lost=echo&&score+remaining<2
  const track=['Searching · need 2 pulses','Closing · need 1 pulse',remaining?'Held · 1 for full lock':'Track held','Full lock']
  $('wakeBenefit').textContent=lost?'Contact lost':echo?track[score]:type.benefit
  $('echoTrack').hidden=!echo
  box.style.setProperty('--echo-pos',lost?'91%':[9,30,50,50][score]+'%')
  box.classList.toggle('locked',score>=2)
  $('notes').textContent=run.notes.map((n,i)=>n?'●':n===false||i<p.index?'×':'○').join(' ')
  beat.disabled=paused||p.played
  beat.classList.toggle('ready',!paused&&!p.played&&p.open)
  beat.textContent=paused?'Paused':p.played?(run.notes[p.index]?'Pulse OK':'Missed'):p.open?'Pulse · F':'Wait'
  event.firstElementChild.textContent=following?'Torpedo camera':'Watch torpedo · W'
  if(following){
    $('watch').firstElementChild.textContent=type.name+' · '+(s.contacts.find(v=>v.id===b.committed)?.name??'')
    $('watch').lastElementChild.textContent='Torpedo camera · '+(b.pending-s.time)+'s'
    $('watch').classList.remove('urgent')
  }
}
