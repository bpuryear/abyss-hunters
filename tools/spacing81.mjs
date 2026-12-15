// Run from repo root with node tools/spacing81.mjs > /tmp/spacing81.json
import {resolve} from 'node:path'
const [{startEncounter},{step},{vesselFor},{convoyAtOuter}]=await Promise.all(['planner','sim','regions','traffic'].map(k=>import(resolve(k+'.js'))))
const round=x=>+x.toFixed(3)
function run(seed,version){
 const s=startEncounter(seed,true,0,true,version),g=s.battle.convoy,m=g.members
 const ships=s.contacts.filter(v=>v.role==='Traffic'||v.kind==='ship')
 function radius(v){
 if(v.kind==='liner')return 80
 if(v.kind==='tug')return 25
 const {length,beam}=vesselFor(s.battle.c,v.id)
 return Math.hypot(length,beam)/2
 }
 const pairs=[],min={},heavy=[0,0,0],yielding=[0,0,0],marks=[null,null,null],start=m.map(v=>v.y)
 let entry=null,clear=null,north180
 m.forEach((a,i)=>{for(const b of [...m.slice(0,i),...ships])pairs.push({a,b,key:b.role==='Traffic'?'transit':ships.includes(b)?'ship':'convoy',r:radius(a)+radius(b),x:a.x-b.x,y:a.y-b.y})})
 while(!s.result&&s.time<s.deadline){
 step(s)
 if(s.time===180)north180=m.map(v=>round(v.y))
 if(convoyAtOuter(s))entry??=s.time
 else if(entry)clear??=s.time
 m.forEach((v,i)=>{
 if(v.job==='Heavy seas')heavy[i]++
 if(v.job==='Yielding')yielding[i]++
 if(v.y>=start[i]+1000)marks[i]??=s.time
 })
 for(const p of pairs){
 const {a,b,key,x,y}=p
 p.x=a.x-b.x;p.y=a.y-b.y
 const dx=p.x-x,dy=p.y-y,d2=dx*dx+dy*dy,f=d2?Math.max(0,Math.min(1,-(x*dx+y*dy)/d2)):0
 const metres=Math.hypot(x+f*dx,y+f*dy)-p.r
 if(!Number.isFinite(metres))throw Error('bad sample')
 if(!min[key]||metres<min[key].metres)min[key]={metres,seed,seconds:s.time-1+f,id:a.id,other:b.id}
 }
 }
 for(const v of Object.values(min)){v.overlap=v.metres<=0;v.metres=round(v.metres);v.seconds=round(v.seconds)}
 return {weather:s.battle.weather,end:s.time,entry,clear,marks,north180,heavy,yielding,min}
}
const rows=Array.from({length:256},(_,seed)=>({seed,base:run(seed,'crossing80'),current:run(seed,'crossing')}))
const gale=rows.filter(r=>r.current.weather==='Gale')
function stats(vals){
 const a=vals.sort((a,b)=>a-b)
 return {n:a.length,min:a[0],median:a[Math.floor(a.length/2)],mean:round(a.reduce((p,q)=>p+q,0)/a.length),max:a.at(-1),earlier:a.filter(v=>v<0).length}
}
function report(rs){
 const result={}
 for(const version of ['base','current']){
 const a=rs.map(r=>r[version])
 result[version]={entry:a.filter(r=>r.entry).length,clear:a.filter(r=>r.clear).length,yielding:a.filter(r=>r.yielding.some(Boolean)).length,overlap:a.filter(r=>Object.values(r.min).some(v=>v.overlap)).length,min:Object.fromEntries(['convoy','transit','ship'].map(k=>[k,a.map(r=>r.min[k]).sort((p,q)=>p.metres-q.metres)[0]]))}
 }
 for(const k of ['entry','clear'])result[k+'Delay']=stats(rs.filter(r=>r.current[k]&&r.base[k]).map(r=>r.current[k]-r.base[k]))
 result.delay1km=[0,1,2].map(i=>stats(rs.filter(r=>r.current.marks[i]&&r.base.marks[i]).map(r=>r.current.marks[i]-r.base.marks[i])))
 result.lag180=[0,1,2].map(i=>stats(rs.map(r=>r.base.north180[i]-r.current.north180[i])))
 return result
}
console.log(JSON.stringify({method:'Outer standard no input seeds 0-255 through end. base crossing80 current crossing. heavy and yielding are job seconds, marks are first 1000 m north from departure, north180 in metres. F/B/P. Entry and clear first observed Outer occupancy and release, null if unobserved. Delays paired only. Swept clearances follow tools/clearance58.mjs. Player and submerged excluded.',nonGaleChanged:rows.filter(r=>r.current.weather!=='Gale'&&JSON.stringify(r.current)!==JSON.stringify(r.base)).length,changedEnd:rows.filter(r=>r.current.end!==r.base.end).length,all:report(rows),gales:gale.length,gale:report(gale),rows},null,2))
