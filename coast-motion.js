import {regionalBed,navigable} from './regional-bed.js'
import {keel} from './seabed.js'

// Regional layout is generated once. Search concentric rings in a fixed
// order so the journal reconstructs the same shoreline and water positions.
function suitable(bed,v,x,y){
  if(v.kind==='site')return bed.elevation(x,y)>0
  return navigable(bed,x,y,v.heading,keel+(v.depth||0))
}

function place(bed,v){
  if(suitable(bed,v,v.x,v.y))return
  for(let r=250;r<=180000;r+=r<5000?250:500){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      const x=Math.round(v.x+r*Math.cos(a)),y=Math.round(v.y+r*Math.sin(a))
      if(suitable(bed,v,x,y)){
        v.x=x
        v.y=y
        return
      }
    }
  }
  throw new RangeError('No valid regional position')
}

function remember(v){
  v.coastFix={x:v.x,y:v.y,heading:v.heading,depth:v.depth}
}

function fleet(s){
  return [...s.contacts,...(s.battle.convoy?.members??[])]
}

export function placeFleet(s){
  const bed=regionalBed(s)
  if(bed)for(const v of fleet(s)){
    place(bed,v)
    if(v.kind!=='site')remember(v)
  }
  return s
}

// Never project an advancing vessel onto a distant safe point. Recover its
// previous valid pose and turn a free-moving hull back into its own wake.
// Scheduled traffic must keep its route axis for the next timetable sample.
export function protectFleet(s){
  const bed=regionalBed(s)
  if(bed)for(const v of fleet(s)){
    if(v.kind==='site')continue
    if(!suitable(bed,v,v.x,v.y)){
      if(v.coastFix)Object.assign(v,v.coastFix)
      else place(bed,v)
      if(v.role!=='Traffic')v.heading=(v.heading+180)%360
      if('groundSpeed' in v){v.groundSpeed=0;v.course=v.heading}
    }
    remember(v)
  }
  return s
}
