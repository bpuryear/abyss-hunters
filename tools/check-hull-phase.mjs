// Verify the visible transforms against the shared wave field and report
// model datum vs water separately from analytic vs triangulated water.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Euler,Vector3} from 'three'
import {eyeWave,floatPose,swell} from '../float.js'

const dir=process.argv[2]||'results/hull-phase'
const datum=JSON.parse(await readFile(dir+'/datum.json','utf8'))
const {hulls,storm,speedMps,fps}=JSON.parse(await readFile(dir+'/report.json','utf8'))
assert.deepEqual(Object.keys(hulls),['Puffin','Fjord','Essex','Sable'])
const fixed=n=>+n.toFixed(4)
const peak=xs=>Math.max(...xs.map(Math.abs))
const span=xs=>Math.max(...xs)-Math.min(...xs)
const stats={}
for(const [name,{length,beam,frames}] of Object.entries(hulls)){
  assert.equal(frames.length,24)
  const model=datum.hulls[name]
  assert.equal(model.length,length)
  const sides=datum.zOverLength.map(()=>[])
  for(const [i,{t,fov,segments,center:meshCenter,marks,heave,pitch,roll}] of frames.entries()){
    assert.equal(fov,46)
    assert.equal(segments,300)
    assert.equal(t,(76+i)/fps)
    const expected=floatPose(0,-speedMps*t,0,length,beam,t,storm)
    for(const [key,value] of Object.entries({heave,pitch,roll})){
      assert.ok(Math.abs(value-expected[key])<1e-8,name+' '+key+' '+i)
    }
    // Translate the actual static waterline hits with the measured rigid
    // transform. Horizontal coordinates are relative to the subject at yaw 0.
    const rotation=new Euler(pitch,0,roll,'YXZ')
    const frame={x:0,y:-speedMps*t,z:1,w:0}
    for(const [j,z] of datum.zOverLength.entries()){
      for(const x of model.sideX[j]){
        const p=new Vector3(x,model.datumY,z*length).applyEuler(rotation)
        const water=eyeWave(p,{x:0,z:0},frame,t,()=>storm,segments,false)
        sides[j].push(p.y-model.datumY+heave-water)
      }
    }
    const cross=marks[4].hull-marks[3].hull
    assert.ok(Math.abs(cross-.8*beam*Math.cos(pitch)*Math.sin(roll))<1e-6,name+' cross slope')
    const along=marks[0].hull-marks[2].hull
    assert.ok(Math.abs(along-.88*length*Math.sin(pitch))<1e-6,name+' longitudinal slope')
    const center=swell.reduce((h,[,k,a,w])=>h+a*Math.sin((w-speedMps*k)*t),0)*(1+2*storm)
    assert.ok(Math.abs(meshCenter-center)<1e-8,name+' center phase '+i)
  }
  const points=frames.flatMap(f=>f.marks)
  const levels=frames.map(f=>f.center)
  const crest=levels.indexOf(Math.max(...levels))
  const trough=levels.indexOf(Math.min(...levels))
  assert.ok(crest>0&&crest<trough&&trough<frames.length-1)
  stats[name]={crest,trough,heaveSpanM:fixed(span(frames.map(f=>f.heave))),
    pitchSpanDegrees:fixed(span(frames.map(f=>f.pitch))*180/Math.PI),
    rollSpanDegrees:fixed(span(frames.map(f=>f.roll))*180/Math.PI),
    peakMeshErrorM:fixed(peak(points.map(m=>m.mesh-m.analytic))),
    sideRangesM:sides.map(values=>[fixed(Math.min(...values)),fixed(Math.max(...values))]),
    peakDatumDifferenceM:[0,1,2,3,4].map(j=>fixed(peak(frames.map(({marks})=>marks[j].hull-marks[j].mesh))))}
}
console.log(JSON.stringify(stats,null,2))
