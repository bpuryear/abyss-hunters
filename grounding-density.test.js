import test from 'node:test'
import assert from 'node:assert/strict'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'

for(const [region,{year}] of regions.entries()){
  const unit=vesselFor({region},'Sable')
  test(year+' '+unit.name+' grounding mesh preserves bounds and one draw with a dense keel',()=>{
    const base=historical(unit,year,true).children[0].geometry
    const root=historical(unit,year,true,true)
    assert.equal(root.children.length,1)
    const [mesh]=root.children
    assert.ok(mesh.isMesh&&!Array.isArray(mesh.material))
    const g=mesh.geometry
    assert.equal(g.groups.length,0)
    base.computeBoundingBox()
    g.computeBoundingBox()
    assert.deepEqual(g.boundingBox,base.boundingBox)

    const {position,normal}=g.attributes
    assert.equal(normal.count,position.count)
    // Sample only the underside centreline, excluding deck fittings and fins.
    const keel=new Set()
    for(let i=0;i<position.count;i++){
      const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i)
      assert.ok(Math.abs(Math.hypot(x,y,z)-1)<1e-5,'non-unit normal at vertex '+i)
      if(Math.abs(position.getX(i))<1e-5&&position.getY(i)<0&&y<-.9)
        keel.add(position.getZ(i)/unit.length)
    }
    const stations=[...keel].sort((a,b)=>a-b)
    assert.ok(stations[0]<=-.36&&stations.at(-1)>=.36,'keel must span the contact region')
    for(let i=1;i<stations.length;i++){
      const start=Math.max(-.36,stations[i-1])
      const end=Math.min(.36,stations[i])
      assert.ok(end-start<=.021,'keel gap from '+start+' to '+end+' hull lengths')
    }
  })
}
