// Abstract compartment board. Each damage mark accelerates the flood clock.
const names={drive:'Drive',helm:'Helm',trim:'Trim'}
const keys=Object.keys(names)
export const bayNames=keys.map(k=>names[k])
const effects={drive:'speed limited',helm:'slow turns',trim:'depth locked'}
export const full=600
export const waterLevel=m=>m.water/full
const marks=m=>m.drive+m.helm+m.trim
const highWater=240,criticalWater=420
const waterBadge=m=>m.water>=full?'Lost':m.water>=criticalWater?'Critical':m.water>=highWater?'High':
  marks(m)?'Leaking':m.water?'Draining':'Dry'
// Preserve simulation events while sealed sections are draining.
const stage=m=>m.water<full&&!marks(m)&&m.water?'Draining':waterBadge(m)

export function integrity(){
  return {drive:0,helm:0,trim:0,water:0,work:0}
}

// Only Single battle allocates a room ledger. The existing flood clock sets
// its budget. Replace arrays so shallow forecast copies cannot wet live rooms.
const capacity=full/keys.length
const total=rooms=>rooms[0]+rooms[1]+rooms[2]
export function setWater(m,amount,drain=-1){
  m.water=Math.max(0,Math.min(full,amount))
  if(!m.rooms || total(m.rooms)===m.water)return
  if(m.water===full || !m.water){
    m.rooms=keys.map(()=>m.water/keys.length)
    return
  }
  const rooms=m.rooms.slice()
  let current=total(rooms)
  if(current<m.water){
    // Each damage mark gets a turn. Overflow goes to the least flooded bay.
    const sources=keys.flatMap((k,i)=>Array(m[k]).fill(i))
    for(;current<m.water;current++){
      let i=sources[current%sources.length]
      if(i===undefined||rooms[i]>=capacity)i=rooms.indexOf(Math.min(...rooms))
      rooms[i]++
    }
  }else{
    // A completed repair drains its bay first. Shared pumps draw from the fullest.
    while(current>m.water){
      const i=rooms[drain]>0?drain:rooms.indexOf(Math.max(...rooms))
      const take=Math.min(current-m.water,rooms[i])
      rooms[i]-=take
      current-=take
    }
  }
  m.rooms=rooms
}

export function validIntegrity(m){
  const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  return !!m && typeof m==='object' && !Array.isArray(m) &&
    (m.latest===undefined||keys.includes(m.latest)&&m[m.latest]>0)&&
    (m.rooms===undefined||Array.isArray(m.rooms)&&m.rooms.length===3&&
      m.rooms.every(n=>between(n,capacity))&&total(m.rooms)===m.water)&&
    keys.every(k=>between(m[k],2)) && between(m.water,full) && between(m.work,59)
}

const overload=(count,water)=>count>=3&&water>=120
export const breachRisk=m=>m.water<full&&(marks(m)===6||overload(marks(m)+1,m.water))

export function breach(m,randomFloat){
  if(m.water>=full)return ''
  const available=keys.filter(k=>m[k]<2)
  if(!available.length){
    setWater(m,full)
    return 'Flooding overwhelmed the boat.'
  }
  const k=available[Math.min(available.length-1,Math.floor(randomFloat*available.length))]
  m.latest=k
  m[k]++
  if(overload(marks(m),m.water)){
    setWater(m,full)
    return names[k]+' breached. Flooding overwhelmed the boat.'
  }
  return names[k]+(m[k]===2?' failed':' damaged')+' · '+effects[k]+'. Flooding.'
}

export function openBay(m,index){
  return Number.isInteger(index)&&index>=0&&index<keys.length&&m[keys[index]]>0
}

export const restoration={drive:'lift the module speed limit',helm:'restore normal turns',trim:'restore depth control'}

export function repairPlan(m,priority){
  const worst=Math.max(...keys.map(k=>m[k]))
  if(!worst)return null
  const index=openBay(m,priority)?priority:keys.findIndex(k=>m[k]===worst)
  const k=keys[index]
  return {key:k,name:names[k],effect:m[k]===2?'stabilize only':restoration[k]}
}

export const pumpLimit=4
export function waterFlow(m,repairing,pumping){
  const n=marks(m)
  const incoming=n===0?-4:n===1?1:n===2?3:10
  const flow=incoming-(repairing?2:pumping?3:0)
  return Math.max(-m.water,flow)
}
// Flooding is checked before the last repair tick seals a leak.
export function unsafeRepair(m){
  return m.water+60*waterFlow(m,true,false)>=full
}
export function tickIntegrity(m,repairing,priority,pumping=false,focus=-1){
  if(m.water>=full)return ''
  const prior=stage(m)
  const n=marks(m)
  // A crew at work slows the clock but cannot hold back a major flood.
  const flow=waterFlow(m,repairing,pumping)
  setWater(m,m.water+flow,pumping&&!repairing?focus:-1)
  if(m.water===full)return 'Flooding overwhelmed the boat.'
  m.work=repairing?m.work+1:0
  if(m.work===60){
    m.work=0
    const k=repairPlan(m,priority)?.key
    setWater(m,m.water-180,keys.indexOf(k))
    if(!n)return prior!==stage(m)?'Water level falling.':''
    m[k]--
    if(!m[k]&&m.latest===k)delete m.latest
    const state=m[k]?' stabilized':' restored'
    return names[k]+state+(marks(m)?'. Leaks remain.':'. Leaks sealed.')
  }
  if(prior===stage(m))return ''
  if(m.water===0 && !n)return 'Compartments dry.'
  if(!n || flow<0)return 'Water level falling.'
  return stage(m)==='Critical'?'Flooding critical.':'Water rising.'
}

