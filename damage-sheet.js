import {diagram} from './diagram.js'
import {full,waterLevel,waterFlow,modules,repairPlan,tickIntegrity,pumpLimit} from './integrity.js'
import {advancePatch,patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'

const roomStatus=(m,bay,i)=>{
  const wet=m.rooms?.[i]
  const status=bay.bad?faults[i]:wet?'Sealed':'Sound'
  return wet?status+' · '+(wet===1?'&lt;1':Math.floor(wet/2))+'% water':status
}
const faults=['Speed limited','Slow turns','Depth locked']
const bays=m=>modules(m).slice(0,3).filter(b=>b.bad)
const level=m=>(m.water&&m.water<full/100?'&lt;1':Math.floor(100*waterLevel(m)))+'%'
const trend=(m,work,pumps)=>{
  const flow=waterFlow(m,work,pumps)
  return flow>0?'rising':flow<0?'falling':m.water?'holding':'dry'
}

// Forecast the currently visible leak and crew work only. No world step,
// hidden events, or random draws. A numeric action fixes a repair bay.
export function waterPreview(s,action){
  const b=s.battle,own={...b.own},repair=typeof action==='number'
  const job={own,patch:action==='patch'?{key:own.latest,remaining:patchSeconds}:b.patch&&{...b.patch}}
  const pumping=action==='pump'?!b.pumping:!repair&&action!=='patch'&&b.pumping
  const priority=repair?action:b.priority
  let working=repair?60:s.repairing
  const horizon=Math.min(60,s.deadline-s.time)
  for(let i=1;i<=horizon;i++){
    tickIntegrity(own,!!working,priority,pumping)
    if(own.water>=full)return {lost:i}
    if(working)working--
    advancePatch(job)
  }
  return {own,trend:trend(own,working,pumping)}
}
function outcome(s,action){
  const {own,lost,trend}=waterPreview(s,action)
  if(lost)return '<b>Flooded at +'+clock(lost)+'</b>'
  const left=bays(own).map(b=>b.name)
  return level(own)+' '+trend+' · '+(left.length?left.join(' + ')+' leaking':'sealed')
}
export function damageSheet(s,live=false){
  const b=s.battle,m=b.own,p=b.patch,offer=patchOffer(s),busy=s.repairing||p?.remaining
  const plan=repairPlan(m,b.priority)
  const state=s.repairing?(plan?.name??'Hull')+' repair · '+s.repairing+'s':
    p?.remaining?'Patching '+p.key+' · '+p.remaining+'s':b.pumping?'Pumping':'Crew ready'
  const row=(key,label,cost,blocked=false)=>'<div class="detailRow" data-bay="'+(key==='patch'?['drive','helm','trim'].indexOf(offer.key):key)+'"><button data-detail="'+key+'"'+(blocked?' disabled':'')+'>'+label+'</button><span>'+cost+'</span><span>'+(blocked?'Unavailable':outcome(s,key))+'</span></div>'
  const choices=[]
  if(!busy&&bays(m).length){
    choices.push(row('pump',b.pumping?'Stop pumps':'Start pumps',b.pumping?'Resume speed order':pumpLimit+' kn max · no kit'))
    if(offer)choices.push(row('patch','Patch '+offer.key[0].toUpperCase()+offer.key.slice(1),patchSeconds+'s · '+patchSpeed+' kn · 1 kit',offer.unsafe))
    for(let i=0;i<3;i++){
      const bay=modules(m)[i]
      if(bay.bad)choices.push(row(i,(bay.status==='Failed'?'Stabilize ':'Repair ')+bay.name,'60s stopped · 1 kit',!s.repairs))
    }
  }
  return `<section id="damageSheet">
    <div class="sheetLine"><strong>Sable · ${clock(s.time)}</strong><span>${state}</span><span>${s.repairs} kit${s.repairs===1?'':'s'} left</span><span>Boat water ${level(m)} · ${trend(m,s.repairing,b.pumping)}</span></div>
    <div class="cutawayScene">${diagram(modules(m),waterLevel(m)).replaceAll('watch-','sheet-')}</div>
    <div class="roomBar">
      ${modules(m).slice(0,3).map((bay,i)=>'<button disabled data-room="'+i+'" class="'+(bay.bad?'hurt':'')+'"><strong>'+bay.name+'</strong><span>'+roomStatus(m,bay,i)+'</span></button>').join('')}
    </div>
    <div class="lens"><button disabled data-room="-1">Full cutaway</button><span class="inspectHint">Compartment plan</span></div>
    <button class="sheetClock" data-act="sheetClock" disabled>Run 1×</button>
    <div class="sheetForecast">
    <div class="detailRow headings"><span>Crew orders</span><span>Cost</span><span>Water at ${clock(Math.min(s.deadline,s.time+60))}</span></div>
    <div class="detailRow"><strong>Current orders</strong><span>${busy?'Crew assigned':'No change'}</span><span>${outcome(s)}</span></div>
    ${choices.join('')}
    <p>${live?'Running at 1×.':'Paused.'} Estimates exclude new damage. ${offer?'One patch per battle. '+offer.left+(live?'s to choose.':'s to choose after resuming.'):p?'Emergency patch used.':''}</p></div>
  </section>`
}

// Keep the WebGL canvas and camera controls mounted during live inspection.
export function refreshSheet(sheet,s,live){
  sheet.dataset.live=String(live)
  sheet.querySelector('.sheetClock').textContent=live?'Pause':'Run 1×'
  const next=document.createElement('template')
  next.innerHTML=damageSheet(s,live)
  for(const part of ['.sheetLine','.sheetForecast']){
    const area=sheet.querySelector(part),fresh=next.content.querySelector(part)
    if(area.innerHTML!==fresh.innerHTML)area.replaceChildren(...fresh.childNodes)
  }
  for(const bay of sheet.querySelectorAll('.roomBar button')){
    const fresh=next.content.querySelector('[data-room="'+bay.dataset.room+'"]')
    bay.className=fresh.className
    bay.lastChild.textContent=fresh.lastChild.textContent
  }
}
