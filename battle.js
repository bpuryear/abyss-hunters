// A simultaneous board game played on the patrol chart. All pieces are public.
import {sectors} from './front.js'
export const moves=['press','brace','torpedo','commit']
const boats=['Gannet','Osprey','Kite','Shrike','Merlin']
export function deploy(s,c,index){
  const angle=(18+s.rng%49)*Math.PI/180
  const x=2600*Math.sin(angle),y=2600*Math.cos(angle)
  const rival=boats[index]
  Object.assign(s,{phase:'approach',deadline:840,hull:c.hull,repairs:c.repairs,
    heading:angle*180/Math.PI,targetHeading:angle*180/Math.PI,
    speed:22,targetSpeed:22,goal:{x,y,radius:950,name:sectors[index]},
    objective:'Contest the sector.',log:[rival+' challenges Sable for '+sectors[index]+'.'],
    battle:{c,index,rival,ammo:c.ammo,round:0,due:240,ours:0,theirs:0,pending:false,crewBusy:false,focus:1,strength:c.front[index]<0?5:4,
      intent:'advance',choice:'press',last:'',report:''}})
  s.hazards[0]={x:x-1250,y:y+800,radius:650,limit:24,name:'West Reef'}
  s.hazards[1]={x:x+1100,y:y-900,radius:640,limit:30,name:'East Bank'}
  s.hazards[2]={x:4500,y:4300,radius:960,limit:50,name:'High Rock'}
  s.world.vessels=[]
  s.contacts=[{id:'C04',name:'Submarine · '+rival,kind:'sub',x:x+550,y,heading:0,depth:38,speed:9,confidence:1}]
}
export function choose(s,key){
  const b=s.battle
  if(b&&!b.crewBusy&&!s.result&&moves.includes(key)&&(key!=='torpedo'||(b.ammo&&!b.pending))&&(key!=='commit'||b.pending))b.choice=key
}
export function inside(s){return Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius}
export function contest(s,report,finish,random){
  const b=s.battle,v=s.contacts[0]
  const a=s.time/120
  Object.assign(v,{x:s.goal.x+550*Math.cos(a),y:s.goal.y+550*Math.sin(a),heading:(360-a*180/Math.PI%360)%360})
  if(!s.hull)return finish(s,'loss','Sable lost. '+s.damage)
  s.phase=inside(s)?'contest':'approach'
  s.progress=1-(b.due-s.time)/(b.round?60:240)
  if(s.time<b.due)return
  const move=inside(s)?(b.crewBusy?'repair':b.choice):'absent'
  b.crewBusy=false
  const foe=b.intent
  const log=[]
  let hit=false
  if(b.pending){
    b.pending=false
    if(move==='commit'){
      const cost=foe==='guard'
      if(!cost||b.focus){
        if(cost)b.focus--
        b.strength=Math.max(0,b.strength-2)
        hit=true
        log.push('Hit. '+b.rival+' lost 2 strength.'+(cost?' Focus spent.':''))
      }else log.push('Attack blocked.')
    }else log.push('Attack abandoned.')
  }else if(move==='torpedo'){
    b.ammo--
    b.pending=true
    if(foe==='advance'&&b.theirs===2&&b.focus){
      b.focus--
      hit=true
      log.push('Focus spent to deny match point.')
    }
    log.push('Torpedo away. Crew committed.')
  }
  if(move==='repair')log.push('Crew on repairs.')
  if(move==='absent')log.push('Outside sector.')
  if(foe==='strike'&&move!=='absent'){
    if(move==='brace'){
      b.focus=Math.min(2,b.focus+1)
      log.push('Strike repelled. Focus restored.')
    }else{s.hull=Math.max(0,s.hull-28);log.push('Strike cost 28 hull.')}
  }
  if(move==='press'&&foe!=='strike'){b.ours++;log.push('Sable +1.')}
  if(move==='absent'||(foe==='advance'&&!hit)){b.theirs++;log.push(b.rival+' +1.')}
  if(!log.length)log.push('Standoff. No change.')
  b.report=log.join(' ')
  report(s,b.report)
  b.round++
  if(!s.hull)return finish(s,'loss','Sable lost in the battle for '+s.goal.name+'.')
  if(!b.strength)return finish(s,'win',b.rival+' defeated. Sable secures '+s.goal.name+'.')
  if(b.theirs>=3)return finish(s,'loss',b.rival+' took '+s.goal.name+'. The rival wins ties.')
  if(b.ours>=3)return finish(s,'win',b.rival+' withdrew. Sable controls '+s.goal.name+'.')
  if(s.time>=s.deadline)return finish(s,'loss','Time expired. The enemy holds '+s.goal.name+'.')
  // Counter the previous choice. No access to uncommitted player inputs.
  const roll=random(s)
  b.intent=move==='torpedo'?(roll<.45?'guard':roll<.8?'strike':'advance'):
    move==='brace'||move==='commit'?(roll<.65?'advance':'guard'):roll<.48?'strike':roll<.85?'advance':'guard'
  b.last=move
  b.choice=b.pending?'commit':'press'
  b.due+=60
  s.progress=0
}
