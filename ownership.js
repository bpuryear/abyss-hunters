import {hasSurveyCard} from './survey.js'
import './ownership.css'

// Camera changes never transfer the helm. Only display names supplied by
// the existing camera label, never inspect the underlying contact list.
export function mountOwnership(watch,center){
  const back=document.createElement('button')
  back.dataset.act='returnSable'
  back.setAttribute('aria-keyshortcuts','Home')
  back.textContent='Return to Sable [Home]'
  back.hidden=true
  watch.lastElementChild.before(back)
  const caption=document.createElement('span')
  center.append(caption)
  const title=center.title
  const survey=mountSurvey()
  return (battle,external,remote,wake,s,inSidebar,canAdvance)=>{
    survey(s,inSidebar,canAdvance)
    back.hidden=!external||!battle||!remote
    const mode=!battle?'':wake?'event':remote?'observer':'own'
    if(watch.dataset.mode!==mode)watch.dataset.mode=mode
    const chartMode=!battle?'':remote?'observer':'own'
    if(center.dataset.mode!==chartMode){
      center.dataset.mode=chartMode
      caption.textContent=!battle?'':remote?'Sable [Home]':'Center on Sable'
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
  panel.innerHTML=`<div><b>Watch</b><small></small></div>
    <div role="group" aria-label="Choose observation station">
      <button type="button">Sonar</button>
      <button type="button">Periscope</button>
      <button type="button">Visual</button>
      <button type="button" hidden>Radar</button>
    </div>
    <output role="status"></output>`
  document.getElementById('unitList').before(panel)
  const buttons=panel.querySelectorAll('button')
  const open=document.createElement('button')
  open.type='button'
  open.id='openReports'
  open.textContent='Contact log'
  open.onclick=()=>document.dispatchEvent(new Event('openReports'))
  panel.firstElementChild.append(open)
  const progress=panel.querySelector('small'),report=panel.querySelector('output')
  for(const button of buttons)button.onclick=()=>{
    document.dispatchEvent(new CustomEvent('surveyStation',{detail:button.textContent}))
  }
  return (s,inSidebar,canAdvance)=>{
    const b=s?.battle
    panel.hidden=!b?.survey164
    if(panel.hidden)return
    buttons[1].hidden=!!b.career?.war
    buttons[3].hidden=open.hidden=!b.reports166
    const observation=b.observation
    const remaining=observation?Math.max(0,Math.ceil(observation.until-s.time)):0
    const complete=!hasSurveyCard(s)
    const label=remaining?remaining+' s':complete?(b.reports166?'All current':'All reported'):b.reports166?'12 s/report':'Choose station'
    if(progress.textContent!==label)progress.textContent=label
    const hint=!b.reports166?' · In progress':canAdvance?' · N to advance':''
    const message=remaining?observation.station+hint:
      b.discovery||(b.reports166?'Choose a station for a report':'Choose a station for a 12 s report')
    // Completed reports already appear in the timestamped chart history.
    const archived=!!(inSidebar&&b.reports166&&b.discovery&&b.discovery!=='All reports received'&&!remaining)
    const hidden=archived||!!(b.reports166&&!remaining&&!b.discovery)
    if(report.hidden!==hidden)report.hidden=hidden
    if(report.textContent!==message)report.textContent=message
    for(const button of buttons){
      const disabled=!!observation||complete||!!s.result
      if(button.disabled!==disabled)button.disabled=disabled
      const pressed=String(remaining>0&&button.textContent===observation.station)
      if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed)
    }
  }
}
