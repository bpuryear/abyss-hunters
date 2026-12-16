// Metres. Heading clockwise from north, north is -Z. These are fictional
// transfer zones, with conservative clearance for a launch and its fenders.
export const stations=[
  {id:'havlys',name:'Havlys',role:'Production platform',task:'Deliver the relief crew',x:-62,z:-81,bearing:0,w:37,l:38,gate:[9,-43],range:16},
  {id:'atlas',name:'Atlas',role:'Sheerleg crane',task:'Collect the riggers',x:137,z:-25,bearing:24,w:11,l:30,gate:[86,-8],range:15},
  {id:'valen',name:'Valen',role:'Observation spar',task:'Exchange the logbooks',x:68,z:149,bearing:135,w:8,l:9,gate:[41,112],range:13},
  {id:'heimdal',name:'Heimdal',role:'Accommodation ship',task:'Return the watch',x:-136,z:69,bearing:-15,w:12,l:51,gate:[-72,58],range:17}
]
export const strait=[
  {id:'lyra',name:'Lyra',role:'Skerry lighthouse',task:'Land the relief keeper',x:-83,z:-109,bearing:0,w:24,l:24,gate:[-27,-81],range:15},
  {id:'sundby',name:'Sundby',role:'Double-ended ferry',task:'Collect the mail sacks',x:139,z:-65,bearing:20,w:8.5,l:33,gate:[87,-51],range:15},
  {id:'bris',name:'Bris',role:'Live fish carrier',task:'Pass over the ice charts',x:95,z:125,bearing:-24,w:6,l:21,gate:[46,91],range:14},
  {id:'varde',name:'Varde',role:'Timber carrier',task:'Deliver the coast pilot',x:-122,z:96,bearing:32,w:9,l:46,gate:[-60,64],range:17}
]
export const ice=[
  {id:'berg',name:'Berg',role:'Drifting iceberg',task:'Relay the ice position',x:-54,z:-110,bearing:-15,w:20,l:32,gate:[-18,-55],range:14},
  {id:'rime',name:'Rime',role:'Icebreaker',task:'Receive the ice pilot',x:105,z:-102,bearing:24,w:10,l:43,gate:[46,-89],range:16},
  {id:'fjell',name:'Nansen Fjord',role:'Research ship',task:'Collect the sample cases',x:143,z:58,bearing:-15,w:7,l:33,gate:[90,42],range:15},
  {id:'floe',name:'Floe',role:'Rafted pack ice',task:'Record the pressure ridge',x:0,z:140,bearing:15,w:11,l:14,gate:[4,95],range:13},
  {id:'snowcap',name:'Snowcap',role:'Refrigerated carrier',task:'Deliver the ice pilot',x:-139,z:38,bearing:-18,w:10,l:59,gate:[-77,18],range:17}
]
export const launch={id:'nordlys',name:'Nordlys',role:'Pilot launch'}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const rad=Math.PI/180
export function start(stops=stations){
  return {stops,x:0,z:29,heading:-8*rad,speed:0,throttle:0,rate:0,time:0,step:0,auto:false,limit:false}
}
export function guide(s){
  const site=s.stops[s.step]
  if(!site)return null
  const dx=site.gate[0]-s.x,dz=site.gate[1]-s.z
  const distance=Math.hypot(dx,dz)
  const heading=Math.atan2(dx,-dz)
  const err=heading-s.heading
  return {site,distance,heading,turn:Math.atan2(Math.sin(err),Math.cos(err)),
    inside:distance<=site.range,ready:distance<=site.range&&Math.abs(s.speed)<1.03}
}
export function transfer(s){
  if(!guide(s)?.ready)return false
  s.step++
  s.auto=false
  s.throttle=0
  return true
}
export function advance(s,dt,input){
  s.time+=dt
  const nav=guide(s)
  let steer=input.turn
  if(steer||input.power||input.stop||!nav)s.auto=false
  if(s.auto){
    const braking=Math.sqrt(2*1.15*Math.max(0,nav.distance-nav.site.range*.55))
    steer=nav.inside?0:clamp(nav.turn*2.6,-1,1)
    s.throttle=nav.inside?0:Math.min(1,braking/9)*Math.max(0,Math.cos(nav.turn))**3
  }else s.throttle=input.stop?0:clamp(s.throttle+dt*input.power*.54,-.32,1)
  const desired=9*s.throttle
  s.speed+=clamp(desired-s.speed,-dt*1.6,dt*1.22)
  s.rate+=(steer*(.22+.13*Math.min(1,Math.abs(s.speed)/4))-s.rate)*(1-Math.exp(-dt*3))
  s.heading+=s.rate*dt
  const x=s.x+Math.sin(s.heading)*s.speed*dt,z=s.z-Math.cos(s.heading)*s.speed*dt
  s.limit=Math.hypot(x,z)>325||s.stops.some(site=>{
    const a=site.bearing*rad,dx=x-site.x,dz=z-site.z
    return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<site.w+10&&
      Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<site.l+10
  })
  if(s.limit){s.throttle=s.speed=0;s.auto=false}
  else {s.x=x;s.z=z}
}
