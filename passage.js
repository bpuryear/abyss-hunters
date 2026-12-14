// Sound Passage. A radio timetable follows Orla's physical route.
// Each leg ends on a whole tick, with the last step clipped to the buoy.
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
const bearing=(a,b)=>(Math.atan2(b.x-a.x,b.y-a.y)*180/Math.PI+360)%360
const pace=14*.514444
const exit={x:13100,y:900}

function gate(s) {
  const op=s.operation
  s.phase=op.leg===0?'west':'east'
  s.goal={...op.gates[op.leg]}
  s.objective='Survey '+s.goal.name+' at 8–12 kn and 15–25 m for '+op.hold+' s.'
}

export function prepare(s,previous,refit,random) {
  const {seed,time,hull,repairs,rescued=0}=previous
  const yard=refit==='yard'
  const west={x:1500+600*random(s),y:4050+500*random(s),radius:650,name:'West buoy',by:(yard?620:740)+Math.floor((2700-time)/6)}
  const east={x:7350+1000*random(s),y:4700+1000*random(s),radius:650,name:'East buoy'}
  east.by=west.by+Math.ceil(dist(west,east)/pace)
  s.operation={prior:{seed,time,hull,repairs,rescued},refit,gates:[west,east],
    leg:0,hold:rescued?45:60,seconds:0,ferryLeg:0}
  s.hull=yard?100:hull
  s.repairs=yard?3:repairs
  s.deadline=2100
  s.heading=s.targetHeading=bearing(s,west)
  s.speed=s.targetSpeed=20
  s.storm=.8
  s.hazards=[
    {x:900,y:2180,radius:810,limit:25,name:'Lead Bank'},
    {x:4720,y:4500,radius:1190,limit:22,name:'Vik Shoal'},
    {x:6750,y:2300,radius:970,limit:18,name:'Seal Rock'}
  ]
  const [linnet,orla,wren,kestrel]=s.world.vessels
  for(const v of s.world.vessels) v.confidence=0
  Object.assign(linnet,{x:8800,y:3200,heading:271})
  Object.assign(orla,{x:west.x-pace*west.by,y:west.y,heading:90,speed:14})
  Object.assign(wren,{x:4000,y:750,heading:13})
  Object.assign(kestrel,{x:13000,y:6000,heading:245})
  s.world.cache={...east}
  s.world.ai.goal={...west}
  gate(s)
  s.log=['Lead Bank ahead. Rise to 20 m. Slow to 10 kn at 1.1 km.',
    rescued?'Runa’s pilot cuts survey time to 45 s per buoy.':'Allow 60 s of survey time per buoy.',
    yard?'Refit complete. Orla has a two-minute lead.':'Quick departure. Hull and stores carried over.']
}

export function sail(s,move) {
  const {vessels,ai}=s.world
  const op=s.operation
  const orla=vessels[1]
  for(const v of vessels) if(v!==orla) move(v,v.heading,v.speed*.514444)
  const point=op.gates[op.ferryLeg]??exit
  const d=dist(orla,point)
  orla.heading=bearing(orla,point)
  if(d>pace+1e-7) move(orla,orla.heading,pace)
  else {
    orla.x=point.x
    orla.y=point.y
    if(op.ferryLeg<2) {
      op.ferryLeg++
      ai.goal={...(op.gates[op.ferryLeg]??exit)}
      ai.history.push({time:s.time,goal:ai.goal,state:ai.state,confidence:1})
    } else orla.speed=0
  }
}

function escort(s) {
  // Orla supplies a live position by radio once both gates are marked.
  const {x,y}=s.world.vessels[1]
  s.goal={x,y,radius:700,name:'Orla'}
}

export function resolve(s,report,finish) {
  if(!s.hull) return finish(s,'loss','Hull failed. '+s.damage)
  if(s.time>=s.deadline) return finish(s,'loss','Orla sailed out of the escort window.')
  const op=s.operation
  const depthOK=s.depth>=15 && s.depth<=25
  if(op.leg===2) {
    escort(s)
    if(depthOK && dist(s,s.goal)<=s.goal.radius)
      finish(s,'win','Both buoys marked. Orla has a clear route and an escort.')
    return
  }
  if(op.ferryLeg>op.leg)
    return finish(s,'loss','Orla arrived at '+s.goal.name+' before your survey was complete.')
  if(!depthOK || dist(s,s.goal)>s.goal.radius || s.speed<8 || s.speed>12) return
  s.progress=++op.seconds/op.hold
  if(op.seconds<op.hold) return
  op.leg++
  op.seconds=0
  s.progress=0
  if(op.leg===1) {
    gate(s)
    report(s,'West marked. Cross Vik Shoal at 22 m or shallower.')
  } else {
    s.phase='escort'
    s.world.ai.state='withdraw'
    escort(s)
    s.objective='Meet Orla within 700 m at 15–25 m. Any speed.'
    report(s,'East marked. Orla is sending her position. Set a new course.')
  }
}
