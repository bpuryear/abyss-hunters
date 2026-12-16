import {hullBed} from './footprint.js'
import {regionalBed} from './regional-bed.js'
import {floorAt,keel} from './seabed.js'

// Fictional hull fatigue. Each whole simulation second accumulates excess
// depth until 2700 metre-seconds of stress. Ascending unloads the hull.
export function newPressure(){
  return {load:0,grounded:false}
}

export const hullLimit=s=>125+Math.floor(.4*s.hull)
const sections=['drive','helm','trim']
export const wearLimit=10

// Rendering samples the completed tick, after depth has already been clamped.
// A projection uses a distinct boat object and cannot overwrite live contact.
const contacts=new WeakMap()
export function groundingAt(s){
  const hit=contacts.get(s)
  if(hit?.time===s.time&&s.battle.pressure?.grounded)return hit
}

// Charge only the hull damage already applied. Replace the ledger so
// forecasts can share the old one without changing the live boat.
function charge(b,bay,amount){
  if(!b.strain||amount<=0)return
  const wear=b.strain.wear.slice()
  wear[bay]+=amount
  if(wear[bay]>=wearLimit-1e-12){
    wear[bay]=Math.max(0,wear[bay]-wearLimit)
    const key=sections[bay]
    if(b.own[key]<2){
      b.own[key]++
      b.own.latest=key
    }
  }
  b.strain={...b.strain,wear}
}

export function waterColumn(s){
  const bed=regionalBed(s)
  if(bed&&s.battle.footprint172){
    const {floor,bay}=hullBed(s,bed)
    return {floor,bay,clearance:floor-keel-s.depth,limit:hullLimit(s),load:s.battle.pressure?.load??0}
  }
  // Check the bow and stern as well as the centre on rising ground.
  let floor=floorAt(s.x,s.y,s.hazards,bed),bay=1
  if(Number.isFinite(s.heading)){
    const angle=s.heading*Math.PI/180
    const dx=35*Math.sin(angle),dy=35*Math.cos(angle)
    const bow=floorAt(s.x+dx,s.y+dy,s.hazards,bed)
    const stern=floorAt(s.x-dx,s.y-dy,s.hazards,bed)
    if(bow<floor){floor=bow;bay=2}
    if(stern<floor){floor=stern;bay=0}
  }
  const limit=hullLimit(s)
  return {floor,bay,clearance:floor-keel-s.depth,limit,load:s.battle?.pressure?.load??0}
}

// Called once per simulated second after movement. Keep the depth order
// intact so rising terrain and repeated downward pressure both matter.
export function stepPressure(s){
  const p=s.battle?.pressure
  if(!p)return ''
  // Outside banks, the minimum possible floor is 264 - 115 - 4 m.
  // Avoid three noise evaluations per forecast tick in clear shallow water.
  const nearBed=!!regionalBed(s)||s.depth>145-keel||s.hazards?.some(b=>
    s.depth>b.limit&&(s.x-b.x)**2+(s.y-b.y)**2<=(b.radius+Math.max(600,b.radius)+35)**2)
  return applyPressure(s,nearBed?waterColumn(s):null)
}

// Signed terrain supplies its own checked column. Only the procedural
// caller above may infer clear water from the minimum open-ocean depth.
export function applyPressure(s,column){
  const p=s.battle.pressure
  const limit=hullLimit(s)
  const clearance=column?.clearance??Infinity
  p.grounded=clearance<0
  let cost=0
  if(p.grounded){
    const driftDepth=s.depth
    s.depth=Math.max(0,column.floor-keel)
    cost=Math.min(3,-clearance*(.4+s.speed/20))
    contacts.set(s,{time:s.time,driftDepth,bay:column.bay,cost:Math.min(s.hull,cost)})
    charge(s.battle,column.bay,Math.min(s.hull,cost))
  }
  const excess=s.depth-limit
  // Snap fatigue boundaries to avoid an extra tick at e.g. 30 m for 90 s.
  const next=p.load+(excess>0?excess/2700:-.02)
  p.load=next>=1-1e-12?1:next<1e-12?0:next
  if(p.load===1){
    charge(s.battle,1,Math.min(s.hull-cost,excess/100))
    cost+=excess/100
  }
  s.hull=Math.max(0,s.hull-cost)
  if(p.grounded)return 'Keel scraping bottom. Order a shallower depth.'
  if(p.load===1)return 'Pressure damage. Ascend to relieve the hull.'
  if(excess>0)return 'Beyond hull limit. Pressure stress rising.'
  return ''
}
