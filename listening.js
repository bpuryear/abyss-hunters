import './listening.css'
import {waterColumn} from './pressure.js'

const channels=['Mix','Hull','Drive','Water']
const sections=['Drive','Helm','Trim']

// Read only the boat and the seabed at its current position. These are
// condition captions, so they remain useful even with audio disabled.
export function mountListening(stage,onFocus,onClose,onMove){
  const panel=document.createElement('section')
  panel.id='listening'
  panel.hidden=true
  panel.setAttribute('aria-label','Own boat sound monitor')
  panel.innerHTML=`<header><strong>Sable</strong><span></span>
      <button type="button" data-dock aria-label="Move monitor to left" title="Move monitor to left">←</button>
      <button type="button" aria-label="Close sound monitor" title="Close sound monitor (U or Esc)">×</button></header>
    <div role="group" aria-label="Emphasize a sound">
      ${channels.map(label=>`<button type="button" data-listen="${label.toLowerCase()}" title="${label==='Mix'?'Hear the full mix':label==='Hull'?'Hear hull stress, scraping, pumps, leaks and depth changes':'Emphasize '+label.toLowerCase()+' sounds'}">${label}</button>`).join('')}
    </div>
    <dl>
      <dt>Hull</dt><dd></dd>
      <dt>Leaks</dt><dd></dd>
      <dt>Machinery</dt><dd></dd>
      <dt>Water</dt><dd></dd>
    </dl>`
  stage.append(panel)
  const status=panel.querySelector('header span')
  const buttons=panel.querySelectorAll('[data-listen]')
  const rows=panel.querySelectorAll('dd')
  const dock=panel.querySelector('[data-dock]')
  dock.onclick=()=>{
    const left=panel.classList.toggle('port')
    dock.title='Move monitor to '+(left?'right':'left')
    dock.setAttribute('aria-label',dock.title)
    dock.textContent=left?'→':'←'
    onMove?.()
  }
  panel.querySelector('header button:last-child').onclick=()=>onClose()
  for(const button of buttons)button.onclick=()=>onFocus(button.dataset.listen)
  function read(row,text,urgent=false){
    if(row.textContent!==text)row.textContent=text
    row.classList.toggle('attention',urgent)
  }
  let selection
  return (s,open,focus,paused,muted,volume=1)=>{
    panel.hidden=!open||!s
    if(panel.hidden)return
    if(selection!==focus){
      selection=focus
      for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.listen===focus))
      panel.dataset.focus=focus
    }
    read(status,[muted?'Muted':!volume?'Volume 0':'',paused?'Paused':''].filter(Boolean).join(' · ')||'Live',muted||!volume)
    const b=s.battle,pressure=b?.pressure
    const stress=Math.floor((pressure?.load??0)*100)
    const hull=pressure?.grounded?'Scraping':stress===100?'Straining':pressure?.load?'Creaking':'Quiet'
    read(rows[0],pressure?hull+' · '+stress+'% stress':'No stress gauge',!!pressure?.grounded||stress>=75)
    const leaks=sections.filter(key=>b?.own?.[key.toLowerCase()])
    read(rows[1],leaks.join(' · ')||'None',leaks.length>0)
    const speed=s.speed?Number(s.speed.toFixed(1))+' kn':'Stopped'
    read(rows[2],speed+' · Pumps '+(b?.pumping?'on':'off'))
    const depth=Math.round(s.depth)+' m'
    const clearance=pressure?Math.max(0,waterColumn(s).clearance):null
    const gap=clearance>0&&clearance<1?'<1':Math.floor(clearance)
    read(rows[3],depth+' deep'+(clearance===null?'':pressure.grounded?' · Grounded':' · '+gap+' m clear'),clearance!==null&&clearance<10)
  }
}
