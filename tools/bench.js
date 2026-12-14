import {create,order,step} from '../sim.js'
import {cpus,platform,arch} from 'node:os'
const times=[],outcomes={}
const start=performance.now()
for(let i=0;i<500;i++){
  const s=create(i+1987)
  const t=performance.now()
  while(!s.result){
    const d=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)
    if(i%3!==1){
      order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
      order(s,'speed',s.phase==='recover'&&d<950?5:18)
      if(s.phase==='escape'&&i%3===0)order(s,'depth',20)
    }
    step(s)
  }
  times.push(performance.now()-t)
  outcomes[s.reason]=(outcomes[s.reason]||0)+1
  if(process.argv.includes('--trace')&&i<3)console.log(s.seed,s.time,s.world.ai)
}
times.sort((a,b)=>a-b)
console.log(JSON.stringify({cpu:cpus()[0].model,platform:platform(),arch:arch(),node:process.version,
 durationMs:performance.now()-start,patrols:times.length,p50Ms:times[249],p95Ms:times[474],p99Ms:times[494],
 rssBytes:process.memoryUsage().rss,outcomes},null,2))
