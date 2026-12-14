import {patchOffer,patchSeconds,patchSpeed} from './patch.js'
import {clock} from './operations.js'
import {forecast} from './sim.js'

export function updateCrew(s,projection,$,act){
  const p=s.battle.patch,offer=patchOffer(s)
  const show=offer||p?.remaining||s.time-p?.finished<6
  $('crewCall').hidden=!show
  if(!show)return
  const key=offer?.key??p.key
  const name=key[0].toUpperCase()+key.slice(1)
  const inside=Math.hypot(s.x-s.goal.x,s.y-s.goal.y)<=s.goal.radius
  const eta=f=>inside?'inside':f.arrival?clock(s.time+f.arrival):'no entry'
  act('patch').hidden=act('declinePatch').hidden=!offer
  act('patch').disabled=!!offer?.unsafe
  $('crewTask').textContent=name+(offer?' · Decide in '+offer.left+'s':p.remaining?' patch · '+p.remaining+'s':' · Crew clear')
  const cost=patchSpeed+' kn max · pumps off'
  $('crewCost').textContent=offer?'Patch takes '+patchSeconds+'s · '+cost+' · '+offer.benefit:
    p.remaining?cost+' · order held at '+s.targetSpeed+' kn':p.result
  const entry=eta(projection),patched=offer&&!offer.unsafe?eta(forecast(s,true)):null
  $('crewETA').textContent=offer?.unsafe?'Flooding too fast for patch':inside?'Inside circle':
    entry==='no entry'&&patched==='no entry'?'No entry projected either way':
    'Entry · '+entry+(patched?' / patch '+patched:'')
  return offer
}
