// Strategic control experiment. Patrol wins are fixed inputs here.
import {newFront,threat,advance,outlook} from '../front.js'
const count=Number(process.argv[2]||128)
for(const strategy of ['push','neutral'])for(const policy of ['none','first','emergency']){
  const stats={strategy,policy,count,wins:0,secured:0,lead:0,fell:0,spent:0}
  for(let seed=1;seed<=count;seed++){
    let c=newFront(seed)
    while(!c.result){
      if(c.turn%2===0){
        const spend=!c.reserveUsed&&(policy==='first'||policy==='emergency'&&outlook(c,'refit').success.result==='loss')
        c=advance(c,null,null,spend)
        if(spend)stats.spent++
      }else{
        const neutral=c.front.indexOf(0)
        const target=strategy==='neutral'&&neutral>=0?neutral:threat(c)
        c=advance(c,target,{hull:100,repairs:2,ammo:0,win:true})
      }
    }
    if(c.result==='win'){
      stats.wins++
      if(c.reason.includes('ceasefire'))stats.lead++
      else stats.secured++
    }
    if(c.reason.includes('fell'))stats.fell++
  }
  console.log(JSON.stringify(stats))
}
