import {newFront,threat,advance} from '../front.js'
import {sortie,order,step} from '../sim.js'
import {moves} from '../battle.js'
const N=Number(process.argv[2]??128)
for(const p of ['idle','press','react','random','cards','hybrid']){
  let wins=0,cease=0,bouts=0,bw=0,refits=0,hullLost=0,rounds=0,lostShip=0,byControl=0,fullSector=0
  for(let seed=1;seed<=N;seed++){
    let c=newFront(seed),x=seed
    while(!c.result){
      if(c.hull<60||(['cards','hybrid'].includes(p)&&c.ammo<2)){
        c=advance(c,null,null);refits++;continue
      }
      let i=threat(c)
      if(process.argv[3]==='flex' && c.front[i]>0) {
        const open=c.front.findIndex(v=>v===0)
        if(open>=0)i=open
      }
      const s=sortie(c,i),b=s.battle
      if(c.front[i]===2)fullSector++
      while(!s.result){
        if(s.time===200&&p!=='idle')order(s,'speed',0)
        if(s.time===b.due-1){
          x=(Math.imul(1664525,x)+1013904223)>>>0
          const choice={
             idle:0,press:0,react:b.intent==='strike'?1:0,random:x>>>30,
             cards:b.pending?3:2,hybrid:b.pending?3:b.intent==='strike'?1:2
          }[p]
          order(s,'move',moves[choice])
        }
        step(s)
      }
      bouts++;bw+=+(s.result==='win');rounds+=b.round;hullLost+=c.hull-s.hull
      if(s.result==='win' && b.strength>0)byControl++
      c=advance(c,i,{win:s.result==='win',hull:s.hull,repairs:s.repairs,ammo:b.ammo})
    }
    wins+=+(c.result==='win')
    cease+=+c.reason.includes('ceasefire')
    lostShip+=+(c.hull===0)
  }
  const pct=(v,d=N)=>Math.round(v*1000/d)/10
  console.log(p,{wins,N,campaign:pct(wins),cease,lostShip,bw,bouts,battle:pct(bw,bouts),byControl,refits,fullSector,hullLost:hullLost/bouts,rounds:rounds/bouts})
}
