import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {historical} from './historical.js'
import {regions,vesselFor} from './regions.js'

const region=regions.findIndex(r=>r.year===1987)
const boat=vesselFor({region},'Sable')

for(const flexible of [false,true]){
  const model=historical(boat,1987,true,flexible)
  const [mesh]=model.children
  const center=-11.9 // Stowed mast axis in model metres
  const vertical=(x,z)=>new Raycaster(new Vector3(x,18,center+z),new Vector3(0,-1,0))
    .intersectObject(mesh).map(hit=>hit.point.y)
  const forward=(x,y)=>new Raycaster(new Vector3(x,y,center-8),new Vector3(0,0,1))
    .intersectObject(mesh)[0].point.z
  const mode=flexible?'patrol':'rigid'

  test('Sable '+mode+' has two open bridge wells and a fitted aft hatch',()=>{
    for(const z of [-2.42,1.93]){
      const [floor]=vertical(.12,z)
      assert.ok(floor>11&&floor<11.4)
      for(const x of [-1.01,1.01]){
        const [rim]=vertical(x,z)
        assert.ok(rim-floor>.6&&rim-floor<.76)
      }
    }
    const [front]=vertical(.12,-3.6),[tail]=vertical(.12,4)
    assert.ok(front-tail>.3&&front-tail<.45)
    for(const z of [2.94,3.17,3.4]){
      const [cover,deck]=vertical(.12,z)
      assert.ok(cover-deck>.04&&cover-deck<.095)
    }
  })

  test('Sable '+mode+' fin seats inside its footing and carries a small aft fairing',()=>{
    const p=mesh.geometry.attributes.position
    let vertices=0
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getY(i)-5.29)>1e-5)continue
      const x=p.getX(i),z=p.getZ(i)-center
      if(Math.abs(z)>5.1)continue
      assert.ok(vertical(x,z).some(y=>Math.abs(y-5.365)<1e-4))
      vertices++
    }
    assert.ok(vertices>=16)
    const aft=y=>new Raycaster(new Vector3(.04,y,center+8),new Vector3(0,0,-1))
      .intersectObject(mesh)[0].point.z
    const projection=aft(8.65)-aft(7.6)
    assert.ok(projection>.15&&projection<.42)
  })

  test('Sable '+mode+' brow is curved with two recessed panels',()=>{
    const nose=forward(.07,8)
    for(const x of [-1.03,1.03])assert.ok(forward(x,8)-nose>.4)
    assert.ok(forward(.07,8.55)-nose>.14)
    assert.ok(Math.abs(forward(.07,9.2)-nose)<.01)
    assert.ok(forward(.07,10.15)-nose>.08)
    assert.equal(mesh.geometry.attributes.position.count,(flexible?8412:4092)*3)
    assert.equal(mesh.geometry.groups.length,0)
  })
}
