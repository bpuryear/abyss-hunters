import test from 'node:test'
import assert from 'node:assert/strict'
import {regionalBed} from './regional-bed.js'
import {centers} from './centers.js'
import {kelpSites} from './kelp.js'

const snap=8*750/96
const flat=(height,id='gebco26-2-0')=>({id,elevation:()=>height})
const nearby=(sites,east,north)=>sites.filter(p=>Math.hypot(p.x-east,p.z+north)<=95)

test('northern kelp follows signed survey elevations at absolute chart coordinates',()=>{
  for(const [relief164,east,north] of [[0,25000,21500],[2,29500,-20000]]){
    const bed=regionalBed({battle:{relief164,index:0}})
    const sites=kelpSites(bed,east,north)
    assert.ok(nearby(sites,east,north).length>0,bed.id)
    assert.equal(new Set(sites.map(p=>[p.x,p.z].join())).size,sites.length)
    assert.deepEqual(new Set(sites.map(p=>Math.floor(p.form*3))),new Set([0,1,2]))
    for(const {x,y,z,scale,angle} of sites){
      assert.ok([x,y,z,scale,angle].every(Number.isFinite))
      assert.ok(scale>0)
      assert.ok(y>=-32&&y<=-5)
      assert.equal(y,bed.elevation(x,-z))
    }
  }
})

test('floor shifts leave the same plants in the common 95 m neighbourhood',()=>{
  const bed=flat(-14)
  const ordered=sites=>sites.sort((a,b)=>a.x-b.x||a.z-b.z)
  let compared=0
  for(const [x,y] of [[-snap,0],[0,snap],[snap,-snap],[-11125,-27875]]){
    const sites=kelpSites(bed,x,y)
    for(const [east,north] of [[x+snap,y],[x,y-snap],[x-snap,y+snap]]){
      const common=plants=>ordered(nearby(nearby(plants,x,y),east,north))
      const same=common(sites)
      assert.deepEqual(common(kelpSites(bed,east,north)),same)
      compared+=same.length
    }
    assert.deepEqual(kelpSites(bed,x,y),sites)
  }
  assert.ok(compared>0)
})

test('a uniform shallow shelf has both clear water and clusters of plants',()=>{
  const bed=flat(-16)
  const cells=new Map()
  for(let x=-500;x<500;x+=125)for(let y=-500;y<500;y+=125){
    const sites=kelpSites(bed,x,y)
    for(const p of sites){
      // Tile adjacent patches without counting any plant twice.
      const u=p.x-x+62.5,v=-p.z-y+62.5
      if(u<0||u>=125||v<0||v>=125)continue
      const key=[x,y,Math.floor(u/25),Math.floor(v/25)].join()
      cells.set(key,(cells.get(key)??0)+1)
    }
  }
  assert.ok(cells.size>0&&cells.size<8*8*25*.8,'expected open 25 m squares')
  assert.ok(Math.max(...cells.values())>=2,'expected some groups')
})

test('dry, uncovered, deep and ineligible terrain stays bare',()=>{
  for(const h of [NaN,Infinity,-Infinity,undefined,0,5,-4.99,-32.01,-150]){
    assert.deepEqual(kelpSites(flat(h),0,0),[],String(h))
  }
  for(const id of ['gebco26-1-0','gebco26-3-0','unmapped']){
    assert.deepEqual(kelpSites(flat(-16,id),0,0),[],id)
  }
})

test('changing patrol origin preserves the same regional stand',()=>{
  const regional=job=>{
    const [x,y]=centers[2][job].map(km=>1000*km)
    const sites=kelpSites(flat(-18,'gebco26-2-'+job),-x,-y)
    return nearby(sites,-x,-y).map(p=>({
      ...p,x:Math.round((p.x+x)*1e6),z:Math.round((p.z-y)*1e6)
    }))
  }
  const stand=regional(0)
  assert.ok(stand.length>0)
  assert.deepEqual(regional(1),stand)
  assert.deepEqual(regional(2),stand)
})

test('both depth limits are inclusive and invalid patch coordinates are ignored',()=>{
  for(const height of [-5,-32]){
    const bed=flat(height)
    assert.ok(kelpSites(bed,0,0).length>0)
    assert.deepEqual(kelpSites(bed,NaN,0),[])
    assert.deepEqual(kelpSites(bed,0,Infinity),[])
  }
  assert.deepEqual(kelpSites(null,0,0),[])
})
