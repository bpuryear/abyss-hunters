import {newFront,threat,advance,outlook} from '../front.js'
import {sortie,order,step} from '../sim.js'
import {condition} from '../integrity.js'
const N=Number(process.argv[2]??128)
const cover=process.env.COVER||'none'
if(!['none','first','emergency'].includes(cover))throw Error('Unknown reserve policy')
for(const p of process.env.CREW_ONLY?['crew']:['idle','immediate','repair','conserve','helm','route','crew']){
  let spent=0,wins=0,cease=0,bouts=0,bw=0,refits=0,structuralLoss=0,duration=0,lostShip=0,sunk=0,fullSector=0
  for(let seed=1;seed<=N;seed++){
    let c=newFront(seed)
    while(!c.result){
      if(c.hull<60||(p!=='idle'&&c.ammo<(p==='conserve'?2:3))){
        const spend=!c.reserveUsed&&(cover==='first'||cover==='emergency'&&outlook(c,'refit').success.result==='loss')
        spent+=+spend
        c=advance(c,null,null,spend);refits++;continue
      }
      let i=threat(c)
      if(process.argv[3]==='flex' && c.front[i]>0) {
        const open=c.front.findIndex(v=>v===0)
        if(open>=0)i=open
      }
      const s=sortie(c,i),b=s.battle
      if(c.front[i]===2)fullSector++
      while(!s.result){
        if(['helm','route','crew'].includes(p)&&!s.repairing&&!b.plan.seconds){
          if(!b.guided)order(s,'guide')
          if(!s.targetSpeed)order(s,'speed',16)
        }
        if(p!=='helm'&&p!=='idle'&&(!condition(b.foe).flooding||p!=='conserve'||s.time%95===0))order(s,'fire')
        if((p==='repair'||p==='conserve'||p==='crew')&&condition(b.own).flooding)order(s,'repair')
        step(s)
      }
      bouts++;bw+=+(s.result==='win');duration+=s.time;structuralLoss+=c.hull-s.hull
      if(b.sunk)sunk++
      c=advance(c,i,{win:s.result==='win',hull:s.hull,repairs:s.repairs,ammo:b.ammo,systems:b.own})
    }
    wins+=+(c.result==='win')
    cease+=+c.reason.includes('ceasefire')
    lostShip+=+(c.hull===0)
  }
  const pct=(v,d=N)=>Math.round(v*1000/d)/10
  console.log(p,{cover,spent,wins,N,campaign:pct(wins),cease,lostShip,bw,bouts,battle:pct(bw,bouts),sunk,refits,fullSector,structuralLoss:structuralLoss/bouts,seconds:duration/bouts})
}
