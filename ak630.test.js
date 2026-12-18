import test from 'node:test'
import assert from 'node:assert/strict'
import {navalModel,akStations,akMount} from './models/naval.js'

for(const [model,count] of Object.entries({kirov:8,kiev:8,kynda:4,grisha:1,kresta1:2,kresta2:4})){
  test(model+' retains the AK-630 housing, jacket and seat in both detail levels',()=>{
    const root=navalModel({model})
    const g=root.children[0].geometry,p=g.attributes.position
    const mounts=akStations(model)
    assert.equal(mounts.length,count)
    assert.equal(akMount({model}),mounts.filter(m=>m.side!==-1).sort((a,b)=>a.base[2]-b.base[2])[0])
    if(model==='kirov'){
      for(const side of [-1,1]){
        const [fore,aft]=mounts.filter(m=>m.side===side&&m.base[2]<0).sort((a,b)=>a.base[2]-b.base[2])
        assert.ok(aft.base[1]>fore.base[1]+.5)
      }
    }
    for(const full of [true,false]){
      root.userData.detail(full)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const {base:[x,y,z],side,range} of mounts){
        let seat=0,roof=0,sleeve=0,rims=0
        // Measure the authored stowed pose. Grisha faces aft.
        for(const i of visible){
          const u=p.getX(i)-x,v=p.getZ(i)-z,h=p.getY(i)-y
          if(Math.abs(u)>2.5||Math.abs(v)>2.5)continue
          const forward=side?side*u:v,cross=side?v:u
          if(Math.abs(h-.815)<.002&&Math.abs(Math.hypot(u,v)-.79)<.002)seat++
          if(Math.abs(h-1.54)<.002&&Math.abs(cross)<.134&&Math.abs(forward)<.56)roof++
          if(Math.abs(h-1.17)<.12&&Math.abs(cross)<.12){
            if(Math.abs(forward-2.46)<.001)sleeve++
            if(Math.abs(forward-2.476)<.001)rims++
          }
        }
        // Faces on both sloped cheeks must see the sky. Two-sided
        // materials previously hid reversed winding until sunset.
        let shoulders=0
        for(let j=0;j<g.drawRange.count;j+=3){
          const a=g.index.array[j],b=g.index.array[j+1],c=g.index.array[j+2]
          if(Math.abs(p.getX(a)-x)>.56||Math.abs(p.getZ(a)-z)>.56)continue
          if(![a,b,c].every(i=>{
            const u=p.getX(i)-x,v=p.getZ(i)-z,h=p.getY(i)-y
            return h>1.284&&h<1.541&&Math.abs(side?v:u)>.2&&Math.max(Math.abs(u),Math.abs(v))<.56
          }))continue
          const up=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
            (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
          assert.ok(up>0,'inverted AK-630 cheek on '+model)
          shoulders++
        }
        assert.ok(shoulders>=16,'missing AK-630 shoulder')
        assert.ok(seat>=15&&roof>=4&&sleeve>=10,[model,x,y,z,full,seat,roof,sleeve].join(' '))
        if(full)assert.ok(rims>=44,'central ring and six collars')
        if(range&&model!=='grisha'&&!full)assert.equal(rims,0,'fine collars culled')
      }
    }
  })
}
test('AK-630 angle requires a matching subject',()=>{
  assert.equal(akMount(),undefined)
  assert.equal(akMount({model:'nimitz'}),undefined)
})
