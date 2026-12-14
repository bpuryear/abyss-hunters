// From project root: node tools/ribbon41.mjs > results/ribbon41.svg
// Record the integrated ocean scene at one-second intervals, without player incidents.
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {startEncounter}=await import(resolve('planner.js'))
const {step}=await import(resolve('sim.js'))
const s=startEncounter(1987,false,0,true,'ocean')
s.battle.enemyAt=s.deadline+1
assert.equal(s.deadline,1320)
const frames=[]
const colors=['#9ce9cf','#ffb675','#a3c8ff']
const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
for(let t=0;t<=1320;t++){
 if(t)step(s)
 assert.equal(s.time,t)
 const g=s.battle.convoy
 frames.push(g.members.map(({name,job,x,y,speed,heading})=>({name,job:job==='Waiting'?'Pacing':job,x,y,speed,heading})))
}
const text=(x,y,line,size=15,fill='#dbe5df',anchor='start',weight=400)=>
  '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+line+'</text>'
const line=(x,y,a,b,c='#325057',w=1)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
const poly=(points,c,w=2)=>'<polyline points="'+points.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 838" width="1400" height="838" font-family="DejaVu Sans, sans-serif"><rect width="1400" height="838" fill="#0c1a20"/>'
out+=text(32,42,'Western convoy   /   22 minutes of movement',26,'#f0eee1','start',600)
out+=text(32,72,'Seed 1987   ·   One sample per second   ·   Ship traffic on, own incidents off   ·   North up   ·   Symbols enlarged',15,'#aec3c3')
for(let i=0;i<3;i++)out+=text(955+140*i,44,frames[0][i].name,18,colors[i],'start',600)
const moments=[120,326,435,1320]
const titles=['Together','Delay','Recovery','End of run']
for(const [j,t] of moments.entries()){
 const left=32+j*340
 const X=x=>left+42+(x+13500)*.05,Y=y=>488-(y+2000)*.05
 out+=text(left,116,stamp(t)+'    '+titles[j],19,'#f0eee1','start',600)
 out+='<rect x="'+left+'" y="130" width="314" height="368" fill="#11272d"/>'
 for(let x=-13000;x<=-10000;x+=1000)out+=line(X(x),130,X(x),498)
 for(let y=-2000;y<=5000;y+=1000)out+=line(left,Y(y),left+314,Y(y))
 for(let i=0;i<3;i++){
   const v=frames[t][i]
   out+=poly(frames.slice(0,t+1).filter((_,k)=>k%4===0||k===t).map(f=>X(f[i].x).toFixed(1)+','+Y(f[i].y).toFixed(1)),colors[i])
   out+='<path transform="translate('+X(v.x)+' '+Y(v.y)+') rotate('+v.heading+')" d="M0 -11 6 -2 6 10 -6 10 -6 -2 Z" stroke="#0c1a20" stroke-width="1.5" fill="'+colors[i]+'"/>'
   const y=524+24*i
   out+=text(left,y,v.name,15,colors[i])+text(left+87,y,v.job)+text(left+314,y,v.speed.toFixed(1)+' kn',15,colors[i],'end')
 }
 out+=line(left+16,169,left+66,169,'#adc5ca',2)+text(left+16,159,'1 km',13)
}
out+=text(32,614,'Speed over time    /    knots',17,'#f0eee1','start',600)
const X=t=>68+t*1290/1320,Y=k=>784-k*12
for(let k=0;k<=12;k+=3)out+=text(48,Y(k)+5,k,13,'#b4c7cc','end')+line(68,Y(k),1358,Y(k))
for(let t=0;t<=1320;t+=120)out+=text(X(t),810,stamp(t),13,'#b4c7cc','middle')+line(X(t),640,X(t),784)
for(let i=2;i>=0;i--)out+=poly(frames.map((f,t)=>X(t).toFixed(1)+','+Y(f[i].speed).toFixed(1)),colors[i],2)
console.log(out+'</svg>')
