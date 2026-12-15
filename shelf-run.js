import {reliefGrid} from './relief-grid.js'
import {newPressure,applyPressure} from './pressure.js'
import {keel} from './seabed.js'

// A fixed east-west section. Bilinear relief is piecewise linear along
// this axis. Its minimum clearance must occur at a tip or grid centre line.
export function transect(tile,y){
  const sample=reliefGrid(tile)
  const z=x=>sample(x,y)
  const first=tile.west+tile.spacing/2
  function column(x,depth){
    let floor=Infinity,bay=1,at=x
    function include(pos){
      const h=z(pos)
      if(h===null)return 'Unknown coverage'
      if(h>=0)return 'Land'
      if(-h<keel)return 'Too shallow'
      if(-h<floor){
        floor=-h
        at=pos
        bay=pos>x+12?2:pos<x-12?0:1
      }
    }
    const blocked=include(x)||include(x-35)||include(x+35)
    if(blocked)return {blocked}
    const start=Math.ceil((x-35-first)/tile.spacing)
    for(let i=start;first+i*tile.spacing<x+35;i++){
      const reason=include(first+i*tile.spacing)
      if(reason)return {blocked:reason}
    }
    return {floor,bay,at,clearance:floor-keel-depth}
  }
  return {z,column}
}

export function startSection(){
  return {x:-750,depth:80,order:80,knots:12,speed:12,hull:100,t:0,
    battle:{pressure:newPressure()},message:''}
}

export function advanceSection(s,section){
  if(!s.hull)return
  // Speed controls bound translation to less than a hull length per tick.
  const dx=Math.max(-12,Math.min(12,s.knots))*.514444
  const proposed=s.x+dx
  const depth=s.depth+Math.max(-2,Math.min(2,s.order-s.depth))
  let col=section.column(proposed,depth)
  const reason=col.blocked
  if(reason){
    s.recovery=dx>0?'Astern':'Ahead'
    s.knots=0
    col=section.column(s.x,depth)
    if(col.blocked)throw Error('Invalid starting column')
  }else{
    s.x=proposed
    if(dx!==0)s.recovery=''
  }
  s.blocked=reason||(dx===0?s.blocked:null)
  s.speed=Math.abs(s.knots)
  s.depth=depth
  s.t++
  const alert=applyPressure(s,col)
  s.message=[s.blocked&&s.blocked+' · Select '+s.recovery+' to move clear.',alert].filter(Boolean).join(' / ')
}
