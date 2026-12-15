import {newPractice,advancePractice,tapPractice,freshPattern} from './practice.js'

export function practicePanel(){
  return `<section id="practice">
    <header><span id="patternName"></span><span>Battle on hold</span><strong id="practiceScore">0/3</strong></header>
    <p>Press <kbd>F</kbd> or click Pulse while the white line crosses each striped band. In Echo, two beats hold contact and three earn full lock. Practice uses no supplies.</p>
    <div class="sweeps">${[1,2,3].map(n=>`<div class="sweep"><b>0${n}</b><div class="tape" aria-hidden="true"><i></i><u></u></div><span></span></div>`).join('')}</div>
    <div class="coach"><span id="coaching" role="status"></span>
      <button data-drill="start">Start</button><button data-drill="hit" hidden>Pulse · F</button>
      <button data-drill="retry" hidden>Retry same</button>
    </div>
    <footer><button data-act="practiceBack">Back to loadout</button>
      <button data-drill="half" aria-pressed="false">Half speed</button>
      <button data-drill="pause" hidden>Pause</button>
      <button data-drill="new" hidden>New pattern</button>
    </footer></section>`
}

// The battle remains held in its existing dialog. This clock has no
// reference to the journal, combat state or simulation time multiplier.
export function practiceConsole(root,pattern,cue){
  const get=q=>root.querySelector(q)
  const button=id=>get('[data-drill='+id+']')
  const rows=[...root.querySelectorAll('.sweep')]
  const hit=button('hit'),pause=button('pause'),retry=button('retry')
  const coach=get('#coaching')
  let p=newPractice(pattern),running=false,slow=false,last=0,sequence=0
  let taps=[],early=[],late=[],previous=''
  function draw(frame=false){
    const current=Math.min(2,Math.floor(p.time/p.span))
    const offset=p.time-current*p.span
    const ready=running&&p.notes[current]===null&&offset>=p.windows[current]
    const phase=current+'-'+(ready?'open':p.notes[current]===false?'miss':'other')
    // Between state changes only the current cursor moves. Leave live
    // regions and the other two rows alone on ordinary animation frames.
    if(frame&&running&&phase===previous){
      if(p.notes[current]===null)rows[current].style.setProperty('--cursor',100*offset/p.span+'%')
      return
    }
    const score=p.notes.filter(Boolean).length
    if(running&&phase!==previous){
      if(ready)cue('beatOpen')
      if(p.notes[current]===false)cue('beatMiss')
    }
    if(running)previous=phase
    rows.forEach((row,i)=>{
      const active=i===current&&!p.done
      const note=p.notes[i]
      const mark=taps[i]??(note===false?early[i]:null)??(active?offset:0)
      row.dataset.empty=String(note===false&&taps[i]==null&&early[i]==null)
      row.style.setProperty('--cursor',100*mark/p.span+'%')
      row.dataset.state=note===true?'counted':note===false?'missed':active?'current':'next'
      row.querySelector('span').textContent=note===true?'✓ Counted':note===false?
        (late[i]?'Late':early[i]!=null?'Early only':'No pulse'):!active?'Next':!running?(pause.hidden?'Ready':'Paused'):ready?'Pulse now':'Wait'
    })
    get('#practiceScore').textContent=score+'/3'
    hit.classList.toggle('ready',ready)
    hit.disabled=!running
    const message=p.done?['No beats counted','One beat counted','Echo · Contact held','Echo · Full lock'][score]+
      ' · '+(score===3?'All three beats counted.':slow?'Retry the same pattern.':'Try again at half speed.'):
      !running?(pause.hidden?'Start when ready.':'Practice paused.'):
      p.notes[current]===true?'Counted · one pulse per sweep.':
      p.notes[current]===false?(late[current]?'Late press':early[current]!=null?'Early press':'No pulse')+
        (current<2?' · watch the next sweep.':' · last sweep ending.'):
      ready?'Pulse now · press F':early[current]!=null?'Early · try again in the band.':'Wait for the striped band.'
    if(coach.textContent!==message)coach.textContent=message
  }
  function setup(){
    rows.forEach((row,i)=>{
      row.style.setProperty('--start',100*p.windows[i]/p.span+'%')
      row.style.setProperty('--width',200/p.span+'%')
      row.style.setProperty('--tick',100/p.span+'%')
    })
    describe()
    draw()
  }
  function describe(){
    get('#patternName').textContent=(sequence?'Pattern '+sequence:pattern?'Last run':'First exercise')+' · '+p.span*(slow?2:1)+' s per sweep'
  }
  function start(fresh){
    if(fresh)sequence++
    p=newPractice(fresh?freshPattern(p):p)
    taps=[];early=[];late=[];previous=''
    button('start').hidden=retry.hidden=button('new').hidden=true
    pause.hidden=hit.hidden=false
    pause.textContent='Pause'
    last=performance.now()
    running=true
    setup()
    hit.focus()
  }
  function advance(now){
    if(!running||now<=last)return
    advancePractice(p,(now-last)/(slow?2000:1000))
    last=now
    if(p.done){
      running=false
      pause.hidden=hit.hidden=true
      retry.hidden=button('new').hidden=false
      retry.focus()
    }
    draw(true)
  }
  function hold(){
    if(!running)return
    advance(performance.now())
    if(p.done)return
    running=false
    pause.textContent='Resume'
    draw()
    pause.focus()
  }
  function input(action){
    advance(performance.now())
    if(action==='half'){
      slow=!slow
      describe()
      button('half').textContent=slow?'Half speed on':'Half speed'
      button('half').setAttribute('aria-pressed',String(slow))
      draw()
    }else if(action==='start'||action==='retry'||action==='new')start(action==='new')
    else if(action==='pause'&&!p.done){
      if(running)return hold()
      last=performance.now()
      running=true
      pause.textContent='Pause'
      draw()
      hit.focus()
    }else if(action==='hit'&&running){
      const i=Math.floor(p.time/p.span)
      const result=tapPractice(p)
      if(result==='hit'){
        taps[i]=p.time-i*p.span
        cue('beatHit')
      }else if(result==='early')early[i]=p.time-i*p.span
      else if(result==='late'&&!late[i]){
        late[i]=true
        taps[i]=p.time-i*p.span
      }
      draw()
    }
  }
  setup()
  button('start').focus()
  return {advance,hold,input}
}
