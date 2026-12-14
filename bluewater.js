import {newConvoy} from './convoy.js'
import {moveTransit} from './traffic.js'

// Separate scene layout, in metres. Leave hull dimensions, helm rates,
// passage radii and the clock's seconds unchanged.
export function openOcean(s,legacy=false){
  const b=s.battle,t=b.traffic
  b.bluewater=true
  if(legacy)b.legacyOcean=true
  b.convoy=newConvoy(s.battle.c.seed)
  s.deadline=1320
  b.enemyAt*=5
  const shift=(t.main.y-1450)*2
  Object.assign(t.main,{x:2400,y:7000+shift})
  Object.assign(t.alternate,{x:-3000,y:8000+(t.alternate.y-1550)*2})
  const delay=685
  t.closes+=delay
  t.opens+=delay
  const get=id=>s.contacts.find(v=>v.id===id)
  const petrel=get('C04'),kelda=get('C05'),tern=get('C06'),skeld=get('C07')
  Object.assign(petrel,{x:petrel.x*4,y:-2100+shift})
  Object.assign(kelda,{x:kelda.x*4,y:-6100-shift})
  // Keep the seed's east or west approach. Tern's route choice then
  // depends on its own journey time and the public crossing timetable.
  const east=tern.x>0
  Object.assign(tern,{x:(east?8500:-9500)+Math.round(tern.x*.5),y:12000+shift,heading:east?240:110})
  // Northern approaches have two similar route lengths. Keep the
  // narrower east and west approaches in the other half of encounters.
  if((b.c.seed&2)===0)Object.assign(tern,{x:east?400:-100,y:14100,heading:east?250:35})
  // Translate the passages and their traffic together. This preserves
  // crossing times while varying the shorter journey from departure.
  if(!legacy&&((Math.imul(b.c.seed,2654435761)>>>13)&1)){
    const north=Math.max(0,7000-t.main.y)
    for(const v of [t.main,t.alternate,tern]){
      v.x+=2700
      v.y+=north
    }
  }
  s.goal={...t.main}
  b.plan.stops=[{...s.goal}]
  moveTransit(s.contacts.find(v=>v.role==='Traffic'),t,0)
  Object.assign(skeld,{x:skeld.x*4,y:12400})
  const banks={
    Skeld:[skeld.x,skeld.y],Shoal:[-12600,4300],Spur:[-6800,-7400]
  }
  for(const h of s.hazards)[h.x,h.y]=banks[h.name]
}
