import {watchEntries} from './watch-history.js'
import {clock} from './operations.js'

// The journal keeps the original log and the awarded cards separately.
// A new report mutates the card array in place, even at the 64-card cap.
export function recentWatch(){
  let log,latest,time,entries
  return state=>{
    const card=state.battle?.reports166?.[0]
    if(state.log!==log||card!==latest||state.time!==time){
      log=state.log
      latest=card
      time=state.time
      entries=watchEntries(state,time)
    }
    return entries
  }
}

export function mountRecent(history,rows,open){
  const recent=recentWatch()
  let pressed
  history.addEventListener('pointerdown',e=>{
    pressed=e.target.closest('[data-time]')?.dataset.time
  })
  function activate(e){
    const row=e.target.closest('[data-time]')
    if(!row||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.type==='keydown'){
      if(e.key!=='Enter'&&e.key!==' ')return
      e.preventDefault()
      if(e.repeat)return
    }
    row.focus({preventScroll:true})
    // Another event can arrive between pointer down and click.
    open(Number(e.detail&&pressed!=null?pressed:row.dataset.time))
    pressed=undefined
  }
  history.addEventListener('keydown',activate)
  history.addEventListener('click',activate)
  return s=>{
    if(!s.single){
      if(history.hasAttribute('data-recent')){
        history.replaceChildren()
        history.removeAttribute('data-recent')
      }
      rows(history,s.log,8)
      return false
    }
    const {lines,times}=recent(s)
    if(!history.hasAttribute('data-recent'))history.setAttribute('data-recent','')
    rows(history,lines,8,times)
    for(const [i,row] of Array.from(history.children).entries()){
      if(row.dataset.time!==String(times[i])||row.dataset.message!==lines[i]){
        row.dataset.time=times[i]
        row.dataset.message=lines[i]
        if(i===0){
          row.setAttribute('aria-live','polite')
          row.setAttribute('aria-atomic','true')
        }
        row.tabIndex=0
        row.setAttribute('role','button')
        row.setAttribute('aria-label',clock(times[i])+' '+row.textContent+' · Review depth')
        row.title='Review depth at '+clock(times[i])
      }
      row.classList.toggle('atClock',times[i]===s.time)
    }
    return s.log.includes(s.battle.report)
  }
}

// Keep the event in the live feed without implying older orders still apply.
// The full watch log and replay retain the message recorded at selection.
export function helmEvent(text){
  return text?.replace(/\. (?:Manual helm\. Heading, speed and depth orders|Helm orders|Helm) unchanged\.$/,'.')
}

// Look up the original message, before shortening it for the live feed.
// The journal is newest first and the same notice can recur.
export function priorReportStamp(s){
  const time=s.logTimes?.[s.log.indexOf(s.battle.report)]
  return Number.isInteger(time)&&time>=0&&time<s.time?clock(time):''
}
