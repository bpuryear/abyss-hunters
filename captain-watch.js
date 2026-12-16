import {clock} from './operations.js'

// A captain can help on a free patrol. The responder depends on who
// actually reached the passenger transfer, independent of the brief.
export function advanceCareer(s){
  const c=s.battle.career,f=c.ferry
  if(!f){
    const p=c.pickup
    if(!p||p.at||s.time>p.due)return
    if(c.mission==='onward')p.x=500+s.time
    if(Math.hypot(s.x-p.x,s.y-p.y)<=p.radius){
      p.at=s.time
      return p.cargo+' aboard from '+p.name+'. Return to port.'
    }
    if(s.time===p.due)return p.name+' transfer window closed. Continue at sea or return to port.'
    return
  }
  if(!f.responder&&s.time<=f.due&&Math.hypot(s.x-f.x,s.y-f.y)<=f.radius){
    f.responder='Sable'
    f.at=s.time
    return 'Morrow passengers transferred to Sable. Lark keeps her sailing.'
  }
  if(!f.responder&&s.time===f.due){
    f.responder=c.reliefAvailable?'Lark':'none'
    f.at=s.time
    return c.reliefAvailable?'Lark took Morrow’s passengers. Her next sailing is cancelled.':'Morrow still needs assistance. No relief vessel available.'
  }
  if(s.time===1200){
    c.stormAt=s.time
    return 'Storm closes North Haven. Patrol exits unaffected.'
  }
}

export function careerTask(s){
  const b=s.battle,c=b.career,f=c.ferry
  if(b.plan.seconds)return {task:'Returning via '+s.goal.name,deadline:'Hold '+b.plan.seconds+' / '+s.goal.hold+' s'}
  if(!f){
    const p=c.pickup
    if(p&&!p.at&&s.time<p.due)return {task:'Reach '+p.name+' · '+Math.ceil(Math.hypot(s.x-p.x,s.y-p.y))+' m',
      deadline:'Within 400 m · '+clock(p.due-s.time)+' left'}
    return {task:p?(p.at?p.cargo+' aboard':'Transfer missed'):'Free patrol · West Sound',
      deadline:'Return via '+s.goal.name+' · '+s.goal.hold+' s'}
  }
  const distance=Math.ceil(Math.hypot(s.x-f.x,s.y-f.y))
  if(!f.responder&&c.mission==='ferry')
    return {task:'Reach Morrow · '+distance+' m',deadline:'Within 400 m · '+clock(f.due-s.time)+' left'}
  return {task:f.responder==='Sable'?'Passengers aboard':f.responder==='Lark'?'Lark covered Morrow':c.mission==='free'?'Free patrol · West Sound':'Free patrol',
    deadline:'Return via '+s.goal.name+' · '+s.goal.hold+' s'}
}
