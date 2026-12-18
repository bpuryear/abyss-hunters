import {duration,patrolRemaining} from './captain-calendar.js'
import {speedLimit,waterMax,pumpRelease} from './speed-limit.js'
import {wearLimit,waterColumn} from './pressure.js'
import {damageWatch,respond} from './combat-watch.js'
import {unlocked} from './withdrawal.js'
import {repairChoices} from './repair-return.js'
import {forecast,order,projectedBoat,moveProjection} from './sim.js'
import {stationWatch} from './command-watch.js'
import {inside} from './battle.js'
import {blocked} from './traffic.js'
import {escortAt} from './crossing.js'
import {holdClock} from './hold-clock.js'
import {overflowPercent,closedAt,workrooms,suspended,chooseSupport,tickSupport,supportState} from './support.js'
import {nextJobs,crewMargin} from './support-cost.js'
import {diagram} from './diagram.js'
import {waterFlow,full,waterLevel,waterReadout,modules,repairPlan,tickIntegrity,pumpLimit} from './integrity.js'
import {advancePatch,patchBlocked,patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'

const roomStatus=(m,bay,i)=>{
  const wet=m.rooms?.[i]
  const status=bay.bad?faults[i]:wet?'Sealed':'Sound'
  return wet?status+' · '+(wet===1?'&lt;1':Math.floor(wet/2))+'% water':status
}
const faults=['Speed limited','Slow turns','Depth locked']
const bays=m=>modules(m).slice(0,3).filter(b=>b.bad)
const htmlLevel=level=>level.replace('<','&lt;')
function reading(m,work,pumps){
  const {level,trend}=waterReadout(m,work,pumps)
  return {level,trend:trend.toLowerCase()}
}

// Include known hull loads on boats with room strain. No world step,
// hidden events, or random draws. A numeric action fixes a repair bay.
export function waterPreview(s,action,assignment,seconds=60,access){
  const b=s.battle,own={...b.own},repair=typeof action==='number'
  const job={own,patch:action==='patch'?{key:own.latest,remaining:patchSeconds}:b.patch&&{...b.patch}}
  const copy=b.strain?projectedBoat(s):{single:s.single,repairs:s.repairs,time:s.time,battle:{...job,lastOwn:b.lastOwn,support:b.support}}
  if(b.strain){
    Object.assign(copy.battle,job)
    if(repair){
      copy.repairing=60
      copy.targetSpeed=0
    }
  }
  if(assignment!==undefined)chooseSupport(copy,assignment)
  let pumping=action==='pump'?!b.pumping:!repair&&action!=='patch'&&b.pumping
  if(b.strain)copy.battle.pumping=pumping
  const priority=repair?action:b.priority
  let stall,drained,kitAt,completion,peak=own.water,peakAt=0
  let working=repair?60:s.repairing
  const horizon=Math.min(seconds,s.deadline-s.time)
  for(let i=1;i<=horizon;i++){
    copy.time++
    if(b.strain){
      moveProjection(copy)
      if(!copy.hull)return {lost:i,hullLost:true}
    }
    tickIntegrity(own,!!working,priority,pumping,b.pumpFocus)
    if(own.water>=full)return {lost:i}
    if(working)working--
    advancePatch(copy.battle)
    if(suspended(copy))stall??=i
    else if(copy.battle.support?.active>=0){
      const prior=own.water,priorKits=copy.repairs
      if(tickSupport(copy)){
        if(assignment!==undefined&&own.rooms)completion={time:copy.time,rooms:own.rooms.slice()}
        drained=prior-own.water
        if(copy.repairs>priorKits)kitAt=copy.time
      }
    }
    if(b.strain&&copy.battle.watchJob){
      respond(copy)
      pumping=copy.battle.pumping
    }
    if(access)own.rooms.forEach((water,j)=>{if(water<closedAt)access[j]??=i})
    // Sample what the player will actually see after both crews have worked.
    if(own.water>peak){peak=own.water;peakAt=i}
  }
  const kits=copy.repairs-Number(repair||action==='patch')
  return {...(b.strain?{hull:copy.hull,limit:speedLimit(copy),targetSpeed:copy.targetSpeed}:{}),own,stall,drained,completion,kits,kitAt,peak,peakAt,support:copy.battle.support,...reading(own,working,pumping)}
}
// Compare both immediate orders at the end of the patch, before the
// following tick starts draining a sealed boat. Never sample future hits.
export function patchWater(s,offer){
  if(!offer||offer.unsafe||!s.battle.career?.war||s.deadline-s.time<patchSeconds)return
  function outcome(preview){
    if(preview.lost)return 'loss in '+preview.lost+'s'
    return preview.level+' water · '+(waterReadout(preview.own).leak?preview.trend:'leaks sealed')
  }
  const patch=waterPreview(s,'patch',undefined,patchSeconds)
  const skip=waterPreview(s,undefined,undefined,patchSeconds)
  const pair={patch:outcome(patch),skip:outcome(skip)}
  // Flooding ticks before the seal. Equal levels at completion can hide
  // different open bays. A sealed compartment can still contain water.
  if(!patch.lost&&!skip.lost&&pair.patch===pair.skip){
    const leaks=own=>bays(own).map(b=>b.name).join(' + ')
    const after=leaks(patch.own),before=leaks(skip.own)
    if(after&&after!==before)pair.leaks={
      common:patch.level+' water '+patch.trend,patch:after,skip:before
    }
  }
  // A new ceiling changes what the helm aims for on the following tick.
  // Speed itself still changes gradually. Guidance can replace the order.
  if(offer.key==='drive'&&!s.battle.guided&&patch.limit&&skip.limit){
    const goal=p=>Math.min(p.targetSpeed,p.limit.max)
    pair.speed={patch:goal(patch),skip:goal(skip)}
  }
  return pair
}

// Both columns assume an immediate order. The pump action toggles in
// waterPreview, so leave a running pump alone to model continued pumping.
export function repairOutlook(s){
  const b=s.battle
  if(!s.single||s.result||s.repairing||!s.repairs||b.patch?.remaining||
      !waterReadout(b.own).leak||s.time>=s.deadline)return
  const seconds=Math.min(60,s.deadline-s.time)
  const pump=waterPreview(s,b.pumping?undefined:'pump')
  const repair=waterPreview(s,b.priority??-1)
  const result=p=>p.lost?'Sinks in '+p.lost+'s':
    !waterReadout(p.own).leak?'Sealed · '+p.level+' water':
    p.level+' water in '+seconds+'s'
  const late=seconds<60&&!repair.lost
  return {seconds,pump:result(pump),repair:late?'Past deadline':result(repair),
    late,pumpLost:!!pump.lost,repairLost:!!repair.lost}
}

// A support draft is local to the paused sheet. Use the ordinary order
// validation on a copy, including when checking an emergency patch.
export function withSupport(s,job){
  if(job===undefined||job===s.battle.support?.active)return s
  const plan={...s,battle:{...s.battle}}
  return chooseSupport(plan,job)?plan:s
}
function crewBudget(s,i,inline=false,rooms){
  if(supportState(s,i).blocked)return 'Suspended · waiting for room to reopen'
  const {left,excluded,fits,together,seconds}=nextJobs(s,i)
  if(seconds<0)return 'Past deadline'
  const jobs=fits.map(name=>{
    const index=workrooms.indexOf(name)
    const blocked=rooms?rooms[index]>=closedAt:supportState(s,index).blocked
    return blocked?name+' if reopened':name
  })
  const done=workrooms.every((_,j)=>j===i||supportState(s,j).done)
  const next=jobs.length?'Next · '+jobs.join(together?' and ':' or '):done?'All other jobs done':'No further job fits'
  const limit=seconds<left?' · '+seconds+'s to deadline':''
  const loss=excluded.length&&jobs.length?' · <b>No time for '+excluded.join(' or ')+'</b>':''
  return 'Crew · '+s.battle.support.left+'s now → '+left+'s after'+limit+(inline?' · '+next+loss:'<small>'+next+loss+'</small>')
}
function pairing(s,plan){
  const active=plan.battle.support.active,changed=s!==plan
  const timeLeft=s.deadline-s.time
  const options=workrooms.map((room,i)=>{
    const job=supportState(s,i)
    if(i!==s.battle.support.active&&!job.available)return ''
    return `<option value="${i}" ${active===i?'selected':''}>${room} · ${job.remaining}s${job.remaining>timeLeft?' · past deadline':''}</option>`
  }).join('')
  if(!options)return ''
  const late=active>=0&&supportState(s,active).remaining>timeLeft
  const instruction=late?'Support cannot finish · '+timeLeft+'s to deadline':active<0?'Next order also pauses support':
    'Next order also assigns '+workrooms[active]+' · '+tasks[active]
  return `<div class="detailRow pairPlan" data-draft="${changed}">
    <label>Support <select id="pairSupport"><option value="-1">Stand by</option>${options}</select></label>
    <span>${active<0?s.battle.support.left+'s available':crewBudget(s,active)}</span>
    <span>${changed||late?instruction:'Select a job to compare paired orders'}</span>
  </div>
  <div class="detailRow standaloneJob"><button data-detail="only" ${changed?'':'disabled'}>${!changed?'Support only':active<0?'Pause support only':'Assign '+workrooms[active]+' only'}</button><span>Keep main orders</span><span>${changed?outcome(plan,undefined,true):'Same as current orders'}</span></div>`
}
function outcome(s,action,paired=false){
  const {own,lost,hullLost,hull,limit,level,trend,kits,kitAt,drained,support,peak,peakAt}=waterPreview(s,action)
  if(lost)return '<b>'+(hullLost?'Hull failure':'Flooded')+' at +'+clock(lost)+'</b>'
  const left=bays(own).map(b=>b.name)
  // The limit after both crews finish this tick is the next helm ceiling.
  // It says nothing about actual speed or a restart after repairs.
  const cap=limit&&(limit.cause||speedLimit(s).cause)?
    ' · '+(limit.cause?limit.cause+' max ':'Max ')+limit.max+' kn':''
  if(action===-1)return 'Hull '+Math.floor(hull)+'% · '+(left.length?left.join(' + ')+' leaking':'sealed')+cap
  const water=htmlLevel(level)+' '+(trend==='dry'?'water':trend)+' · '+(left.length?left.join(' + ')+' leaking':'sealed')+cap
  const high=peak>own.water&&peakAt>0?
    '<small class="peak">Peak '+htmlLevel(waterReadout({...own,water:peak}).level)+' at '+clock(s.time+peakAt)+'</small>':''
  if(!paired&&!(s.battle.support?.active>=0))return water+high
  const delivery=kitAt?' · Kit ready '+clock(kitAt):''
  const warning=support.active>=0?' · Work unfinished':
    drained===0&&s.battle.support.active>0?' · No water to drain':''
  return water+' · '+kits+(kits===1?' kit':' kits')+warning+delivery+high
}
const tasks=['+1 kit','Drain wettest','Drain all rooms']
const benefits=['Makes a repair kit','Up to 7.5% of boat capacity','Up to 22% of boat capacity']
export function supportSummary(s){
  const b=s.battle,a=b.support
  if(!a||a.active<0)return ''
  const state=supportState(s,a.active)
  return workrooms[a.active]+' · '+(state.blocked?'suspended':state.remaining+'s')
}
// A suspended job preserves crew time while the mission clock continues.
function tradeoff(s,i,forecast){
  if(!forecast?.completion)return ''
  const {time,rooms}=forecast.completion
  const lines=[]
  const margin=crewMargin(s,i)
  if(margin){
    const {jobs,spare}=margin
    const urgent=s.deadline-s.time<=s.battle.support.left?'Switch now':'Pause now'
    lines.push('<b>'+(spare?'Limit to '+spare+'s':urgent)+' to keep time for '+jobs.join(' or ')+'</b>')
  }
  // The Workshop needs the drive section below half full when work resumes.
  const workshop=supportState(s,0)
  if(i!==0&&!workshop.done&&workshop.blocked){
    const wet=rooms[0]
    lines.push(clock(time)+' · Drive '+(wet===1?'&lt;1':Math.floor(wet/2))+'% · Workshop '+(wet<closedAt?'open':'closed'))
  }
  return lines.map(line=>'<small>'+line+'</small>').join('')
}

function supportForecast(s,live){
  const b=s.battle,a=b.support
  const rows=tasks.map((name,i)=>{
    const {remaining,done,available,blocked}=supportState(s,i),on=a.active===i
    const canStart=available||on
    const forecast=canStart?waterPreview(s,undefined,i):null
    const status=done?'Completed':blocked?(on?'Suspended · '+modules(b.own)[i].name+' must drain below 50%':remaining>a.left?'Closed · '+(remaining-a.left)+'s short':'Closed · paired section flooded'):b.lastOwn<0?'After first breach':remaining>a.left?'Need '+(remaining-a.left)+'s more crew time':!available?'Unavailable':
      forecast.lost?(forecast.hullLost?'Hull failure':'Flooded')+' at +'+clock(forecast.lost):
      (forecast.support.active===i?(forecast.stall?'Suspends in '+forecast.stall+'s · ':'Unfinished · '):'')+htmlLevel(forecast.level)+' water'
    const spent=canStart&&!blocked&&!forecast.lost&&forecast.support.active!==i?crewBudget(s,i,true,forecast.completion?.rooms):''
    const effect=remaining>s.deadline-s.time?'Past deadline':i>0&&forecast?.drained!==undefined?
      (forecast.drained?'Drains '+(forecast.drained/full*100).toFixed(1)+'% of capacity':'No water to drain'):forecast?.kitAt?'Kit ready '+clock(forecast.kitAt):benefits[i]
    return `<div class="detailRow" data-bay="${i}">
      <button data-support="${i}" aria-pressed="${on}" ${!canStart||on?'disabled':''}>${workrooms[i]} · ${name}</button>
      <span>${done?'Used':remaining+'s · '+(a.progress[i]&&!on&&!available&&remaining<=s.deadline-s.time?a.progress[i]+'s saved':effect)}${tradeoff(s,i,forecast)}</span><span>${status}${spent?'<small>'+spent+'</small>':''}</span></div>`
  })
  return `<div class="detailRow headings"><span>Support crew · ${a.left}s left</span><span>Work remaining</span><span>At ${clock(Math.min(s.deadline,s.time+60))} · no new damage</span></div>
    <div class="detailRow"><button data-support="-1" ${a.active<0?'disabled':''}>Pause assignment</button>
    <span>${supportSummary(s)||'Standing by'}</span><span>${a.active<0?'Current plan · '+outcome(s):'If assignment paused · '+outcome(withSupport(s,-1))}</span></div>
    ${rows.join('')}
    <p>${live?'Running at 1×.':'Paused.'} ${!live&&a.active>=0&&!suspended(s)?'Resume to continue. ':''}Jobs share ${a.left+a.progress.reduce((n,v)=>n+v,0)} seconds. Switching keeps progress. Work pauses at 50% in the paired main section. Only overflow shows here.</p>`
}
// The camera can inspect another compartment while the crew keeps working.
function crewMarker(s,support,plan){
  const b=s.battle,p=b.patch,a=b.support
  const key=s.repairing?plan?.key:p?.remaining?p.key:null
  const i=support?a.active:['drive','helm','trim'].indexOf(key)
  if(i<0)return ''
  const held=support&&suspended(s)
  const left=support?supportState(s,i).remaining:s.repairing||p.remaining
  const total=support?left+a.progress[i]:s.repairing?60:patchSeconds
  const room=support?workrooms[i]:modules(b.own)[i].name
  const action=held?'Suspended':support?'Support':p?.remaining?'Patch':b.own[key]===2?'Stabilize':'Repair'
  const glyph=held?'<path d="M8 5v14M16 5v14"/>':'<path d="M21 8a6 6 0 0 1-8 6L6 21a2.2 2.2 0 0 1-3-3l7-7a6 6 0 0 1 7-8l-4 4 4 4 4-4Z"/>'
  return `<span class="crewTag${held?' held':''}" data-station="${i}" style="--progress:${100*(total-left)/total}%">
    <svg aria-hidden="true" viewBox="0 0 24 24">${glyph}</svg>${action} · ${room} · ${left}s</span>`
}
// Compare access with current orders, independent of any uncommitted support draft.
export function pumpAccess(s,focus){
  const access=s.battle.own.rooms.map(w=>w<closedAt?0:null)
  const seconds=Math.min(120,s.deadline-s.time)
  const plan={...s,battle:{...s.battle,pumpFocus:focus}}
  const {lost}=waterPreview(plan,undefined,undefined,seconds,access)
  return {access,seconds,lost}
}
function pumpPanel(s){
  const b=s.battle
  if(!b.pumping||!b.own.rooms)return ''
  const focus=b.pumpFocus??-1
  const {access,seconds,lost}=pumpAccess(s,focus)
  const names=['Auto','Drive','Helm','Trim']
  const buttons=names.map((name,j)=>{
    const i=j-1
    let label=name
    if(i>=0&&b.own.rooms[i]>=closedAt){
      const opens=i===focus?access[i]:pumpAccess(s,i).access[i]
      label+=' → '+workrooms[i]+(opens?' in '+opens+'s':' closed')
    }
    return '<button data-focus-pump="'+i+'" aria-pressed="'+(focus===i)+'">'+label+'</button>'
  })
  const times=workrooms.map((room,i)=>room+' '+(access[i]===0?'open':access[i]?'+'+access[i]+'s':'closed'))
  return '<div><strong>Drain first</strong>'+buttons.join('')+'</div>'+
    '<div>Current orders · '+names[focus+1]+' forecast · '+(lost?'loss in '+lost+'s':'next '+seconds+'s')+'<b>'+times.join(' · ')+'</b></div>'
}
// Reuse the helm forecast. Bound the copy to the job, omit future events,
// and leave crew assignments, speed orders and the live log untouched.
export function repairStop(s){
  const seconds=s.repairing||60
  if(s.time+seconds>s.deadline)return
  const preview={...s,deadline:s.time+seconds,repairing:seconds,targetSpeed:0,
    battle:{...s.battle,pumping:false}}
  let gap
  forecast(preview,false,(t,x,y)=>{
    if(t===seconds)gap=Math.hypot(x-s.goal.x,y-s.goal.y)-s.goal.radius
  })
  return gap
}

// During the first assignment, repairs change the position checked at
// 03:00. Simulate the real order without spending a kit or writing the log.
function stationRepair(s,current){
  let repair
  if(!s.repairing&&s.repairs&&(s.hull<100||bays(s.battle.own).length)){
    const trial=structuredClone(s)
    order(trial,'repair')
    if(trial.repairing)repair=stationWatch(trial)
  }
  const rule=current.recall?'Recall · beyond 900 m':'Relief · within 900 m'
  const timing=s.repairing?'Repair ends '+clock(s.time+s.repairing):
    repair?'Repair would end '+clock(s.time+60):''
  function position(label,{gap,passes}){
    const metres=Math.ceil(gap)
    return `<span class="${passes?'':'short'}">${label} · ${metres} m · ${passes?'meets order':'misses order'}</span>`
  }
  const note=s.repairing?'Set speed after repair':repair?'No restart assumed':''
  return `<div class="sheetHold"><strong>${rule} from start at 03:00</strong><span>${timing}</span><span>${note}</span>
    <div class="holdRule">${position('Current orders',current)}${repair?position('Repair now',repair):''}</div></div>`
}

function sheetHold(s){
  if(s.battle.strain){
    const {limit,clearance}=waterColumn(s)
    const bottom=s.depth+clearance
    const risk=s.battle.pressure.grounded?'Keel scraping':s.depth>limit?'Over pressure limit':
      s.targetDepth>Math.min(limit,bottom)?'Unsafe depth order':''
    if(risk){
      const advice=s.battle.own.trim?'Trim locked · restore depth control':
        bottom<=limit?'Max depth here '+Math.floor(bottom)+' m':
        'Ascend · current hull limit '+limit+' m'+(s.battle.pressure.load===1?' and falling':'')
      return `<div class="strainAlert"><strong>${risk} · ${advice}</strong>Forecasts include pressure and grounding at current orders.</div>`
    }
  }
  const h=holdClock(s)
  if(!h)return ''
  const station=stationWatch(s)
  if(station)return stationRepair(s,station)
  const b=s.battle
  const occupied=blocked(s)
  const transit=!b.traffic.diverted&&occupied
  const closed=occupied||escortAt(s,b.traffic.diverted?'alternate':'main')
  const status=!unlocked(b)?'locked until assignment complete':transit?'traffic blocks hold until '+clock(b.traffic.opens):closed?'occupied · hold resets':
    !inside(s)?'outside circle':h.status
  const timing=b.career?.war?duration(Math.abs(h.margin))+(h.margin<0?' short':' for travel and delays'):
    h.margin<0?(-h.margin)+'s short':h.margin+'s before travel or delays'
  const budget=b.career?.war?h.needed+' s needed · '+patrolRemaining(s):h.needed+'s needed · '+h.left+'s left'
  const job=s.repairing?'Repair ends ':s.repairs&&(s.hull<100||bays(b.own).length)&&!b.patch?.remaining?'Repair would end ':''
  const end=s.time+(s.repairing||60)
  const gap=job&&repairStop(s)
  const metres=Math.abs(gap)<1?'&lt;1':Math.round(Math.abs(gap))
  const stop=b.repairResume?'<span class="repairStop">16 kn restart queued · Cancel on Main deck</span>':Number.isFinite(gap)?`<span class="repairStop">Repair stop · ${metres} m ${gap>0?'outside':'inside'} circle${s.repairing?' · Set speed after work':''}</span>`:''
  const rule=unlocked(b)?'Repairs count while inside a clear circle.':'No credit before unlock. Repairs can overlap the hold.'
  return `<div class="sheetHold"><strong>${h.lane} hold · ${status}</strong><span>${budget}</span><span class="${h.margin<0?'short':''}">${timing}</span>${job?'<span>'+job+clock(end)+(end>s.deadline?' · late':'')+'</span>':''}
    <div class="holdRule"><span>${rule}</span>${stop}</div></div>`
}

function strainStrip(s){
  const b=s.battle
  if(!b.strain)return ''
  const bays=modules(b.own)
  const bars=b.strain.wear.map((wear,i)=>{
    const percent=Math.floor(wear*100/wearLimit)
    const bay=bays[i]
    const label=bay.status==='Failed'?'Failed':bay.bad?'Leaking':'Sealed'
    return `<div class="${percent>=75?'high':''}"><b>${bay.name}</b><i style="--wear:${percent}%"></i>${label} · strain ${wear>0&&!percent?'&lt;1':percent}%</div>`
  })
  const max=waterMax(b),limit=speedLimit(s)
  const draining=b.own.water&&!waterReadout(b.own).leak&&!s.repairing&&!b.pumping&&!(b.support?.active>=0)
  const dryAt=draining&&s.time+Math.ceil(b.own.water/-waterFlow(b.own))
  const estimate=dryAt&&dryAt<=s.deadline?'Draining automatically · Dry ~'+clock(dryAt):''
  const note=max<28&&limit.cause!=='Water'?limit.cause+' max '+limit.max+' kn · Water cap '+max+' kn':
    max<28?'Water limits speed to '+max+' kn. '+(estimate||'The limit eases as water drains.'):estimate||'Full bars cause a leak, then failure. Residual strain survives repairs. Pressure strains Helm. Grounding strains the contact area.'
  return `<div class="strainStrip">${bars.join('')}
    <small>${note}</small></div>`
}

export function damageSheet(s,live=false,deck='main',job){
  const orders=live||deck!=='main'?s:withSupport(s,job)
  const b=s.battle,m=b.own,p=b.patch,offer=patchOffer(orders),busy=s.repairing||p?.remaining
  const support=deck==='support'
  const current=reading(m,s.repairing,b.pumping)
  const rooms=modules(m).slice(0,3).map((bay,i)=>{
    if(!support)return {...bay,label:roomStatus(m,bay,i)}
    const {blocked,done,remaining,available}=supportState(s,i)
    const assigned=b.support.active===i,short=remaining-b.support.left
    const status=done?'Done':blocked?(assigned?'Held':short>0?'Closed · '+short+'s short':'Closed'):assigned?(live?'Working':'Assigned'):
      short>0?short+'s short':available?'Open':'Standby'
    const wet=m.rooms[i]
    const level=wet===1?'&lt;1':Math.floor(wet/2)
    const link=bay.name+(bay.bad?' leaking ·':' sealed ·')
    const overflow=overflowPercent(wet)
    return {name:workrooms[i],bad:blocked,assigned,leak:bay.bad,
      local:overflow?overflow+'% overflow':'Dry',label:link+' '+level+'% water · '+status}
  })
  const plan=repairPlan(m,b.priority)
  const state=s.repairing?(plan?.name??'Hull')+' repair · '+s.repairing+'s':
    p?.remaining?'Patching '+p.key+' · '+p.remaining+'s':b.pumping?'Pumping · '+(b.pumpFocus==null?'Auto':modules(m)[b.pumpFocus].name+' first'):'Crew ready'
  const row=(key,label,cost,blocked=false)=>{
    const bay=key==='patch'?['drive','helm','trim'].indexOf(offer.key):key
    const reason=key==='patch'?patchBlocked:'Unavailable'
    const result=blocked?reason:outcome(orders,key,s!==orders)
    return `<div class="detailRow" data-bay="${bay}"><button data-detail="${key}"${blocked?' disabled':''}>${label}</button><span>${cost}</span><span>${result}</span></div>`
  }
  const timeLeft=s.deadline-s.time
  const choices=[]
  if(!support&&!busy&&bays(m).length){
    choices.push(row('pump',b.pumping?'Stop pumps':'Start pumps',b.pumping?pumpRelease(s):pumpLimit+' kn max · no kit'))
    if(offer)choices.push(row('patch','Patch '+offer.key[0].toUpperCase()+offer.key.slice(1),timeLeft<patchSeconds?'Past deadline · 1 kit':patchSeconds+'s · '+patchSpeed+' kn · 1 kit · only patch',offer.unsafe))
    for(let i=0;i<3;i++){
      const bay=modules(m)[i]
      if(bay.bad)choices.push(row(i,(bay.status==='Failed'?'Stabilize ':'Repair ')+bay.name,timeLeft<60?'Past deadline · stopped · 1 kit':'60s stopped · 1 kit',!s.repairs))
    }
  }
  const pair=choices.length&&!live&&b.support?pairing(s,orders):''
  const canPump=support&&!busy&&bays(m).length>0
  const hullOnly=b.ocean112&&!support&&!busy&&s.hull<100&&!bays(m).length
  const comparison=!support&&(b.repairResume||!bays(m).length)&&repairChoices(s)
  const hullRow=hullOnly?`<div class="detailRow"><button data-detail="hull" ${s.repairs?'':'disabled'}>Repair hull</button><span>60s · engines off · 1 kit</span><span>${!s.repairs?'No kits left':timeLeft<60?'Past deadline':b.strain?outcome(s,-1):'Hull '+Math.floor(Math.min(100,s.hull+25))+'% · set speed to move'}</span></div>`:''
  return `<section id="damageSheet" data-deck="${deck}" data-live="${live}">
    <div class="sheetLine"><strong>Sable · ${clock(s.time)}</strong><span>${support?'Main crew · '+(state==='Crew ready'?'Ready':state):state}</span><span>${s.repairs} kit${s.repairs===1?'':'s'} left</span><span>${b.ocean112?'Hull '+Math.floor(s.hull)+'% · ':''}Boat water ${htmlLevel(current.level)} · ${current.trend}</span></div>
    <div class="cutawayScene">${diagram(modules(m),waterLevel(m)).replaceAll('watch-','sheet-')}</div>
    <div class="crewRail">${crewMarker(s,support,plan)}</div>
    <div class="roomBar">
      ${rooms.map((bay,i)=>'<button disabled data-room="'+i+'" class="'+(bay.bad?'hurt':bay.assigned?'assigned':'')+(bay.leak?' linkedLeak':'')+'"><strong>'+bay.name+(bay.local?'<em> · '+bay.local+'</em>':'')+'</strong><span>'+bay.label+'</span></button>').join('')}
    </div>
    ${strainStrip(s)}
    <div class="pumpPanel">${pumpPanel(s)}</div>
    <button class="supportPump" ${canPump?'data-detail="pump"':''} data-running="${!!b.pumping}" ${canPump?'':'disabled hidden'}>${b.pumping?'Stop pumps · '+pumpRelease(s):'Start pumps · '+pumpLimit+' kn max'}</button>
    <div class="lens"><button disabled data-deck="main">Main deck</button><button disabled data-deck="support">Support deck</button><button disabled data-room="-1">Full cutaway</button><span class="inspectHint">Compartment plan</span></div>
    ${b.ocean112&&b.duty&&unlocked(b)?'<button class="sheetStep" data-act="sheetStep" title="Advance the watch one second and stay paused">Step +1s</button>':''}
    <button class="sheetClock" data-act="sheetClock" disabled>Run 1×</button>
    <div class="sheetWatch">${damageWatch(s)}</div>
    <div class="sheetForecast">
    ${sheetHold(s)}
    ${support?supportForecast(s,live):comparison||`<div class="detailRow headings"><span>Crew orders</span><span>Cost</span><span>Forecast at ${clock(Math.min(s.deadline,s.time+60))}</span></div>
    <div class="detailRow"><strong>Current orders</strong><span>Main · ${state}${supportSummary(s)?'<br>Support · '+supportSummary(s):''}</span><span>${outcome(s)}</span></div>
    ${b.strain?'':pair}${hullRow}${choices.join('')}${b.strain?pair:''}
    <p>${live?'Running at 1×.':'Paused.'} ${b.strain?'Forecasts exclude external incidents.':'Estimates exclude new damage.'} ${offer?.unsafe?'Patch window closes in '+Math.min(timeLeft,offer.left)+(live?'s.':'s after resuming.'):offer?'One patch per battle. '+Math.min(timeLeft,offer.left)+(live?'s to choose.':'s to choose after resuming.'):p?'Emergency patch used.':b.declined===b.lastOwn&&b.lastOwn>=0?'Patch saved for a later breach.':''} ${busy&&m[p?.remaining?p.key:plan?.key]===2?'Stabilization only. A leak will remain.':''}</p>`} </div>
  </section>`
}

// Keep the WebGL canvas and camera controls mounted during live inspection.
export function refreshSheet(sheet,s,live,job){
  sheet.dataset.live=String(live)
  sheet.querySelector('.sheetClock').textContent=live?'Pause':'Run 1×'
  const next=document.createElement('template')
  next.innerHTML=damageSheet(s,live,sheet.dataset.deck,job)
  const toggle=sheet.querySelector('.supportPump'),control=next.content.querySelector('.supportPump')
  if(control.disabled)delete toggle.dataset.detail
  else toggle.dataset.detail='pump'
  toggle.hidden=control.hidden
  toggle.disabled=control.disabled
  toggle.dataset.running=control.dataset.running
  if(toggle.textContent!==control.textContent)toggle.textContent=control.textContent
  const area=sheet.querySelector('.pumpPanel'),fresh=next.content.querySelector('.pumpPanel')
  if(area.children.length!==fresh.children.length)area.replaceChildren(...fresh.childNodes)
  else if(area.children.length){
    area.lastElementChild.innerHTML=fresh.lastElementChild.innerHTML
    for(const button of area.querySelectorAll('button')){
      const nextButton=fresh.querySelector('[data-focus-pump="'+button.dataset.focusPump+'"]')
      button.setAttribute('aria-pressed',nextButton.getAttribute('aria-pressed'))
      if(button.textContent!==nextButton.textContent)button.textContent=nextButton.textContent
    }
  }
  // Keep keyboard focus on the chosen response through live clock updates.
  const watch=sheet.querySelector('.sheetWatch'),updated=next.content.querySelector('.sheetWatch')
  for(const button of watch.querySelectorAll('[data-next-breach]')){
    const fresh=updated.querySelector('[data-next-breach="'+button.dataset.nextBreach+'"]')
    button.disabled=fresh.disabled
    button.setAttribute('aria-pressed',fresh.getAttribute('aria-pressed'))
  }
  const note=watch.querySelector('span')
  if(note&&note.textContent!==updated.querySelector('span').textContent)note.textContent=updated.querySelector('span').textContent
  for(const part of ['.sheetLine','.sheetForecast','.crewRail','.strainStrip']){
    const area=sheet.querySelector(part),fresh=next.content.querySelector(part)
    if(area&&area.innerHTML!==fresh.innerHTML)area.replaceChildren(...fresh.childNodes)
  }
  for(const bay of sheet.querySelectorAll('.roomBar button')){
    const fresh=next.content.querySelector('[data-room="'+bay.dataset.room+'"]')
    bay.className=fresh.className
    if(bay.firstChild.innerHTML!==fresh.firstChild.innerHTML)bay.firstChild.replaceChildren(...fresh.firstChild.childNodes)
    bay.lastChild.textContent=fresh.lastChild.textContent
  }
}
