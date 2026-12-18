import {keyFields,bindKeys} from './shortcuts.js'
const sections=['Controls','Display','Audio','Accessibility','Help']
const descriptions={
  balanced:'Full vessel detail. Moving deep water renders at reduced resolution.',
  high:'Full resolution throughout the scene, including deep water.',
  adaptive:'Adjusts the moving view up to 1,920 px wide to target 30 FPS. Pause for full detail.',
  economy:'Simplified waves and a 480 px width limit. Photos keep full detail.'
}
const toggle=(id,name)=>'<label>'+name+'<input id="'+id+'" type="checkbox"></label>'
function section(name,body){
  const id='settings-'+name.toLowerCase()
  return '<section id="'+id+'" aria-labelledby="'+id+'-title"><h3 tabindex="-1" id="'+id+'-title">'+name+'</h3>'+body+'</section>'
}
export function settingsPage(campaign=false){
  const links=sections.map(name=>{
    const key=name.toLowerCase()
    return '<button data-section="'+key+'" aria-controls="settings-'+key+'">'+name+'</button>'
  })
  return `<div id="settingsPage">
    <div role="navigation" aria-label="Settings sections">${links.join('')}</div>
    <div id="settingsScroll">
    ${section('Controls',`
      ${keyFields()}
      <dl class="keyGuide">
        <div><dt>Center on Sable</dt><dd>Home</dd></div>
        <div><dt>Back or pause menu</dt><dd>Esc</dd></div>
      </dl>
      <p>Open ocean · O and H layout shortcuts retired.</p>
      ${toggle('assist','Pause on events')}
      ${toggle('convoyStops','Stop at convoy reports during Next event')}`)}
    ${section('Display',`
      <label>Exterior graphics<select id="quality" aria-describedby="qualityNote">
        <option value="balanced">Balanced</option><option value="high">High</option>
        <option value="adaptive">Adaptive</option><option value="economy">Economy</option>
      </select></label>
      <p id="qualityNote"></p>
      ${toggle('followHits','Automatic camera at 1×')}
      ${toggle('statsOn','Show FPS and frame time')}`)}
    ${section('Audio',`
      <label>Volume <output for="volume" id="volumeLevel"></output><input id="volume" type="range" min="0" max="100"></label>
      ${toggle('muted','Mute')}`)}
    ${section('Accessibility',`
      <label>Interface size<select id="scale">${[90,100,110,120].map(x=>'<option value="'+x+'">'+x+'%</option>').join('')}</select></label>
      ${toggle('highContrast','High contrast')}
      ${toggle('reduceMotion','Reduce camera motion')}
      <p id="motionNote"></p>
      <label>Crew captions<input id="captions" type="checkbox" aria-describedby="captionHelp"></label>
      <p id="captionHelp">Captions last 3 seconds, even when muted. Warnings stay visible.</p>
      <div id="settingsPreview" role="group" aria-labelledby="previewTitle">
        <span id="previewTitle">Preview</span>
        <span id="sampleWarning">Water 45% · Draining</span>
        <span id="sampleCaption">Crew · Order acknowledged</span>
      </div>`)}
    ${section('Help',`
      <h4>Quick patrol</h4>
      <p>Practice pausing, opening the chart and finding Orders. Each tip disappears after you use the control.</p>
      <button id="replayTips">Replay Quick tips</button>
      <p id="tipStatus" role="status"></p>
      <h4>Helm</h4><p>Tab to a reading and press Enter. Use the arrow keys to change the order and Escape to finish.</p>
      <h4>Contacts</h4><p>You always command Sable. Each contact shows whether selecting it moves the camera. Home returns the view to Sable and keeps your selection.</p>
      <h4>Chart</h4><p>Tab to the chart. Pan with the arrows and zoom with + or −. Press Enter to browse names. In Measure, Enter marks the center and Shift with an arrow pans in smaller steps.</p>
      <h4>Save and return</h4><p>Press Escape to open Pause. ${campaign?'Choose Save patrol to keep your progress. Choose Leave to save and leave or return to the title without saving. Continue campaign restores your last save.':'Choose Save / Load to review your manual checkpoint. A readable backup appears if that save fails. Tab recovery is on the title screen.'}</p>`)}
    </div>
  </div>`
}

export function bindSettings(panel,prefs,apply,resetQuality,applyKeys){
  const get=id=>panel.querySelector('#'+id)
  const scroll=get('settingsScroll')
  const links=[...panel.querySelectorAll('[data-section]')]
  const headings=links.map(link=>get('settings-'+link.dataset.section+'-title'))
  function mark(index){
    links.forEach((link,i)=>{
      if(i===index)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
  }
  function track(){
    const {top,bottom}=scroll.getBoundingClientRect()
    const active=panel.ownerDocument.activeElement
    if(scroll.contains(active)&&active.matches('input,select,button')){
      const rect=active.getBoundingClientRect()
      if(rect.top>=top&&rect.bottom<=bottom)return mark(headings.findIndex(h=>h.parentElement.contains(active)))
    }
    const atEnd=scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<2
    mark(atEnd?links.length-1:Math.max(0,headings.findLastIndex(h=>h.getBoundingClientRect().top<=top+32)))
  }
  scroll.onscroll=track
  scroll.addEventListener('focusin',e=>{
    if(e.target.matches('input,select,button')){
      (e.target.closest('label')||e.target).scrollIntoView({block:'nearest'})
      track()
    }
  })
  links.forEach((link,i)=>{
    link.onclick=()=>{
      const heading=headings[i]
      heading.focus({preventScroll:true})
      scroll.scrollTop+=heading.getBoundingClientRect().top-scroll.getBoundingClientRect().top-10
      mark(i)
    }
    link.onkeydown=e=>{
      const delta={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
      if(!delta)return
      e.preventDefault()
      links[(i+delta+links.length)%links.length].focus()
    }
  })
  function preview(){
    get('qualityNote').textContent=descriptions[prefs.quality]
    get('volumeLevel').value=Math.round(prefs.volume*100)+'%'
    get('sampleCaption').hidden=!prefs.captions
    get('followHits').disabled=!!prefs.reduceMotion
    get('motionNote').textContent=prefs.reduceMotion?'Automatic camera cuts are suspended. Manual camera controls stay available.':'Limits automatic camera cuts and interface movement.'
  }
  for(const key of ['muted','assist','convoyStops','followHits','stats','highContrast','reduceMotion','captions']){
    const el=get(key==='stats'?'statsOn':key)
    el.checked=!!prefs[key]
    el.onchange=()=>{
      prefs[key]=el.checked
      preview()
      apply()
      if(key==='captions')get('settingsPreview').scrollIntoView({block:'nearest'})
    }
  }
  const quality=get('quality'),scale=get('scale'),volume=get('volume')
  quality.value=prefs.quality
  quality.onchange=()=>{prefs.quality=quality.value;resetQuality();preview();apply()}
  scale.value=prefs.scale
  scale.onchange=()=>{prefs.scale=+scale.value;apply();scale.closest('label').scrollIntoView({block:'nearest'});track()}
  volume.value=Math.round(prefs.volume*100)
  volume.oninput=()=>{prefs.volume=volume.value/100;preview();apply()}
  bindKeys(panel,prefs,applyKeys)
  preview()
  mark(0)
  links[0].focus()
}
