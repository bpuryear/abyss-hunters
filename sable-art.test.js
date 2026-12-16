import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {historical} from './historical.js'
import {fleets,regions,vesselFor} from './regions.js'
import {weatherHull} from './weathering.js'

const region=regions.findIndex(r=>r.year===1987)
const sable=vesselFor({region},'Sable')
const mesh=(unit,year,detail)=>historical(unit,year,detail).children[0].geometry

test('1987 Sable adds curvature within one draw and the submarine triangle budget',t=>{
  const root=historical(sable,1987,true)
  assert.equal(root.children.length,1)
  weatherHull(root)
  const {geometry:g,material}=root.children[0]
  assert.equal(material.defines.SUB_FINISH,1)
  const {position,normal,color}=g.attributes
  const original=mesh(sable,1987).attributes.position.count/3
  const triangles=position.count/3
  assert.equal(g.index,null)
  assert.ok(Number.isInteger(triangles)&&triangles>original&&triangles<4096)
  assert.equal(normal.count,position.count)
  assert.equal(color.count,position.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1))
  for(let i=0;i<normal.count;i++){
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
  }
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert.equal(min.z,-sable.length/2)
  assert.equal(max.z,sable.length/2)
  t.diagnostic(original+' → '+triangles+' triangles, '+(max.z-min.z)+' m overall')
})

// The lathed skin is emitted first. Stop at the cylindrical section so
// raised trim on the same stations cannot masquerade as hull curvature.
function bow(g){
  const {position,normal}=g.attributes
  const rings=new Map(),smooth=new Map()
  const end=-.4*sable.length
  let triangles=0
  for(let i=0;i<position.count;i+=3){
    const points=[i,i+1,i+2].map(j=>new Vector3().fromBufferAttribute(position,j))
    if(points.some(p=>p.z>end+1e-5))break
    triangles++
    const [a,b,c]=points
    const face=b.clone().sub(a).cross(c.clone().sub(a))
    for(const [j,p] of points.entries()){
      const n=new Vector3().fromBufferAttribute(normal,i+j)
      assert.ok(face.dot(n)>0,'nonzero face with consistent winding')
      const r=Math.hypot(p.x,p.y)
      if(r===0)assert.deepEqual(n.toArray(),[0,0,-1])
      else assert.ok(p.x*n.x+p.y*n.y>0,'outward skin normal')
      const key=p.toArray().join(',')
      if(smooth.has(key))assert.ok(smooth.get(key).distanceTo(n)<1e-6)
      smooth.set(key,n)
      if(rings.has(p.z))assert.ok(Math.abs(r-rings.get(p.z))<1e-5)
      rings.set(p.z,r)
    }
  }
  return {profile:[...rings].sort((a,b)=>a[0]-b[0]),triangles,vertices:smooth.size}
}

test('rounded bow closes on axis and widens smoothly to the registered beam',()=>{
  const base=bow(mesh(sable,1987))
  const {profile,triangles,vertices}=bow(mesh(sable,1987,true))
  assert.ok(profile.length>base.profile.length)
  assert.deepEqual(profile[0],[-sable.length/2,0])
  const [end,radius]=profile.at(-1)
  assert.equal(end,-.4*sable.length)
  assert.ok(Math.abs(2*radius-sable.beam)<1e-5)
  assert.equal(vertices,1+48*(profile.length-1))
  assert.equal(triangles,48+96*(profile.length-2))
  let previous=Infinity
  for(let i=1;i<profile.length;i++){
    const [z,r]=profile[i], [lastZ,lastR]=profile[i-1]
    const slope=(r-lastR)/(z-lastZ)
    assert.ok(slope>0&&slope<previous,'radius increases with diminishing slope')
    previous=slope
  }
})

test('detail flag preserves other hulls and the original wartime decks outside the new fittings',()=>{
  for(const [i,{year}] of regions.entries()){
    const units=year===1987?fleets[i].filter(u=>u.shape==='sub'&&u!==sable):[vesselFor({region:i},'Sable')]
    for(const unit of units){
      const normal=mesh(unit,year),detailed=mesh(unit,year,true)
      for(const key of ['position','normal','color']){
        if(year===1917&&unit.name==='E class'){
          // The E class replaces only the single mast. Compare everything
          // outside its narrow footprint, including the tower and deck.
          const outside=g=>g.attributes[key].array.filter((_,j)=>{
            const p=g.attributes.position,i=Math.floor(j/3)
            return p.getY(i)<5.949||Math.abs(p.getX(i))>.15||Math.abs(p.getZ(i)-1.1)>.15
          })
          assert.deepEqual(outside(detailed),outside(normal),key)
        }else if((year===1944&&unit.name==='Gato class')||(year===1943&&unit.name==='T class')){
          // The old tower extended down inside the deck to 0.87 times the hull radius.
          const belowDeck=g=>g.attributes[key].array.filter((_,j)=>
            g.attributes.position.getY(Math.floor(j/3))<.435*unit.beam-.001)
          assert.deepEqual(belowDeck(detailed),belowDeck(normal),key)
        }else assert.deepEqual(detailed.attributes[key].array,normal.attributes[key].array,unit.name+' '+key)
      }
    }
  }
})

test('aft skin tapers from the full beam to an outward facing stern cap',()=>{
  const g=mesh(sable,1987,true)
  const {position,normal}=g.attributes
  const start=bow(g).triangles*3
  const end=start+8*96*3 // cylinder and seven taper bands
  let lastRadius=sable.beam/2
  const smooth=new Map()
  for(let i=start;i<end;i++){
    const p=new Vector3().fromBufferAttribute(position,i)
    const n=new Vector3().fromBufferAttribute(normal,i)
    const key=p.toArray().join(',')
    if(smooth.has(key))assert.ok(smooth.get(key).distanceTo(n)<1e-6)
    smooth.set(key,n)
    assert.ok(n.x*p.x+n.y*p.y>0)
    if(p.z<=.24*sable.length+1e-5)assert.ok(Math.abs(n.z)<1e-6)
    else assert.ok(n.z>0)
    if((i-start)%(96*3)===2){
      const radius=Math.hypot(p.x,p.y)
      if(i===start+2)assert.ok(Math.abs(radius-lastRadius)<1e-5)
      else assert.ok(radius<lastRadius)
      lastRadius=radius
    }
  }
  assert.equal(smooth.size,9*48)
  for(let i=end;i<end+46*3;i++){
    assert.equal(position.getZ(i),sable.length/2)
    assert.equal(normal.getZ(i),1)
  }
})

test('Sable silhouette keeps its original envelope and limits bow chord deviation',()=>{
  const g=mesh(sable,1987,true)
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert.deepEqual([...min.toArray(),...max.toArray()].map(v=>+v.toFixed(3)),[-6.75,-5.7,-42.5,6.75,13.7,42.5])
  const {profile}=bow(g)
  for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,s]=profile[i]
    const slope=(s-r)/(b-a)
    for(let j=1;j<64;j++){
      const z=a+(b-a)*j/64
      const ideal=sable.beam*.5*Math.sqrt(1-((-.4-z/sable.length)/.1)**3)
      const deviation=Math.abs(ideal-r-(z-a)*slope)/Math.hypot(1,slope)
      assert.ok(deviation<.027,'bow departs from the art profile at '+z)
    }
  }
})
