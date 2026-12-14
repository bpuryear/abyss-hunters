// Fixed-route control. Keep the same player inputs, vary only the rival rules.
import {newFront} from '../front.js'
import {sortie,order,step} from '../sim.js'
import {advanceRace,newRace} from '../rival.js'
import {plan} from '../sector.js'
const names=['hold','crossing','relay']
for(let index=0;index<3;index++){
  for(let style=0;style<3;style++){
    const samples=[]
    for(let seed=0;seed<250;seed++){
      const {stops}=plan({seed,turn:1+seed%12},index)
      const crew=newRace(style)
      const contact={x:1400,y:0,heading:0,speed:9,depth:38}
      for(let t=1;t<=999;t++){
        if(advanceRace(crew,stops,contact)==='win'){samples.push(t);break}
      }
    }
    if(samples.length!==250)throw Error('Crew stranded')
    samples.sort((a,b)=>a-b)
    console.log(names[index],newRace(style).style,'min, median, max',samples[0],samples[125],samples.at(-1))
  }
}
for(const mode of ['orbit','race']){
  for(const assist of [false,true]){
    const stats={mode,assist,runs:0,won:0,beaten:0,foundered:0,deadline:0}
    for(let seed=1;seed<=128;seed++)for(let sector=0;sector<5;sector++){
      const s=sortie(newFront(seed),sector)
      if(mode==='orbit'){
        delete s.battle.race
        delete s.battle.times
        s.battle.version=1
      }
      while(!s.result){
        if(assist&&!s.battle.guided&&!s.battle.plan.seconds)order(s,'guide')
        step(s)
      }
      stats.runs++
      if(s.result==='win')stats.won++
      else if(!s.hull)stats.foundered++
      else if(s.reason.includes('completed the route first'))stats.beaten++
      else stats.deadline++
    }
    console.log(JSON.stringify(stats))
  }
}
