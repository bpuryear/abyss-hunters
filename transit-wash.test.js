import {test} from 'node:test'
import assert from 'node:assert/strict'
import {navalRegister} from './naval-register.js'
import {navalModel} from './models/naval.js'
import {transitWash,shaftOffset} from './stern.js'

const contact={kind:'ship',role:'Traffic',speed:12,loss:0}
const surface=navalRegister.filter(u=>u.kind==='ship')
const kiev=surface.find(u=>u.model==='kiev')

test('the long wake belongs only to moving, intact surface crossings with a model',()=>{
  for(const variant of [{kind:'sub'},{kind:'liner'},{kind:'tug'},{role:'Escort'},
    {loss:1},{loss:2},...[NaN,Infinity,undefined,0,-1].map(speed=>({speed}))])
    assert.equal(transitWash({...contact,...variant},kiev),0)
  for(const unit of [null,{length:273},{...kiev,length:NaN},{...kiev,length:0},...navalRegister.filter(u=>u.kind==='sub')])
    assert.equal(transitWash(contact,unit),0)
})

test('all four eras have bounded, speed-dependent trails inside the water shader footprint',()=>{
  assert.deepEqual(new Set(surface.map(u=>u.year)),new Set([1917,1943,1944,1987]))
  for(const u of surface){
    const run=transitWash(contact,u),beam=u.beam/2
    assert.ok(run>u.length&&run<=550,u.name)
    assert.ok(transitWash({...contact,speed:5},u)<run)
    assert.equal(transitWash({...contact,speed:24},u),run)
    // Outer limit of the shader's local strip at the last visible sample.
    const distance=u.length/2+run
    const side=3.5*beam+.15*run
    assert.ok(Math.hypot(distance,side)<u.length/2+Math.max(350,run+50),u.name)
  }
})

test('wake extent does not depend on camera, chart coordinates or patrol epoch',()=>{
  const run=transitWash(contact,kiev)
  for(const heading of [0,90,180,359]){
    const pose=Object.freeze({...contact,x:1400,y:-820,heading,time:86400})
    assert.equal(transitWash(pose,kiev),run)
  }
})

test('stern wash begins over both packed shafts on each twin-screw escort',()=>{
  const twins=navalRegister.filter(unit=>shaftOffset(unit)>0)
  assert.deepEqual(twins.map(u=>u.model).sort(),['adams','kidd','rommel'])
  for(const unit of twins){
    const root=navalModel(unit)
    const p=root.children[0].geometry.attributes.position
    // The aft ends of the shafts sit at 89% of half-length, below the
    // waterline. Deduplicate split normals before finding each cap centre.
    const rings=[new Set(),new Set()]
    const draft=unit.model==='kidd'?5.85:4.7
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getY(i)+draft*.85)>.35||Math.abs(p.getZ(i)-unit.length*.445)>.025)continue
      const x=p.getX(i)
      rings[Number(x>0)].add(x)
    }
    for(const [side,ring] of rings.entries()){
      assert.equal(ring.size,5,unit.model)
      const center=[...ring].reduce((sum,v)=>sum+v,0)/ring.size
      assert.ok(Math.abs(center-(side*2-1)*shaftOffset(unit))<.001,unit.model)
    }
  }
})
