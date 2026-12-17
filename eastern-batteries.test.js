import {test} from 'node:test'
import assert from 'node:assert/strict'
import {navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const model of ['udaloy','sovremenny']){
  test(model+' batteries seek from rest and stow on damage or distant detail',()=>{
    const root=navalModel({model})
    const sibling=navalModel({model})
    assert.equal(root.children.length,1)
    const g=root.children[0].geometry
    const {position,normal}=g.attributes
    const {batteries,triangles,distant}=hulls[model]
    assert.equal(batteries.length,2)
    const pose=(t,near=true,loss=0)=>root.userData.animateDeck(t,8,0,near,loss)
    const snapshot=()=>[position.array.slice(),normal.array.slice()]
    const rest=snapshot()
    // Compare bytes to catch even a single drifting vertex on rewind.
    const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
    function check(expected){
      assert.ok(bytes(position.array).equals(bytes(expected[0])))
      assert.ok(bytes(normal.array).equals(bytes(expected[1])))
    }
    pose(.5)
    const split=batteries[1].range[0]*3
    assert.ok(bytes(position.array.subarray(split)).equals(bytes(rest[0].subarray(split))))
    pose(3.5)
    const moving=snapshot()
    let previous=0
    for(const {range:[start,barrel,end]} of batteries){
      assert.ok(previous<=start&&start<barrel&&barrel<end&&end<=position.count)
      for(const [k,attr] of [position,normal].entries()){
        const same=(a,b)=>bytes(attr.array.subarray(a*3,b*3)).equals(bytes(rest[k].subarray(a*3,b*3)))
        assert.ok(same(previous,start)&&!same(start,barrel)&&!same(barrel,end))
      }
      previous=end
    }
    assert.equal(previous,position.count)
    assert.ok(bytes(sibling.children[0].geometry.attributes.position.array).equals(bytes(rest[0])))
    const version=position.version
    pose(3.5)
    assert.equal(position.version,version)
    for(let i=0;i<200;i++)pose(i/20)
    pose(123.5)
    check(moving)
    for(const args of [[12],[4,false],[7,true,.5]]){
      pose(3.5)
      pose(...args)
      check(rest)
    }
    for(const near of [false,true]){
      root.userData.detail(near)
      assert.equal(g.drawRange.count,3*(near?triangles:distant))
    }
  })
}
