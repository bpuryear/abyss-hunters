import assert from 'node:assert/strict'
import {test} from 'node:test'
import {centers} from './centers.js'
import {regionalBed,navigable} from './regional-bed.js'
import {floorAt,keel} from './seabed.js'

// Approximate chart-relative checks on pinned GEBCO 2026 overview samples.
// Each inland point is in kilometres from its regional frame origin.
const frames=[
  {name:'Reykjanes',depths:[88,141,130],inland:[49,37]},
  {name:'Mindanao',depths:[2211,2283,1647],inland:[32,25]},
  {name:'Vesterålen',depths:[107,80,146],inland:[-9,-25]},
  {name:'Sicily',depths:[1804,2432,71],inland:[-11,21]}
]
const bedFor=(relief164,index)=>regionalBed({battle:{relief164,index}})

test('legacy terrain stays procedural, each regional origin has its own cached bed',()=>{
  assert.equal(regionalBed({}),null)
  assert.equal(regionalBed({battle:{index:0}}),null)
  const beds=new Set(),ids=new Set()
  for(const r of frames.keys()){
    assert.equal(bedFor(r),bedFor(r,0))
    for(let job=0;job<3;job++){
      const bed=bedFor(r,job)
      assert.equal(bed.id,'gebco26-'+r+'-'+job)
      assert.equal(bed,bedFor(r,job))
      beds.add(bed)
      ids.add(bed.id)
    }
  }
  assert.equal(beds.size,12)
  assert.equal(ids.size,12)
})

for(const [r,{name,depths,inland}] of frames.entries()){
  test(name+' · all departure origins sample the same physical chart',()=>{
    const [east,north]=centers[r][0]
    const reference=bedFor(r,0)
    for(const [job,depth] of depths.entries()){
      const bed=bedFor(r,job)
      const [e,n]=centers[r][job]
      const floor=floorAt(0,0,[],bed)
      assert.ok(Math.abs(floor-depth)<2,'departure '+job+' depth '+floor)
      assert.equal(floor,-bed.elevation(0,0))
      assert.equal(bed.elevation((east-e)*1000,(north-n)*1000),reference.elevation(0,0))
      for(const heading of [0,45,90,180,270])assert.ok(navigable(bed,0,0,heading,keel))
      const x=(inland[0]-e)*1000,y=(inland[1]-n)*1000
      assert.ok(bed.elevation(x,y)>50)
      assert.equal(navigable(bed,x,y,45,keel),false)
      for(const dx of [-90,90])for(const dy of [-65,65]){
        const u=(dx-e)*1000,v=(dy-n)*1000
        assert.ok(Number.isFinite(bed.elevation(u,v)))
        for(const [a,b] of [[u+dx*4,v],[u,v+dy*5]]){
          assert.equal(bed.elevation(a,b),null)
          assert.equal(navigable(bed,a,b,0,keel),false)
        }
      }
    }
  })
}

test('bow and stern cannot enter dry, uncovered or shallower than keel cells',()=>{
  for(const edge of [null,0,5,-keel+1]){
    const bed={elevation:x=>x>30?edge:-50}
    assert.equal(navigable(bed,0,0,0,keel),true)
    assert.equal(navigable(bed,0,0,90,keel),false)
    assert.equal(navigable(bed,0,0,270,keel),false)
  }
})
