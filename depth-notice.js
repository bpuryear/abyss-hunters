// Keep the live hazard independent of transient chart and pause instructions.
export function depthNotice(s,warning,clock){
  const pressure=s.battle?.pressure
  if(s.damage){
    if(!pressure)return ''
    if(pressure.grounded&&s.damage.startsWith('Keel scraping'))
      return s.battle.own?.trim?'Grounded · Depth control locked':'Grounded · Order a shallower depth'
    return s.damage
  }
  if(!warning)return ''
  if(warning.name==='Storm damage')return 'Storm damage in '+clock(warning.t)+(s.battle?.own?.trim?' · Depth control locked':' · Minimum depth '+warning.limit+' m')
  const name=pressure&&warning.name==='Seabed'?'Grounding':warning.name
  if(pressure&&warning.name==='Seabed')return name+' in '+clock(warning.t)+' · Order a shallower depth'
  const action=s.battle?.strain?'Max depth '+warning.limit+' m':'Rise to '+warning.limit+' m or shallower'
  return name+' in '+clock(warning.t)+' · '+action
}
