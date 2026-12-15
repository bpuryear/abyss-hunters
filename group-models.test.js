import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {groupModel} from './group-models.js'

// One opaque mesh per civilian in the color pass. Measure CPU geometry
// buffers and submitted faces here, not GPU time or native device FPS.
for(const [kind,length,beam,draft] of [
  ['liner',148,22,8],
  ['bergen',148,22,8],
  ['tug',42,11,3.8]
]){
  test(kind+' keeps game scale, valid vertex data and a single draw under budget',t=>{
    const root=groupModel(kind),objects=[]
    root.traverse(o=>{if(o.isMesh||o.isLine||o.isPoints||o.isSprite)objects.push(o)})
    assert.equal(objects.length,1)
    const [mesh]=objects
    assert.ok(mesh.isMesh&&mesh.visible&&!mesh.isInstancedMesh)
    assert.ok(mesh.material.isMaterial&&mesh.material.visible&&mesh.material.vertexColors)
    assert.equal(mesh.material.transparent,false)

    const {min,max}=new Box3().setFromObject(root,true)
    // Small deck fittings and fenders can extend past the nominal hull.
    for(const [axis,dimension] of [['z',length],['x',beam]]){
      assert.ok(Math.abs(min[axis]+dimension/2)<1,axis+' minimum '+min[axis])
      assert.ok(Math.abs(max[axis]-dimension/2)<1,axis+' maximum '+max[axis])
    }
    assert.ok(Math.abs(min.y+draft)<.1,'draft '+(-min.y))
    assert.ok(max.y>draft&&max.y<2*beam,'height above water '+max.y)

    const g=mesh.geometry,{position,normal,color}=g.attributes
    assert.equal(g.drawRange.start,0)
    const count=g.index?.count??position.count
    assert.ok(g.drawRange.count>=count)
    assert.ok(count>0&&count%3===0&&count/3<=20000,count/3+' triangles')
    for(const attr of [position,normal,color]){
      assert.equal(attr.itemSize,3)
      assert.equal(attr.count,position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    assert.ok(color.array.every(c=>c>=0&&c<=1))
    const coating=g.attributes.coatingType
    assert.equal(coating.count,position.count)
    assert.equal(coating.itemSize,1)
    assert.ok(coating.array.every(c=>Number.isInteger(c)&&c>=0&&c<=3))
    assert.equal(coating.normalized,false)
    // Keep paint on the shell, glazing above water and fittings on deck.
    // Only the tug is required to have rubber fenders.
    const counts=[0,0,0,0],bowHeight=kind==='tug'?4.15:9.6
    for(let i=0;i<coating.count;i++){
      const mask=coating.getX(i),height=position.getY(i)
      counts[mask]++
      if(mask===0&&height>bowHeight+.01)assert.fail('Hull coating above the bow at vertex '+i)
      if(mask===1&&height<=0)assert.fail('Glazing below water at vertex '+i)
    }
    assert.ok(counts[0]&&counts[1]&&counts[3],'missing hull, glazing or fittings')
    if(kind==='tug')assert.ok(counts[2]>0,'missing tug fenders')
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    for(let i=0;i<normal.count;i++){
      if(Math.abs(a.fromBufferAttribute(normal,i).lengthSq()-1)>1e-5)
        assert.fail('Non-unit normal at vertex '+i)
    }
    const vertex=i=>g.index?g.index.getX(i):i
    if(g.index)assert.ok(g.index.array.every(i=>i<position.count))
    let collapsed=0
    for(let i=0;i<count;i+=3){
      const x=vertex(i),y=vertex(i+1),z=vertex(i+2)
      // Shader interpolation would blend distinct coating IDs on the same face.
      if(coating.getX(x)!==coating.getX(y)||coating.getX(x)!==coating.getX(z))
        assert.fail('Mixed coating IDs on triangle '+i/3)
      a.fromBufferAttribute(position,x)
      b.fromBufferAttribute(position,y)
      c.fromBufferAttribute(position,z)
      if(b.sub(a).cross(c.sub(a)).lengthSq()===0)collapsed++
    }
    assert.equal(collapsed,0)
    const bytes=Object.values(g.attributes).reduce((n,v)=>n+v.array.byteLength,g.index?.array.byteLength??0)
    t.diagnostic(count/3+' triangles, '+bytes+' geometry bytes, '+collapsed+' collapsed')
    g.dispose()
    mesh.material.dispose()
  })
}

for(const [kind,diameter,cables] of [['liner',.12,12],['bergen',.14,4]]){
  test(kind+' omits only crane cables below a quarter pixel and restores the same index buffer',()=>{
    const root=groupModel(kind),mesh=root.children[0],g=mesh.geometry
    const index=g.index,original=index.array.slice(),threshold=.25/diameter
    const detail=root.userData.setRiggingDetail
    detail(threshold)
    assert.equal(g.drawRange.count,Infinity)
    detail(threshold-.001)
    // Each seven-sided cylinder has two wall triangles and two cap
    // triangles per segment. Check the removed vertices are on the cables.
    const solid=index.count-cables*7*4*3
    assert.deepEqual(g.drawRange,{start:0,count:solid})
    for(const i of index.array.subarray(solid)){
      const {position:p}=g.attributes
      const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
      if(kind==='liner'){
        assert.ok(Math.abs(x-.6)<.061&&y>16.93&&y<24.07)
        assert.ok([-28.5,-1.5,25.5].some(base=>z>=base-21.07&&z<=base+2.07))
      }else{
        assert.ok(Math.abs(x-1)<.071&&y>=13&&y<=18)
        assert.ok(Math.min(Math.abs(z+6),Math.abs(z-34))<.071)
      }
    }
    for(const ppm of [0,Infinity,threshold-.01,threshold+.01,Infinity]){
      detail(ppm)
      assert.equal(g.drawRange.count,ppm<threshold?solid:Infinity)
    }
    assert.equal(g.index,index)
    assert.deepEqual(g.index.array,original)
    g.dispose()
    mesh.material.dispose()
  })
}
