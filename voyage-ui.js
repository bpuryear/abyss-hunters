import {watchReport,voyageInfo,advanceVoyage,arrived} from './voyage.js'
import {voyageChart} from './voyage-chart.js'
import {clock} from './operations.js'
import {schedule} from './traffic.js'
import {fleets,regions} from './regions.js'
import {roster,patrolWindow} from './breakwater.js'

// The passage clock only runs while the chart is open and visible.
export function openVoyage(c,panel,save,enter,cancel,leave,signal,conflict){
  const v=c.voyage
  const {dispatch,weather,knots,adjustment,directAt,tenderAt}=voyageInfo(c,v)
  const base=patrolWindow(c,v.job)
  function closure(route){
    const {closes,opens,slot}=schedule(c,v.job,route)
    return 'Closed '+clock(closes)+'–'+clock(opens)+' · '+fleets[c.region][slot].name
  }
  const crossings={direct:closure('direct'),tender:closure('tender')}
  const news=c.fleet[2]===2?'Skeld offline. Extra minute confirmed.':
    c.fleet[3]===2?'Tern has left the area.':c.fleet[1]===2?'Kelda out of service. Supply runs suspended.':
    ['Sea calm. Return marker moved inshore.','Settled seas. Regular passage marks in place.','Gale warning. Return marker moved 400 m out.'][['Calm','Settled','Gale'].indexOf(weather)]

  let rate=0,last=performance.now(),fraction=0,handle,checkpoint=v.elapsed
  const get=q=>panel.querySelector(q)
  const button=(key,label)=>'<button data-sail="'+key+'">'+label+'</button>'
  panel.innerHTML=`<section class="crossingSheet">
    <header><h2 id="panelTitle">${roster[v.job].title}</h2><span>${regions[c.region].coast} · DAY ${c.turn}</span></header>
    <div class="coursePlot"></div>
    <div class="sailStats"><span>${weather} · ${knots} kn</span><span id="miles"></span><span id="elapsed"></span></div>
    <div class="wire"></div><section id="message"></section><div id="voyageKeys"></div>
    <footer>${button('back','Cancel passage')}<span id="saved"></span>${button('leave','Return to title')}</footer>
  </section>`
  function store(){
    const saved=save()
    get('#saved').textContent=saved===null?'Campaign changed in another tab · Esc to review':
      saved?'Saved in Historical theatres':'Save unavailable · keep this window open'
    checkpoint=v.elapsed
    return saved
  }
  function draw(){
    const info=voyageInfo(c,v)
    get('.coursePlot').innerHTML=voyageChart(c,v)
    get('#miles').textContent=info.travelled.toFixed(2)+' km sailed'
    get('#elapsed').textContent=clock(v.elapsed)+' elapsed'
    const approaching=!v.route
    const remaining=(approaching?dispatch:info.arrival)-v.elapsed
    const message=get('#message'),keys=get('#voyageKeys')
    const crossing=v.route?'Main exit · '+crossings[v.route]+' on patrol clock':
      'Harbour office · Main exit closures below use the patrol clock. Blue marks show crossing traffic.'
    const bulletin=v.elapsed>=dispatch?crossing:v.elapsed>=Math.floor(dispatch/2)?'Fleet radio · '+news:
      watchReport(c)+' Dispatch at '+clock(dispatch)+'.'
    if(get('.wire').textContent!==bulletin)get('.wire').textContent=bulletin
    const phase=remaining?'sailing':approaching?'dispatch':'arrived'
    if(phase==='sailing'){
      message.textContent=(approaching?'Proceed to dispatch for route orders':v.route==='direct'?'Direct passage · patrol window +'+adjustment+' s':'Tender booked · service after patrol')+' · '+clock(remaining)+' remaining'
    }
    if(keys.dataset.phase!==phase){
      // Preserve keyboard navigation without pulling focus away from the footer.
      const replacingFocus=keys.contains(document.activeElement)
      keys.dataset.phase=phase
      if(phase==='dispatch'){
        message.textContent='Fleet dispatch · Take extra time or book service on return.'
        const lastDay=c.turn===5||c.fleet.slice(0,3).filter(n=>n!==2).length===1
        keys.innerHTML=button('direct',`Direct · sail ${clock(directAt-dispatch)}<small>${crossings.direct}</small><small>Patrol ${clock(base+adjustment)} (+${adjustment} s) · no service</small>`)+
          button('tender',`Tender · sail ${clock(tenderAt-dispatch)}<small>${crossings.tender}</small><small>Patrol ${clock(base-15)} (−15 s) · ${lastDay?'No service needed after a final win':'compartment repairs'}</small><small>Up to 2 torpedoes and 1 kit on return</small>`)
      }else if(phase==='arrived'){
        message.textContent=(v.route==='direct'?'Direct passage complete':'Tender arranged for return')+' · Patrol window '+clock(base+info.window)+' · '+roster[v.job].task+'.'
        keys.innerHTML=button('enter','Begin patrol')
      }else keys.innerHTML=[0,1,32,128].map(n=>button(n,n?n+'×':'Pause')).join('')
      if(replacingFocus)keys.querySelector('button').focus()
    }
    if(phase==='sailing'&&!rate)message.textContent+=' · Choose speed'
    if(phase==='sailing')for(const b of keys.children)b.setAttribute('aria-pressed',String(+b.dataset.sail===rate))
  }
  function setRate(value){
    last=performance.now()
    rate=value
    draw()
    if(!rate)store()
  }
  function tick(){
    if(!rate)return
    const now=performance.now()
    fraction+=rate*Math.min(1,(now-last)/1000)
    last=now
    const n=Math.floor(fraction)
    if(!n)return
    fraction-=n
    const before=v.elapsed
    if(advanceVoyage(c,n)){
      signal()
      fraction=0
      setRate(0)
    }else{
      if(before<Math.floor(dispatch/2)&&v.elapsed>=Math.floor(dispatch/2))signal()
      draw()
      if(v.elapsed-checkpoint>=30)store()
    }
  }
  function hide(){if(document.hidden)setRate(0)}
  function close(next){
    clearInterval(handle)
    document.removeEventListener('visibilitychange',hide)
    window.removeEventListener('pagehide',store)
    panel.removeEventListener('cancel',escape)
    panel.removeEventListener('click',click)
    if(store()===null)conflict()
    else next()
  }
  function escape(e){e.preventDefault();close(leave)}
  function click(e){
    const action=e.target.closest('[data-sail]')?.dataset.sail
    if(!action)return
    e.stopPropagation()
    if(action==='leave')close(leave)
    else if(action==='back')close(cancel)
    else if(action==='enter'&&arrived(c))close(()=>enter(v.job))
    else if(['direct','tender'].includes(action)&&v.elapsed===dispatch&&!v.route){
      v.route=action
      store()
      setRate(0)
    }else if(['0','1','32','128'].includes(action))setRate(+action)
  }
  panel.addEventListener('click',click)
  panel.addEventListener('cancel',escape)
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pagehide',store)
  setRate(0)
  get('#voyageKeys button')?.focus()
  handle=setInterval(tick,100)
}
