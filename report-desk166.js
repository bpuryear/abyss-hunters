import './report-desk166.css'
import {drawReportMap} from './report-map166.js'
import {reportRows} from './ledger166.js'
import {clock} from './operations.js'

export function mountReports(root,s){
  root.innerHTML=`
    <header><nav aria-label="Filter by reporting station"></nav>
      <span>SABLE &nbsp; / &nbsp; ${clock(s.time)} &nbsp; · &nbsp; PAUSED</span>
      <button id="closeReports" data-act="close">Return to patrol</button></header>
    <div class="reportGrid">
      <canvas width="560" height="354" aria-label="Reported positions. Select a contact from the list for details."></canvas>
      <div id="reportRows"></div>
    </div>
    <footer><div><strong></strong><div id="reportHistory"></div></div><button id="requestReport"></button></footer>`
  const find=q=>root.querySelector(q)
  const canvas=find('canvas'),list=find('#reportRows'),history=find('#reportHistory')
  const request=find('#requestReport'),b=s.battle
  let sheet=null,id=null,hits=[]
  const tabs=['All','Sonar','Radar','Periscope','Visual'].map(name=>{
    const button=document.createElement('button')
    button.dataset.sheet=name
    button.textContent=name
    button.onclick=()=>{sheet=name==='All'?null:name;render()}
    find('nav').append(button)
    return button
  })
  function render(){
    const rows=reportRows(s,sheet)
    if(!rows.some(r=>r.id===id))id=rows[0]?.id??null
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.sheet===(sheet??'All')))
    list.replaceChildren()
    for(const r of rows){
      const button=document.createElement('button')
      button.innerHTML='<strong></strong><time></time><small></small><span></span>'
      button.firstChild.textContent=r.name
      button.children[1].textContent=clock(r.time)
      button.children[2].textContent=r.station+(r.age?' · '+clock(r.age)+' ago':' · Just in')
      button.lastChild.textContent=r.expired?'Expired':clock(180-r.age)+' left'
      button.classList.toggle('expired',r.expired)
      button.setAttribute('aria-pressed',String(r.id===id))
      button.onclick=()=>{id=r.id;render();list.querySelector('[aria-pressed=true]').focus()}
      list.append(button)
    }
    if(!rows.length)list.textContent='No reports yet. Choose a station to request one.'
    hits=drawReportMap(canvas,s,sheet,id)
    const selected=rows.find(r=>r.id===id)
    find('footer strong').textContent=selected?selected.name+' · Report history':'Crew reports'
    history.textContent=selected?b.reports166.filter(r=>r.id===id).map(r=>clock(r.time)+' '+r.station).join('   /   '):'Reports take 12 game seconds. Positions stay where the crew marked them.'
    request.hidden=!sheet
    request.disabled=!!b.observation||s.contacts.every(v=>v.role==='Traffic'||b.seen164[v.id]===true)
    request.textContent=b.observation?'Report in progress':request.disabled?'All contacts current':'Request '+sheet+' · 12 s'
  }
  request.onclick=()=>{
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
