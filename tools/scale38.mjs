// From the project root: node tools/scale38.mjs
// Opening centers only. Marker clearance uses reset chart projection in CSS pixels.
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {spreadFleet} from '../offshore.js'
import {vesselFor} from '../regions.js'
import {sortie} from '../sim.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const metrics={}
const add=(key,value)=>(metrics[key]??=[]).push(value)
const sizes=[[980,512],[600,400]]
const count=256
for(let seed=1;seed<=count;seed++){
  const original=prepareCrossing(sortie(newTheatre(seed,2),0))
  for(const [layout,s] of [['near',original],['offshore',spreadFleet(structuredClone(original))]]){
    const moving=s.contacts.filter(c=>c.kind!=='site'&&c.role!=='Traffic')
    const nearest=Math.min(...moving.map(c=>distance(s,c)))
    const pair=Math.min(...s.contacts.flatMap((a,i)=>s.contacts.slice(i+1).map(b=>distance(a,b))))
    add(layout+' nearest non-Transit vessel (m)',nearest)
    add(layout+' nearest non-Transit vessel (Sable lengths)',nearest/vesselFor(s.battle.c,'Sable').length)
    add(layout+' nearest vessel including Transit (m)',Math.min(...s.contacts.map(c=>distance(s,c))))
    add(layout+' closest contact pair (m)',pair)
    add(layout+' Kelda to Tern (m)',distance(...moving.filter(c=>c.id!=='C04')))
    for(const c of s.contacts.filter(c=>c.role!=='Traffic')){
      add(layout+' '+c.name+' (m)',distance(s,c))
      if(layout==='offshore')add(c.name+' ratio',distance(s,c)/distance(original,original.contacts.find(v=>v.id===c.id)))
    }
    for(const [w,h] of sizes){
      const scale=1.62*Math.min((w-36)/12400,(h-82)/10200)
      const gap=Math.min(...s.contacts.flatMap(c=>[w/2-Math.abs(c.x-180)*scale,h/2-Math.abs(c.y-460)*scale]))
      add(layout+' '+w+'×'+h+' minimum edge margin (px)',gap)
      add(layout+' '+w+'×'+h+' closest contact pair (px)',pair*scale)
    }
  }
}
const round=n=>+n.toFixed(3)
console.log('Single opening frames, seeds 1–'+count+'. Chart margins exclude labels.')
console.table(Object.entries(metrics).map(([metric,values])=>{
  values.sort((a,b)=>a-b)
  return {metric,min:round(values[0]),median:round((values[count/2-1]+values[count/2])/2),max:round(values.at(-1))}
}))
