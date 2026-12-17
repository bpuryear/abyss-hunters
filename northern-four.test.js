import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,ShaderLib} from 'three'
import {navalRegister,crossingHull} from './naval-register.js'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'

const fleet={alfa:[6],kilo:[4],typhoon:[-3,3],resolution:[3]}
const model=id=>navalModel(crossingHull('transit-'+id))
const vec=(a,i)=>new Vector3().fromBufferAttribute(a,i)

test('Only the four northern crossings opt into the screw rig and wet shoulders',()=>{
  for(const unit of navalRegister){
    const root=weatherHull(navalModel(unit))
    skySheen(root)
    const mat=root.children[0].material
    assert.equal(mat.defines?.ABYSS_NORTHERN,fleet[unit.model]?1:undefined,unit.name)
    assert.equal(!!root.userData.screws,!!fleet[unit.model],unit.name)
    if(!fleet[unit.model])continue
    const shader={...ShaderLib.standard,uniforms:{}}
    mat.onBeforeCompile(shader)
    assert.match(shader.fragmentShader,/float shoulder=/)
    assert.equal(mat.defines.SUB_FINISH,1)
  }
})

for(const [name,turns] of Object.entries(fleet)){
  test(name+' keeps screw tips submerged through a full rotation at both levels',()=>{
    const root=model(name),{detail,screws}=root.userData
    const g=root.children[0].geometry
    assert.equal(g.groups.length,0)
    assert.deepEqual(screws.map(s=>s.turns),turns)
    const {position}=g.attributes
    let end=screws[0].start
    for(const s of screws){
      assert.equal(s.start,end)
      end=s.end
      let radius=0
      for(let i=s.start;i<s.end;i++){
        const x=position.getX(i)-s.pivot[0],y=position.getY(i)-s.pivot[1]
        radius=Math.max(radius,Math.hypot(x,y))
      }
      // Maximum possible height over the whole swept circle at mean trim.
      assert.ok(radius>2&&radius+s.pivot[1]<(name==='kilo'?-.7:0),s.name)
    }
    assert.equal(end,position.count)
    detail(false)
    const distant=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(let i=screws[0].start;i<end;i++)assert.ok(distant.has(i))
    assert.ok(g.drawRange.count<.8*g.index.count)
    detail(true)
    assert.equal(g.drawRange.count,g.index.count)
  })

  test(name+' moves rigidly from rest without drift, stale uploads or shared instances',()=>{
    const root=model(name),{animateDeck,screws}=root.userData
    const {position,normal}=root.children[0].geometry.attributes
    const p=position.clone(),n=normal.clone(),axis=new Vector3(0,0,1)
    const t=.79
    for(let i=1;i<=79;i++)animateDeck(i/100,8,0,true,0)
    const start=screws[0].start*3
    for(const attr of [position,normal]){
      assert.deepEqual(attr.updateRanges,[{start,count:attr.array.length-start}])
    }
    assert.deepEqual(position.array.subarray(0,start),p.array.subarray(0,start))
    assert.deepEqual(normal.array.subarray(0,start),n.array.subarray(0,start))
    for(const s of screws){
      const pivot=new Vector3(...s.pivot),angle=t*s.turns*Math.PI/4
      for(let i=s.start;i<s.end;i++){
        const expected=vec(p,i).sub(pivot).applyAxisAngle(axis,angle).add(pivot)
        assert.ok(expected.distanceTo(vec(position,i))<.00001)
        assert.ok(vec(n,i).applyAxisAngle(axis,angle).distanceTo(vec(normal,i))<.00006)
      }
    }
    const version=position.version
    animateDeck(t,8,0,true,0)
    assert.equal(position.version,version)
    assert.deepEqual(model(name).children[0].geometry.attributes.position.array,p.array)
    for(const [speed,near,loss] of [[0,true,0],[8,false,0],[8,true,1],[8,true,2]]){
      animateDeck(t,8,0,true,0)
      assert.notDeepEqual(position.array,p.array)
      animateDeck(t,speed,0,near,loss)
      assert.deepEqual(position.array,p.array)
      assert.deepEqual(normal.array,n.array)
    }
    animateDeck(4.2,-4,0,true,0)
    animateDeck(8,4,0,true,0)
    assert.deepEqual(position.array,p.array)
  })
}
