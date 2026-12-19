// CPU scene updates, excluding GPU work. No fixture-specific bird positions.
import * as T from 'three'
import {gannets} from '../models/gannets.js'
import {regionalBed} from '../regional-bed.js'
import {seabirdTracks} from '../models/seabird-tracks.js'

const bed=regionalBed({battle:{relief164:2,index:0}})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
const start=performance.now(),update=gannets(scene,new T.Vector3(-8,10,-5))
const setupMs=performance.now()-start
camera.position.set(112.55,18.36,-27.56)
camera.lookAt(0,3,0)
const [near,far]=scene.children
const counts={frames:0,empty:0,near:0,far:0,close:0,maxCloseRun:0,peakDraws:0,peakTriangles:0,peakCandidates:0}
let run=0
const eye=new T.Vector3(),times=[]
// One hour at 10 Hz. A level 4.6 m/s northward transit and fixed orbit.
for(let i=-300;i<36000;i++){
  const t=i/10,y=t*4.6
  const then=performance.now()
  update(0,y,0,2.3,camera,t,900,.05,bed)
  if(i<0)continue
  times.push(performance.now()-then)
  let candidates=0,close=false
  seabirdTracks(camera.position.x,y-camera.position.z,t,()=>candidates++)
  counts.peakCandidates=Math.max(counts.peakCandidates,candidates)
  counts.frames++
  counts.empty+=Number(!near.count&&!far.count)
  counts.near+=near.count
  counts.far+=far.count
  counts.peakDraws=Math.max(counts.peakDraws,Number(near.visible)+Number(far.visible))
  counts.peakTriangles=Math.max(counts.peakTriangles,
    (near.count*near.geometry.index.count+far.count*far.geometry.index.count)/3)
  for(let j=0;j<near.count;j++){
    eye.fromArray(near.instanceMatrix.array,16*j+12)
    if(eye.distanceTo(camera.position)<10)close=true
  }
  counts.close+=Number(close)
  run=close?run+1:0
  counts.maxCloseRun=Math.max(counts.maxCloseRun,run)
}
times.sort((a,b)=>a-b)
console.log(JSON.stringify({node:process.version,platform:process.platform,setupMs,
  p50Ms:times[17999],p95Ms:times[34199],...counts},null,2))
