const routes=['hold','crossing','relay','crossing','relay']
const objectives={
  hold:{title:'Hold station',names:['Station'],hold:60},
  crossing:{title:'Cross the gates',names:['West gate','East gate'],hold:1},
  relay:{title:'Relay watch',names:['West relay','East relay'],hold:20}
}

export function inBand(stop,depth){
  return stop.level===undefined||Math.abs(depth-stop.level)<=5
}
export function band(stop){
  return stop.level===undefined?'':(stop.level-5)+'–'+(stop.level+5)+' m'
}

export function plan(c,index,version=3){
  const type=routes[index]
  const {title,names,hold}=objectives[type]
  // Keep route generation independent of the live simulation's random stream.
  let seed=c.seed^Math.imul(c.turn,0x9e3779b9)^Math.imul(index,0x85ebca6b)
  function draw(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  let x=0,y=0
  const stops=names.map((name,i)=>{
    // Even at the shortest range, a straight 36° course misses the first stop.
    const radians=(i===0?5+7*draw():72+34*draw())*Math.PI/180
    const distance=i===0?1060+230*draw():1200+350*draw()
    x+=distance*Math.sin(radians)
    y+=distance*Math.cos(radians)
    return {name,x,y,radius:400,hold}
  })
  // The relief schedule is disclosed before selecting a deployment.
  const deadline=({hold:225,crossing:290,relay:350})[type]+30*Math.floor(draw()*5)
  if(version>=3&&type==='relay'){
    stops[0].level=38
    stops[1].level=65+5*Math.floor(draw()*7)
  }
  return {type,title,stops,deadline,leg:0,seconds:0}
}

export function progress(s){
  const p=s.battle.plan
  const stop=p.stops[p.leg]
  if(p.seconds===stop.hold)return null
  const inside=Math.hypot(s.x-stop.x,s.y-stop.y)<=stop.radius
  p.seconds=inside&&inBand(stop,s.depth)?p.seconds+1:0
  s.progress=(p.leg+p.seconds/stop.hold)/p.stops.length
  if(p.seconds<stop.hold)return null
  if(p.leg===p.stops.length-1)return 'win'
  p.leg++
  p.seconds=0
  s.goal={...p.stops[p.leg]}
  return 'next'
}
