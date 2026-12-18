import test from 'node:test'
import assert from 'node:assert/strict'
import {navalModel} from './models/naval.js'
import models from './models/naval.json' with {type:'json'}

for(const [name,cy,H] of [['forrestal',63,19.2],['kittyhawk',66,19.4]]){
  test(name+' keeps the A-7E on the platform through travel, dwell and return',()=>{
    const root=navalModel({model:name})
    const m=models[name],g=root.children[0].geometry
    const p=g.attributes.position,idx=g.index.array,[lo,hi]=m.lift.range
    // The reduced draw must include the platform surface and all four tyres.
    const far=new Set(idx.subarray(0,3*m.distant)),surface=[],feet=[],rings=[]
    const x=i=>p.getX(i),y=i=>p.getY(i),z=i=>p.getZ(i)
    const cross=(i,j,k)=>(x(j)-x(i))*(z(k)-z(i))-(x(k)-x(i))*(z(j)-z(i))
    for(let i=0;i<3*m.distant;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      if(a>=lo&&a<hi&&[a,b,c].every(j=>y(j)===Math.fround(H))&&Math.abs(cross(a,b,c))>10)surface.push([a,b,c])
    }
    // Two main wheels and the paired nose wheels, transformed from aircraft space.
    const angle=-12*Math.PI/180,s=Math.sin(angle),c=Math.cos(angle)
    for(const [u,v,r] of [[-1.35,-.88,.41],[1.35,-.88,.41],[-.16,4.24,.29],[.16,4.24,.29]]){
      for(const side of [-.11,.11])for(let j=0;j<8;j++){
        const a=j*Math.PI/4,U=u+side,V=v+r*Math.sin(a)
        const X=29.5+U*c+V*s,Z=-cy-V*c+U*s,Y=H+r*(1-Math.cos(a))
        const hits=[]
        for(let i=lo;i<hi;i++)if(Math.hypot(x(i)-X,y(i)-Y,z(i)-Z)<1e-5)hits.push(i)
        assert(hits.length&&hits.every(i=>far.has(i)),name+' tyre missing '+[X,Y,Z])
        rings.push(...hits)
        if(j===0)feet.push(...hits)
      }
    }
    for(const i of feet)assert(surface.some(([a,b,c])=>[cross(a,b,i),cross(b,c,i),cross(c,a,i)].every(v=>v*cross(a,b,c)>=0)))
    const table=surface.flat(),top=table[0]
    let min=Infinity,max=-Infinity
    for(let f=0;f<=288;f++){
      root.userData.animateDeck(f/24,0,false,true,false)
      assert(table.every(i=>y(i)===y(top)))
      assert(feet.every(i=>y(i)===y(top)))
      assert(rings.every(i=>y(i)>=y(top)))
      min=Math.min(min,y(top));max=Math.max(max,y(top))
    }
    assert.equal(min,Math.fround(H)-8)
    assert.equal(max,Math.fround(H))
    assert.equal(y(top),Math.fround(H))
    root.userData.animateDeck(6,8,0,true,0)
    assert.equal(y(top),min)
    root.userData.animateDeck(6,8,0,false,0)
    assert.equal(y(top),max)
    root.userData.animateDeck(6,8,0,true,0)
    root.userData.animateDeck(6,8,0,true,1)
    assert.equal(y(top),max)
  })
}

for(const model of ['nimitz','forrestal','kittyhawk']){
  test(model+' retains all fixed bearing rims at reduced detail',()=>{
    const root=navalModel({model})
    root.userData.detail(false)
    const {index,drawRange,attributes:{position:p}}=root.children[0].geometry
    const {batteries}=models[model]
    for(const [n,{base:[x,y,z],joint}] of batteries.entries()){
      const [height,radius,count]=joint[0]===0?[.304,.56,14]:[1.01,.81,16]
      const rim=new Set()
      for(const i of index.array.subarray(0,drawRange.count)){
        if(i>=batteries[n].range[0]||Math.abs(p.getY(i)-y-height)>.001)continue
        const dx=p.getX(i)-x,dz=p.getZ(i)-z
        if(Math.abs(Math.hypot(dx,dz)-radius)<.001)
          rim.add([dx,dz].map(v=>Math.round(v*1000)).join())
      }
      assert.equal(rim.size,count,'bearing '+(n+1))
    }
  })
}
