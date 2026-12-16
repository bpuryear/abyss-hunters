import {newCaptain,loadCaptain,saveCaptain,captainKey} from './captain-save.js'
import {captainForm,patrolBoard} from './captain-ui.js'
import {startCareerPatrol} from './captain-patrol.js'

const assignment=c=>c.mission==='ferry'?'Ferry request':'Free patrol'
const date=(c,elapsed)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'UTC'}).format(Date.parse(c.departure)+1000*elapsed).replace(',',' ·')+' UTC'
function escapeName(name){
  return name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

export function captainFlow(show,launch,button,home){
  let captain,expected
  function refresh(){
    const {career,replay,raw,error}=loadCaptain()
    const resume=document.getElementById('continueCareer')
    resume.hidden=!career&&!(error&&raw)
    resume.dataset.hint=career?'Commander '+career.name+' · '+career.boat+' · '+assignment(career)+' · '+date(career,replay.state.time):'Campaign checkpoint unreadable.'
  }
  window.addEventListener('storage',e=>{
    if(!document.getElementById('home').hidden&&(!e.key||e.key===captainKey))refresh()
  })
  function create(name=''){
    captainForm(show,entered=>{
      if(!newCaptain(entered,'free'))return create('')
      function choices(){
        const prior=loadCaptain()
        patrolBoard(show,entered,mission=>{
          const sail=()=>{
            const appointment=newCaptain(entered,mission)
            const state=startCareerPatrol(mission)
            const inputs=[[0,'ocean207-2',0,'manual']]
            const result=saveCaptain(appointment,state,inputs,prior.raw)
            if(!result.ok)return failed(result.reason,false)
            captain=appointment
            expected=result.raw
            launch(state,inputs)
          }
          if(!prior.raw)return sail()
          show('Replace saved campaign?','<p>Starting this patrol will replace '+(prior.career?'Commander '+escapeName(prior.career.name)+'’s campaign':'the unreadable campaign checkpoint')+'. Single patrol saves stay separate.</p><button id="replaceCareer">Replace and sail</button><button id="keepCareer">Keep campaign</button>','')
          document.getElementById('replaceCareer').onclick=sail
          const keep=document.getElementById('keepCareer')
          keep.onclick=choices
          keep.focus()
        },()=>create(entered))
      }
      choices()
    },name)
  }
  function resume(){
    const slot=loadCaptain()
    if(!slot.career)return show('Campaign unavailable','<p>The saved patrol is missing or unreadable. No checkpoint has been changed.</p>')
    captain=slot.career
    expected=slot.raw
    launch(slot.replay.state,slot.replay.inputs,slot.replay)
  }
  function record(s){
    return '<p>Commander '+escapeName(captain.name)+' · Royal Navy<br>HMS Sable · Faslane<br>'+date(captain,s.time)+' · '+assignment(captain)+'</p>'
  }
  function pause(s){
    show('Patrol paused',record(s)+button('close','Resume')+button('saveCaptain','Save patrol')+button('settings','Settings')+button('leaveCareer','Leave'),'')
  }
  function failed(reason,atSea){
    const message=reason==='changed'?'Another tab changed the campaign. The newer save was kept.':reason==='invalid'?'This patrol could not be verified. The previous save was kept.':'Browser storage is unavailable. Check free space and try again.'
    show('Patrol not saved','<p>'+message+'</p>'+button(atSea?'menu':'close',atSea?'Back to patrol menu':'Back'),'')
  }
  function save(s,inputs,leave){
    const result=saveCaptain(captain,s,inputs,expected)
    if(!result.ok)return failed(result.reason,true)
    expected=result.raw
    if(leave)return home()
    show('Patrol saved',record(s)+button('close','Resume')+button('home','Title screen'),'')
  }
  function result(s){
    const {ferry,stormAt}=s.battle.career
    const outcome=ferry.responder==='Sable'?'Sable collected Morrow’s passengers.':ferry.responder==='Lark'?'Lark covered the ferry and missed her sailing.':'Morrow’s request is unresolved.'
    show(s.result==='win'?'Patrol 1 · Returned to port':'Patrol 1 · '+s.reason,
      record(s)+'<p>'+outcome+'</p>'+(stormAt?'<p>06:20 UTC · Storm closed North Haven.</p>':'')+
      '<p>Continue campaign restores the last at-sea checkpoint.</p>'+button('home','Title screen'),'',true)
  }
  return {create,resume,refresh,pause,save,result,record}
}
