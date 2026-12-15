// Run node tools/sweep160.mjs from the project root. No world or encounter.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {moveConvoy,newConvoy} from '../convoy.js'

const knot=.514444
const lane=(g,i,y)=>g.west+[0,-550,600][i]+.38*(y+1800)+320*Math.sin(y/940)
const rounded=n=>+n.toFixed(2)
const flows=[]
for(const kn of [.5,1,1.69])for(let deg=15;deg<360;deg+=30){
  const a=deg*Math.PI/180
  flows.push({x:knot*kn*Math.sin(a),y:knot*kn*Math.cos(a)})
}

function run(model,flow,trial,offset){
  const g=newConvoy(0)
  g.delay=121
  g.service=trial==='failure'?180:0
  if(model==='compensated')g.flow=flow
  const [lead,liner]=g.members
  const ship=trial==='failure'?liner:lead
  ship.x+=offset
  const end=trial==='failure'?300:trial==='yield'?180:0
  const obstacle={y:lead.y+180}
  obstacle.x=lane(g,0,obstacle.y)
  let nearest=Infinity,holdGap=Infinity,holdDisplacement=0,station,peak=0,lastOutside=0
  let lateralSquared=0,samples=0
  for(let t=1;t<=end+480;t++){
    const blocked=trial==='yield'&&t<=end
    const before=g.members.map(v=>[v.x,v.y])
    moveConvoy(g,t,blocked?[obstacle]:[])
    for(const [i,v] of g.members.entries()){
      if(model==='naive'){
        // Add drift after the legacy tick, with neither hold nor compensation.
        v.x+=flow.x
        v.y+=flow.y
      }
      if(model==='compensated'){
        const [x,y]=before[i],d=Math.hypot(v.x-x,v.y-y)
        assert.ok(Math.abs(d-v.groundSpeed*knot)<1e-8)
      }
      for(const w of g.members.slice(0,i))nearest=Math.min(nearest,Math.hypot(v.x-w.x,v.y-w.y))
    }
    if(blocked){
      holdGap=Math.min(holdGap,obstacle.y-lead.y)
      if(lead.speed===0)station??={x:lead.x,y:lead.y}
      if(station)holdDisplacement=Math.max(holdDisplacement,Math.hypot(lead.x-station.x,lead.y-station.y))
    }
    const error=Math.abs(ship.x-lane(g,g.members.indexOf(ship),ship.y))
    peak=Math.max(peak,error)
    if(t>end&&error>25)lastOutside=t-end
    if(t>end+300){lateralSquared+=error**2;samples++}
  }
  if(trial==='yield'&&model==='compensated'){
    assert.ok(station)
    assert.ok(holdGap>=165-1e-8&&holdDisplacement<1e-8)
  }
  return {nearest,peak,rms:Math.sqrt(lateralSquared/samples),lastOutside,holdGap,holdDisplacement}
}

const output={
  flows:'0.5, 1 and 1.69 kn toward 15 to 345 degrees every 30 degrees',
  models:'Still is legacy motion. Naive adds uniform current after each legacy tick including stops. Compensated uses group.flow.',
  trials:'Offset moves lead +/-100 m laterally. Failure slows second ship at t121–300. Yield places a stationary obstruction 180 m north on the lane for 180 s.',
  metrics:'Metres. Lane error is east displacement from lane at own northing for the affected ship. RMS over final 180 of 480 recovery seconds. Last outside is seconds after release beyond 25 m, 480 means unsettled. Minimum pair distance uses ship centres. Hold drift starts at zero propulsion.',
  results:{}
}
for(const trial of ['offset','failure','yield']){
  const result=output.results[trial]={}
  for(const model of ['still','naive','compensated']){
    const rows=flows.flatMap(f=>(trial==='offset'?[-100,100]:[0]).map(d=>run(model,f,trial,d)))
    const max=k=>rounded(Math.max(...rows.map(r=>r[k])))
    const min=k=>rounded(Math.min(...rows.map(r=>r[k])))
    result[model]={runs:rows.length,minimumPairDistance:min('nearest'),worstPeak:max('peak'),
      meanRMS:rounded(rows.reduce((sum,r)=>sum+r.rms,0)/rows.length),worstRMS:max('rms'),
      latestOutsideSeconds:max('lastOutside'),unsettled:rows.filter(r=>r.lastOutside===480).length,
      ...(trial==='yield'?{minimumNorthGap:min('holdGap'),maxHoldDrift:max('holdDisplacement')}:{})}
  }
}
const folder='docs/evidence/core160'
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/sweep.json',JSON.stringify(output,null,2)+'\n')
console.log(output.results)
