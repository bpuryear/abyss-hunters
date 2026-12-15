// Static first-contact comparison. Checks mesh vertices against the regional
// elevation field, excluding wave motion, hull tilt and terrain triangulation.
import assert from 'node:assert/strict'
import {Vector3,Box3} from 'three'
import {regions,vesselFor} from '../regions.js'
import {historical} from '../historical.js'
import {regionalBed} from '../regional-bed.js'
import {sampleHull} from '../footprint.js'

// All four sandbox areas use the same boat, irrespective of the terrain.
const c={region:2},year=regions[c.region].year,unit=vesselFor(c,'Sable')
const boat=historical(unit,year,true)
const bounds=new Box3().setFromObject(boat,true)
const vertices=[]
boat.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i++){
    const v=new Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
    vertices.push({forward:-v.z,right:v.x,rise:v.y-bounds.min.y})
  }
})

const seed=1987,posesPerArea=250,toleranceM=1e-5
const report={year,boat:unit.name,vertices:vertices.length,seed,posesPerArea,toleranceM,areas:[]}
function stats(){
  return {poses:0,overlaps:0,maxOverlapM:0,maxGapM:0,meanGapM:0}
}
function measure(s,gap){
  assert.ok(Number.isFinite(gap))
  s.poses++
  if(gap < -toleranceM)s.overlaps++
  s.maxOverlapM=Math.max(s.maxOverlapM,-gap)
  s.maxGapM=Math.max(s.maxGapM,gap)
  s.meanGapM+=(Math.max(0,gap)-s.meanGapM)/s.poses
}
const summary=()=>({legacy:stats(),current:stats()})
report.total=summary()
for(let region=0;region<regions.length;region++){
  const bed=regionalBed({battle:{relief164:region,index:0}})
  const area={id:bed.id,...summary()}
  let state=seed
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  for(let i=0;i<100000&&area.current.poses<posesPerArea;i++){
    const x=(random()-.5)*40000,y=(random()-.5)*40000,heading=random()*360
    const centre=-bed.elevation(x,y)
    if(!(centre>20&&centre<230))continue
    const angle=heading*Math.PI/180,sin=Math.sin(angle),cos=Math.cos(angle)
    const depth=(forward,right)=>-bed.elevation(x+sin*forward+cos*right,y+cos*forward-sin*right)
    // Use a fixed inclusion grid independent of both candidate algorithms.
    let shallow=false
    for(let u=-2;u<=2;u++)for(let v=-1;v<=1;v++){
      if(depth(u*bounds.max.z/2,v*bounds.max.x)<=16)shallow=true
    }
    if(shallow)continue
    const legacy=Math.min(centre,depth(35,0),depth(-35,0))
    const current=sampleHull(bed,x,y,heading).floor
    let contact=Infinity
    for(const v of vertices)contact=Math.min(contact,depth(v.forward,v.right)+v.rise)
    for(const row of [area,report.total]){
      measure(row.legacy,contact-legacy)
      measure(row.current,contact-current)
    }
  }
  assert.equal(area.current.poses,posesPerArea)
  report.areas.push(area)
}
console.log(JSON.stringify(report,(_,v)=>typeof v==='number'?Number(v.toFixed(6)):v))
