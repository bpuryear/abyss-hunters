import {centers} from './centers.js'
import {seaState} from './weather.js'

// Distances in chart kilometres. Keep the entire approach inside the
// surveyed open-water circle around each patrol origin (minimum 10.9 km).
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const between=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export function voyageInfo(c,v){
  const end=centers[c.region][v.job]
  const roll=Math.imul(c.seed+97*c.turn+v.job*19+c.region*59,2654435761)>>>0
  const angle=(roll%360)*Math.PI/180
  const point=(along,side=0)=>[end[0]+along*Math.cos(angle)-side*Math.sin(angle),
    end[1]+along*Math.sin(angle)+side*Math.cos(angle)]
  const start=point(8.4+(roll%14)*.1),fork=point(4.5),tender=point(2.25,(roll&1?1:-1)*2.7)
  const weather=seaState(c,v.job)
  const knots={Calm:16,Settled:15,Gale:13}[weather]
  const seconds=km=>Math.ceil(km*1000/(knots*.514444))
  const first=distance(start,fork),dispatch=seconds(first)
  const leg=distance(fork,tender)
  const directAt=dispatch+seconds(distance(fork,end))
  const tenderAt=dispatch+2*seconds(leg)
  const arrival=v.route==='tender'?tenderAt:directAt
  const adjustment=10+((roll>>>9)%6)*10
  const window=v.route==='tender'?-15:v.route==='direct'?adjustment:0
  const total=first+(v.route==='tender'?leg*2:distance(fork,end))
  const elapsed=v.elapsed
  const f=(elapsed-dispatch)/(arrival-dispatch)
  const position=elapsed<=dispatch?between(start,fork,elapsed/dispatch):
    v.route!=='tender'?between(fork,end,f):
      f<=.5?between(fork,tender,2*f):between(tender,end,2*f-1)
  const travelled=elapsed<=dispatch?first*elapsed/dispatch:first+f*(total-first)
  return {start,fork,tender,end,position,knots,weather,dispatch,directAt,tenderAt,arrival,adjustment,window,total,travelled}
}

export function validVoyage(c){
  const v=c.voyage
  if(v===undefined)return true
  if(!v||c.result||!centers[c.region]||![0,1,2].includes(v.job)||c.fleet[v.job]===2||
    ![null,'direct','tender'].includes(v.route)||!Number.isInteger(v.elapsed)||v.elapsed<0)return false
  const {dispatch,arrival}=voyageInfo(c,v)
  return v.route===null?v.elapsed<=dispatch:v.elapsed>=dispatch&&v.elapsed<=arrival
}
export function arrived(c){
  return !!c.voyage?.route&&c.voyage.elapsed===voyageInfo(c,c.voyage).arrival
}
export function advanceVoyage(c,seconds){
  const v=c.voyage
  const {dispatch,arrival}=voyageInfo(c,v)
  const until=v.route?arrival:dispatch
  v.elapsed=Math.min(until,v.elapsed+seconds)
  return v.elapsed===until
}

// Fictional roster, stable across the five days of one campaign.
export function watchOfficer(c){
  return ['Shaw','Mercer','Vale','Keane','Frost','Bell'][(c.seed+c.region)%6]
}

export function watchReport(c){
  const last=c.journal.at(-1)
  const memory=last?.approach==='tender'?'Tender work complete. ':
    last?.job===-1?'Refit complete. ':c.systems?.water?'Water still aboard. ':''
  return 'Officer '+watchOfficer(c)+' · '+memory+c.ammo+' torpedoes, '+c.repairs+' repair kits.'
}