export function condition(m){
  const lost=m.water>=full
  const faults=keys.filter(k=>m[k]).map(k=>effects[k])
  return {lost,speedLimited:!!m.drive,slowTurn:!!m.helm,depthLocked:!!m.trim,
    flooding:!lost&&marks(m)>0,
    summary:lost?'Boat lost':faults.length?'Flooding · '+faults.join(' · '):m.water?'Draining':'All clear'}
}

// Display-only. The continuous rate excludes one-time crew completions.
// A pump can hold an open leak at zero. Sealed sections can still be critical.
export function waterReadout(m,repairing=false,pumping=false){
  const lost=m.water>=full,leak=!lost&&marks(m)>0
  const percent=Math.floor(m.water*100/full)
  const level=(m.water&&percent===0?'<1':percent)+'%'
  const flow=lost?0:waterFlow(m,repairing,pumping)
  const trend=lost?'Lost':flow>0?'Rising':flow<0?'Falling':leak?'Holding':'Dry'
  const badge=waterBadge(m)
  const label=badge==='Leaking'&&trend==='Holding'?'Contained':badge
  const urgent=leak||m.water>=highWater
  const issues=keys.filter(k=>m[k]).map(k=>effects[k])
  const summary=lost?'Boat lost':leak?[label,...issues].join(' · '):
    !m.water?'All clear':urgent?badge+' · draining':'Draining'
  return {percent,level,trend,badge,label,leak,urgent,summary}
}

// The crew follows the live repair priority. A patch stays with the incident.
export function crewAssignment(s){
  const {own,priority,patch}=s.battle
  if(s.repairing){
    const bay=repairPlan(own,priority)?.name??'Hull'
    return bay+' repair · '+s.repairing+' s'
  }
  return patch?.remaining?names[patch.key]+' patch · '+patch.remaining+' s':''
}

// A finished patch may leave an open leak. Keep danger first on focus.
export function systemsStatus(s,water){
  if(!s.hull||water.badge==='Lost')return 'Lost'
  if(s.hull<50||water.badge==='Critical')return 'Critical'
  if(water.badge==='High')return 'High water'
  const condition=water.leak?water.label:s.hull<100?'Damaged':water.trend==='Falling'?'Draining':''
  return [condition,crewAssignment(s)].filter(Boolean).join(' · ')
}

// The chart helm already shows water level, trend and urgent water states.
// Keep the remaining handling restrictions readable without opening Damage.
export function chartFaults(m,hull){
  if(!hull||m.water>=full)return ''
  const lines=keys.filter(k=>m[k]).map(k=>
    names[k]+(m[k]===2?' failed':' damaged')+' · '+effects[k])
  if(!lines.length&&m.water&&(m.water>=highWater||hull<100))return 'Draining'
  return lines.join('\n')
}

export function modules(m){
  return [...keys.map(k=>({name:names[k],status:['Sound','Damaged','Failed'][m[k]],bad:!!m[k]})),
    {name:'Water',status:waterBadge(m),bad:!!marks(m)||!!m.water}]
}

// Use the diagram's left-to-right order for the decorative plume.
// Old patrol saves lack the last reported bay.
export function leakBay(m){
  if(!m)return -1
  const recent=keys.indexOf(m.latest)
  return recent>=0&&m[m.latest]?recent:keys.findIndex(k=>m[k]>0)
}

// Exterior watch. A held leak still limits the boat. Water level and the
// number of open sections are independent of the crew's current task.
export function leakWatch(s,water,closed=[]){
  const {own,patch,priority}=s.battle
  if(!water.leak){
    if(water.urgent||s.damage||s.hull<50)return
    const bay=closed.indexOf(Math.max(...closed.filter(Number.isFinite)))
    if(bay<0||s.time-closed[bay]>=12)return
    return bayNames[bay]+' sealed'+(own.water?' · Draining':'')+(s.hull<100?' · Hull damaged':'')
  }
  const open=keys.filter(k=>own[k])
  const subject=open.length===1?names[open[0]]+' leak':open.length+' leaks'
  const level=water.badge==='Leaking'?'':water.badge+' water · '
  const state=water.trend==='Rising'?' · Water rising':
    water.trend==='Holding'?' contained':' · Water falling'
  const job=s.repairing?repairPlan(own,priority)?.key:patch?.remaining?patch.key:null
  const work=job?' · '+(own[job]===2?'Stabilizing':'Sealing')+
    (open.length>1?' '+names[job]:'')+' '+(s.repairing||patch.remaining)+'s':''
  return level+subject+state+work+' · '+open.map(k=>effects[k]).join(' · ')
}
