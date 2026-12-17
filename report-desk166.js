import {recordedOutcome} from './contact-status.js'
import {hasSurveyCard} from './survey.js'
import './report-desk166.css'
import {drawReportMap} from './report-map166.js'
import {reportRows} from './ledger166.js'
import {clock} from './operations.js'

export function mountReports(root,s){
  root.innerHTML=`
    <header><nav aria-label="Filter by reporting station"></nav>
      <span>SABLE &nbsp; / &nbsp; ${clock(s.time)} &nbsp; · &nbsp; PAUSED</span>
      <button id="closeReports" data-act="close">Return to patrol</button></header>
    <div id="reportTime">
      <output aria-live="polite"></output>
      <button id="olderReport">Earlier</button>
      <input aria-label="Report history time" type="range" step="1">
      <button id="newerReport">Later</button>
      <button id="latestReport">Now</button>
    </div>
    <div class="reportGrid">
      <canvas width="560" height="354" aria-label="Reported positions. Select a contact from the list for details."></canvas>
      <div id="reportRows"></div>
    </div>
    <footer><div><strong></strong><div id="reportHistory"></div></div><small id="requestHint"></small><button id="requestReport"></button></footer>`
  const find=q=>root.querySelector(q)
  const canvas=find('canvas'),list=find('#reportRows'),history=find('#reportHistory')
  const request=find('#requestReport'),b=s.battle
  let sheet=null,id=null,hits=[]
  const reports=b.reports166
  const time=find('#reportTime input'),older=find('#olderReport'),newer=find('#newerReport')
  const latest=find('#latestReport'),hint=find('#requestHint')
  time.min=reports.at(-1)?.time??s.time
  time.max=s.time
  time.value=s.time
  function seek(t){
    const source=document.activeElement
    time.value=t
    render()
    if(source?.disabled||!source?.isConnected)time.focus()
  }
  time.oninput=()=>render()
  older.onclick=()=>{
    // From now, skip the newest record already displayed if there is a previous one.
    const t=+time.value
    const before=t===s.time&&reports.length>1?reports[0].time:t
    const entry=reports.find(r=>r.time<before)
    if(entry)seek(entry.time)
  }
  newer.onclick=()=>seek(reports.findLast(r=>r.time>+time.value)?.time??s.time)
  latest.onclick=()=>seek(s.time)
  const tabs=['All','Sonar','Radar','Periscope','Visual'].map(name=>{
    const button=document.createElement('button')
    button.dataset.sheet=name
    button.textContent=name
    button.onclick=()=>{sheet=name==='All'?null:name;render()}
    find('nav').append(button)
    return button
  })
  function render(){
    const at=+time.value,prior=at<s.time
    const written=reports.filter(r=>r.time<=at)
    const rows=reportRows({time:at,battle:{reports166:written}},sheet)
    find('#reportTime').hidden=+time.min===s.time
    find('#reportTime output').textContent=(prior?'History · ':'Now · ')+clock(at)
    root.classList.toggle('past',prior)
    older.disabled=at<=Number(time.min)
    newer.disabled=latest.disabled=!prior
    time.setAttribute('aria-valuetext',clock(at))
    if(!rows.some(r=>r.id===id))id=rows[0]?.id??null
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.sheet===(sheet??'All')))
    list.replaceChildren()
    for(const r of rows){
      const button=document.createElement('button')
      button.innerHTML='<strong></strong><time></time><small></small><span></span>'
      button.firstChild.textContent=r.name
      button.children[1].textContent=clock(r.time)
      button.children[2].textContent=prior?r.station+' · Recorded':r.station+(r.age?' · '+clock(r.age)+' ago':' · Just in')
      button.lastChild.textContent=r.expired?'Expired':prior?'Until '+clock(r.time+180):clock(180-r.age)+' left'
      button.classList.toggle('expired',r.expired)
      button.setAttribute('aria-pressed',String(r.id===id))
      button.onclick=()=>{id=r.id;render();list.querySelector('[aria-pressed=true]').focus()}
      list.append(button)
    }
    if(!rows.length)list.textContent=prior?'No reports at this time.':'No reports yet.'
    hits=drawReportMap(canvas,s,sheet,id,at)
    const selected=rows.find(r=>r.id===id)
    const outcome=selected&&recordedOutcome(s,selected.id,at)
    find('footer strong').textContent=selected?selected.name+' · '+(outcome||'Report history'):'Crew reports'
    history.replaceChildren()
    if(selected){
      for(const entry of written.filter(r=>r.id===id)){
        const jump=document.createElement('button')
        jump.textContent=clock(entry.time)+' '+entry.station
        jump.onclick=()=>{
          sheet=null
          seek(entry.time)
          time.focus()
        }
        history.append(jump)
      }
    }else history.textContent='Positions stay where the crew marked them.'
    request.hidden=prior||!sheet
    hint.hidden=!request.hidden
    hint.textContent=prior?'Choose Now to request a report.':'Choose a station to request a report.'
    request.disabled=!!b.observation||!hasSurveyCard(s)
    request.textContent=b.observation?'Report in progress':request.disabled?'All contacts current':'Request '+sheet+' · 12 s'
  }
  request.onclick=()=>{
    if(+time.value!==s.time||!sheet)return
    find('#closeReports').click()
    document.dispatchEvent(new CustomEvent('surveyStation',{detail:sheet}))
  }
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height
    let best=19
    for(const hit of hits){
      const d=Math.hypot(x-hit.x,y-hit.y)
      if(d<best){best=d;id=hit.id}
    }
    render()
  }
  render()
  tabs[0].focus()
}
