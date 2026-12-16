import test from 'node:test'
import assert from 'node:assert/strict'
import {centers} from './centers.js'
import {regionalBed} from './regional-bed.js'
import {shingleSites} from './shingle-sites.js'

const flat=(y,id='gebco26-2-0')=>({id,elevation:()=>y})
const disk=(sites,u,v,r=82)=>sites.filter(p=>(p.x-u)**2+(p.z-v)**2<=r*r)

test('shingle follows the chart in metres with positive Z south',()=>{
  for(const [relief164,u,v] of [[0,25000,-21500],[2,-11000,27687.5]]){
    const bed=regionalBed({battle:{relief164,index:0}})
    const sites=shingleSites(bed,u,v)
    assert.ok(disk(sites,u,v,20).length>0)
    assert.equal(disk(sites,u,v).length,sites.length)
    assert.deepEqual(new Set(sites.map(p=>p.kind)),new Set([0,1]))
    for(const {x,z,angle,scale} of sites){
      assert.ok([x,z,angle,scale].every(Number.isFinite))
      assert.ok(angle>=0&&angle<2*Math.PI&&scale>=.38&&scale<=1)
      const y=bed.elevation(x,-z)
      assert.ok(y>=-75&&y<=-5)
    }
  }
})

test('the complete shared shingle patch is identical after axial and diagonal floor shifts',()=>{
  const bed=flat(-18)
  for(const [u,v] of [[0,0],[-11062.5,27625]]){
    const sites=shingleSites(bed,u,v)
    assert.deepEqual(sites,shingleSites(bed,u,v))
    for(const du of [-62.5,0,62.5])for(const dv of [-62.5,0,62.5]){
      const next=shingleSites(bed,u+du,v+dv)
      const overlap=disk(sites,u+du,v+dv)
      assert.ok(overlap.length)
      assert.deepEqual(overlap,disk(next,u,v))
    }
  }
})

test('a change in patrol origin preserves regional stone positions and appearance',()=>{
  function samples(job){
    const [e,n]=centers[2][job].map(km=>km*1000)
    return shingleSites(flat(-18,'gebco26-2-'+job),-e,n).map(p=>({
      ...p,x:Math.round((p.x+e)*1e6),z:Math.round((p.z-n)*1e6)
    }))
  }
  assert.deepEqual(samples(0),samples(1))
  assert.deepEqual(samples(0),samples(2))
})

test('shingle forms loose patches with separated footprints and open sediment',()=>{
  const sites=shingleSites(flat(-22),0,0)
  const counts=[]
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
    counts.push(disk(sites,16*i+8,16*j+8,8).length)
  }
  assert.ok(Math.min(...counts)<=2&&Math.max(...counts)>=9)
  for(let i=0;i<sites.length;i++)for(let j=0;j<i;j++){
    const a=sites[i],b=sites[j]
    assert.ok((a.x-b.x)**2+(a.z-b.z)**2>=(1.2*(a.scale+b.scale))**2)
  }
})

test('shingle skips unsupported, uncovered, steep, shallow and deep terrain',()=>{
  for(const bed of [null,flat(null),flat(NaN),flat(-4.99),flat(-75.01),flat(-12,'gebco26-1-0'),
    flat(-18,'gebco26-3-0'),flat(-12,'other'),{...flat(-12),elevation:(x,z)=>.5*z-40}]){
    assert.deepEqual(shingleSites(bed,0,0),[])
  }
  for(const y of [-5,-75]){
    assert.ok(shingleSites(flat(y),0,0).length)
    assert.deepEqual(shingleSites(flat(y),NaN,0),[])
    assert.deepEqual(shingleSites(flat(y),0,Infinity),[])
  }
})
