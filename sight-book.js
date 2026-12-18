import {sightLabels,sightContacts} from './sight-notes.js'
import {subjectName} from './theatre-ui.js'
import {clock} from './operations.js'
import './sight-book.css'

// Generic recognition sketches. No data from the picked mesh enters these cards.
const profiles={
  Merchant:'M2 19H8V9H22V19H30V6H32L44 16H41L32 10V19H55V6H57L69 16H66L57 10V19H78L88 16L82 25H7Z',
  Escort:'M1 20H21V16H25V13H32V9H34V2H36V9H39V14H43V8H49V14H56V10H66V17H71V15H75V17H88L81 24H9Z',
  Submarine:'M2 21L9 19H40V12H44V5H46V12H51V19H72Q83 19 87 23H3Z'
}
const degrees=n=>String(n).padStart(3,'0')+'°'
export function mountBook($,{sea,state,order,refresh}){
  $('mastBank').insertAdjacentHTML('beforeend','<button id="openSights" hidden aria-controls="sightBook"></button>')
  $('game').insertAdjacentHTML('beforeend',`
    <section id="sightBook" hidden aria-label="Captain’s notebook">
      <header>Captain’s notebook<button id="closeSights" aria-label="Close notebook">×</button></header>
      <div id="sightPick">
        <span id="sightHint" role="status"></span><button id="markSight" disabled>Mark</button>
      </div>
      <div id="sightPages" hidden>
        <div id="sightEntry" aria-live="polite"></div>
        <div id="sightOrigin"></div>
        <div id="sightPrivacy">Private note · Weapons unchanged</div>
        <div id="sightActions">
          <button id="prevSight" aria-label="Previous sight">‹</button>
          <button id="identifySight" aria-controls="sightCards">Identify</button>
          <button id="nextSight" aria-label="Next sight">›</button>
        </div>
        <div id="sightCards" hidden>
          ${sightLabels.map(label=>`<button data-label="${label}"><svg viewBox="0 0 90 28" aria-hidden="true"><path fill="currentColor" d="${profiles[label]}"/></svg>${label}</button>`).join('')}
          <button data-label="">Leave unidentified</button>
        </div>
        <label>My chart link<select id="sightLink"></select></label>
      </div>
    </section>`)
  const book=$('sightBook'),mark=$('markSight'),cards=$('sightCards'),link=$('sightLink'),open=$('openSights')
  let index=-1,chartOpen=false,point,priorLinks,washed=false
  function clear(message='Click a ship in the lens'){
    point=null
    mark.disabled=true
    $('sightHint').textContent=message
  }
  function hit(x,y){
    const rect=$('sea').getBoundingClientRect(),lens=$('lens').getBoundingClientRect()
    const px=(x+1)*rect.width/2+rect.left-lens.left-lens.width/2
    const py=(1-y)*rect.height/2+rect.top-lens.top-lens.height/2
    return Math.hypot(px,py)<lens.width/2-2&&sea().scopePick(x,y)
  }
  $('lens').onclick=e=>{
    const rect=$('sea').getBoundingClientRect()
    const x=2*(e.clientX-rect.left)/rect.width-1,y=1-2*(e.clientY-rect.top)/rect.height
    if(!hit(x,y))return clear(sea().scopeWash?'Wash · Lens covered':'No ship here · Try again')
    point={x,y}
    $('sightHint').textContent='Ship at '+degrees(sea().scopeBearing)
    mark.disabled=false
  }
  mark.onclick=()=>{
    if(!point||!hit(point.x,point.y))return clear('Sight lost · Pick again')
    if(!order(state(),'markSight',sea().scopeBearing))return
    index=state().battle.sights.length-1
    cards.hidden=true
    clear('Pick another ship')
    refresh()
    $('identifySight').focus({preventScroll:true})
  }
  open.onclick=()=>{chartOpen=!chartOpen;refresh()}
  $('closeSights').onclick=()=>{chartOpen=false;refresh();open.focus()}
  function page(step){index+=step;cards.hidden=true;refresh()}
  $('prevSight').onclick=()=>page(-1)
  $('nextSight').onclick=()=>page(1)
  $('identifySight').onclick=()=>{cards.hidden=!cards.hidden;refresh()}
  for(const button of cards.children)button.onclick=()=>{
    order(state(),'labelSight',[index,button.dataset.label||null])
    cards.hidden=true
    refresh()
    $('identifySight').focus({preventScroll:true})
  }
  link.onchange=()=>{order(state(),'linkSight',[index,link.value||null]);refresh()}
  function update(s,active){
    const notes=s?.battle?.sights??[]
    open.hidden=!notes.length
    if(active||$('mastBank').hidden)chartOpen=false
    book.hidden=!active&&!(chartOpen&&notes.length)
    open.setAttribute('aria-expanded',String(chartOpen))
    const caption='Notes · '+notes.length
    if(notes.length&&open.textContent!==caption)open.textContent=caption
    if(book.hidden)return
    $('closeSights').hidden=active
    $('sightPick').hidden=!active
    $('sightPages').hidden=!notes.length
    if(!notes.length)return
    if(!notes[index])index=notes.length-1
    const note=notes[index]
    $('prevSight').disabled=index===0
    $('nextSight').disabled=index===notes.length-1
    const entry='Sight '+String(index+1).padStart(2,'0')+' · '+(note.label?note.label+' (tentative)':'Unidentified')
    if($('sightEntry').textContent!==entry)$('sightEntry').textContent=entry
    $('sightOrigin').textContent='Recorded · Lens · '+clock(note.time)+' · '+degrees(note.bearing)
    $('identifySight').textContent=cards.hidden?note.label?'Revise':'Identify':'Close cards'
    $('identifySight').setAttribute('aria-expanded',String(!cards.hidden))
    for(const button of cards.children)button.setAttribute('aria-pressed',String(button.dataset.label===(note.label||'')))
    const contacts=sightContacts(s)
    const signature=contacts.map(c=>c.id).join(',')
    if(priorLinks!==signature){
      link.replaceChildren(new Option('Unlinked',''),...contacts.map(c=>new Option(subjectName(s,c.id),c.id)))
      priorLinks=signature
    }
    if(link.value!==(note.link||''))link.value=note.link||''
  }
  return {update,clear,
    wash(value){if(washed!==value){washed=value;clear(value?'Wash · Lens covered':undefined)}},
    reset(){clear();chartOpen=false;book.hidden=true;cards.hidden=true;index=-1;priorLinks=null}
  }
}
