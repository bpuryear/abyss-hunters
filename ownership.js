import './ownership.css'

// Camera changes never transfer the helm. Only display names supplied by
// the existing camera label, never inspect the underlying contact list.
export function mountOwnership(watch,center){
  const back=document.createElement('button')
  back.dataset.act='returnSable'
  back.setAttribute('aria-keyshortcuts','Home')
  back.textContent='Orders to Sable · Return [Home]'
  back.hidden=true
  watch.lastElementChild.before(back)
  const caption=document.createElement('span')
  center.append(caption)
  const title=center.title
  const survey=mountSurvey()
  return (battle,external,remote,wake,s)=>{
    survey(s)
    back.hidden=!external||!battle||!remote
    const mode=!battle?'':wake?'event':remote?'observer':'own'
    if(watch.dataset.mode!==mode)watch.dataset.mode=mode
    const chartMode=!battle?'':remote?'observer':'own'
    if(center.dataset.mode!==chartMode){
      center.dataset.mode=chartMode
      caption.textContent=!battle?'':remote?'Sable [Home]':'Your boat · Sable'
      const hint=battle?'Follow your boat, Sable (Home). Orders always go to Sable.':title
      center.title=hint
      center.setAttribute('aria-label',hint)
      if(battle)center.setAttribute('aria-keyshortcuts','Home')
      else center.removeAttribute('aria-keyshortcuts')
    }
  }
}

function mountSurvey(){
  const panel=document.createElement('section')
  panel.id='surveyStations'
  panel.hidden=true
  panel.setAttribute('aria-label','Observation stations aboard Sable')
  panel.innerHTML=`<div><b>Sable · Watch</b><small></small></div>
    <div role="group" aria-label="Choose observation station">
      <button type="button">Sonar</button>
      <button type="button">Periscope</button>
      <button type="button">Visual</button>
    </div>
    <output role="status"></output>`
  document.getElementById('unitList').before(panel)
  const buttons=panel.querySelectorAll('button')
  const progress=panel.querySelector('small'),report=panel.querySelector('output')
  for(const button of buttons)button.onclick=()=>{
    document.dispatchEvent(new CustomEvent('surveyStation',{detail:button.textContent}))
  }
  return s=>{
    const b=s?.battle
    panel.hidden=!b?.survey164
    if(panel.hidden)return
    const observation=b.observation
    const remaining=observation?Math.max(0,Math.ceil(observation.until-s.time)):0
    const complete=s.contacts.every(c=>c.role==='Traffic'||b.seen164?.[c.id]===true)
    const label=remaining?observation.station+' · '+remaining+' s':complete?'All reported':'Choose station'
    if(progress.textContent!==label)progress.textContent=label
    const expiry=Math.min(...Object.values(b.reportUntil??{}))-s.time
    const countdown=Number.isFinite(expiry)?' · Next expiry '+expiry+' s':''
    const message=(b.discovery||'Choose a station for a 12 s report')+countdown
    if(report.textContent!==message)report.textContent=message
    for(const button of buttons){
      const disabled=!!observation||complete||!!s.result
      if(button.disabled!==disabled)button.disabled=disabled
      const pressed=String(remaining>0&&button.textContent===observation.station)
      if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed)
    }
  }
}
