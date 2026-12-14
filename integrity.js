// Abstract compartment board. Each damage mark accelerates the flood clock.
const names={drive:'Drive',helm:'Helm',trim:'Trim'}
const keys=Object.keys(names)
const effects={drive:'speed limited',helm:'slow turns',trim:'depth locked'}
export const full=600
export const waterLevel=m=>m.water/full
const marks=m=>m.drive+m.helm+m.trim
const stage=m=>m.water>=full?'Lost':!marks(m)?(m.water?'Draining':'Dry'):
  m.water>=420?'Critical':m.water>=240?'High':'Leaking'

export function integrity(){
  return {drive:0,helm:0,trim:0,water:0,work:0}
}

export function validIntegrity(m){
  const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  return !!m && typeof m==='object' && !Array.isArray(m) &&
    (m.latest===undefined||keys.includes(m.latest)&&m[m.latest]>0)&&
    keys.every(k=>between(m[k],2)) && between(m.water,full) && between(m.work,59)
}

export function breach(m,randomFloat){
  if(m.water>=full)return ''
  const available=keys.filter(k=>m[k]<2)
  if(!available.length){
    m.water=full
    return 'Flooding overwhelmed the boat.'
  }
  const k=available[Math.min(available.length-1,Math.floor(randomFloat*available.length))]
  m.latest=k
  m[k]++
  if(marks(m)>=3 && m.water>=120){
    m.water=full
    return names[k]+' breached. Flooding overwhelmed the boat.'
  }
  return names[k]+(m[k]===2?' failed':' damaged')+' · '+effects[k]+'. Flooding.'
}

export function openBay(m,index){
  return Number.isInteger(index)&&index>=0&&index<keys.length&&m[keys[index]]>0
}

export function repairPlan(m,priority){
  const worst=Math.max(...keys.map(k=>m[k]))
  if(!worst)return null
  const index=openBay(m,priority)?priority:keys.findIndex(k=>m[k]===worst)
  const k=keys[index]
  const benefit=['normal speed','normal turns','depth control'][index]
  return {key:k,name:names[k],effect:m[k]===2?'stabilize only':'restore '+benefit}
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
export function tickIntegrity(m,repairing,priority,pumping=false){
  if(m.water>=full)return ''
  const prior=stage(m)
  const n=marks(m)
  // A crew at work slows the clock but cannot hold back a major flood.
  const flow=waterFlow(m,repairing,pumping)
  m.water=Math.max(0,Math.min(full,m.water+flow))
  if(m.water===full)return 'Flooding overwhelmed the boat.'
  m.work=repairing?m.work+1:0
  if(m.work===60){
    m.work=0
    m.water=Math.max(0,m.water-180)
    if(!n)return prior!==stage(m)?'Water level falling.':''
    const k=repairPlan(m,priority).key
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

export function modules(m){
  return [...keys.map(k=>({name:names[k],status:['Sound','Damaged','Failed'][m[k]],bad:!!m[k]})),
    {name:'Water',status:stage(m),bad:!!marks(m)||!!m.water}]
}

// Use the diagram's left-to-right order for the decorative plume.
// Old patrol saves lack the last reported bay.
export function leakBay(m){
  if(!m)return -1
  const recent=keys.indexOf(m.latest)
  return recent>=0&&m[m.latest]?recent:keys.findIndex(k=>m[k]>0)
}
