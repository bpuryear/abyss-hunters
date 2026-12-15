import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {crossingModel} from './crossing.js'
import catalog from './crossing.json' with {type:'json'}

for(const [kind,name,length,beam,draft] of [
  ['liner','fjord',148,22,8],['bergen','bergen',148,22,8],['tug','puffin_tug',42,11,3.8]
]){
  test(name+' holds its waterline, paint bins and rail LOD in a single indexed draw',t=>{
    const root=crossingModel(kind)
    assert.equal(root.name,name)
    assert.equal(root.children.length,1)
    const [{geometry:g,material}]=root.children
    assert.equal(material.defines.BAKED_SHADE,1)
    assert.ok(material.vertexColors&&!material.transparent)
    assert.equal(g.groups.length,0)
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    for(const [axis,d] of [['z',length],['x',beam]]){
      assert.ok(Math.abs(min[axis]+d/2)<.4&&Math.abs(max[axis]-d/2)<.4)
    }
    assert.ok(Math.abs(min.y+draft)<.01)
    assert.ok(max.y>draft&&max.y<2*beam)
    const {position:p,normal:n,color,coatingType:paint}=g.attributes
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    for(const attribute of [n,color,paint])assert.equal(attribute.count,p.count)
    for(let i=0;i<p.count;i++){
      assert.ok(Math.abs(a.fromBufferAttribute(n,i).length()-1)<.0001)
      assert.ok(a.fromBufferAttribute(color,i).toArray().every(x=>x>=0&&x<=1))
    }
    const bins=new Set(paint.array)
    for(const index of [0,1,3])assert.ok(bins.has(index))
    if(kind==='tug')assert.ok(bins.has(2))
    const indices=g.index.array
    assert.ok(indices.length<=3*36000&&indices.length%3===0)
    for(let i=0;i<indices.length;i+=3){
      const x=indices[i],y=indices[i+1],z=indices[i+2]
      assert.ok(x<p.count&&y<p.count&&z<p.count)
      assert.ok(paint.array[x]===paint.array[y]&&paint.array[x]===paint.array[z])
      a.fromBufferAttribute(p,x)
      b.fromBufferAttribute(p,y).sub(a)
      c.fromBufferAttribute(p,z).sub(a)
      assert.ok(b.cross(c).lengthSq()>1e-18,'collapsed triangle '+i/3)
    }
    root.userData.setRiggingDetail(1)
    const solid=g.drawRange.count
    assert.ok(solid>0&&solid<indices.length&&solid%3===0)
    for(let i=solid;i<indices.length;i++)assert.equal(paint.array[indices[i]],3)
    root.userData.setRiggingDetail(5)
    assert.ok(g.drawRange.count>=indices.length)
    const bytes=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,indices.byteLength)
    t.diagnostic(JSON.stringify({vertices:p.count,triangles:indices.length/3,solid:solid/3,bytes,
      encoded:catalog[kind].data.length,dimensions:g.boundingBox.getSize(a).toArray(),airDraft:max.y}))
  })
}
