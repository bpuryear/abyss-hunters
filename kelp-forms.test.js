import test from 'node:test'
import assert from 'node:assert/strict'
import {MathUtils,Object3D,PerspectiveCamera,Triangle,Vector2,Vector3} from 'three'
import {kelpBed} from './models/kelp-bed.js'
import data from './models/kelp.json' with {type:'json'}

// Exercise the live decoder and both sets of indices without a GPU.
const floor=new Object3D()
floor.material={uniforms:{anchor:{value:new Vector2()},hasKelp:{value:false},rootShade:{value:null}}}
const camera=new PerspectiveCamera(46,16/9,.25,500)
camera.position.set(0,-9,0)
kelpBed({},'')(floor,{id:'gebco26-2-0',elevation:()=>-12},camera,0,false)
const [near,far]=floor.children
const {bladeStart}=data.forms

test('both kelp detail levels select from the same baked blade buffers',()=>{
  for(const key of ['position','normal','color','fanPosition','fanNormal','spirePosition','spireNormal']){
    const attr=near.geometry.attributes[key]
    assert.equal(attr.count,data.vertices,key)
    assert.equal(far.geometry.attributes[key],attr,key)
  }
  for(const mesh of [near,far]){
    const index=mesh.geometry.index
    assert.ok(index.count>0&&index.count%3===0)
    assert.ok(index.array.every(i=>i<data.vertices))
    assert.ok(index.array.some(i=>i>=bladeStart))
  }
})

const fract=x=>x-Math.floor(x)
const habits={original:[.728,.781,.91],fan:[.01,.09,.274],spire:[.364,.452,.582]}
for(const [form,seeds] of Object.entries(habits)){
  test(form+' visible crown stays inside the culling sphere and has sound triangles at both detail levels',()=>{
    const attrs=near.geometry.attributes
    const shader=near.material.vertexShader.replace(/\s+/g,'')
    // Current is added after instance scaling. Without this factor the
    // smallest deep-water stands can lose their tips at the frustum edge.
    assert.match(shader,/p\.xz\+=[^;]*length\(instanceMatrix\[0\]\.xyz\)/)
    const [sx,sy,sz]=shader.match(/blade\+=h\*vec3\(([-.\d]+)\*sin\(phase\),([-.\d]+)\*sin\(phase\),([-.\d]+)\*cos\(phase\)\)/).slice(1).map(Number)
    const lean=shader.match(/p\.xz\+=[^;]*vec2\(([-.\d]+),([-.\d]+)\)/).slice(1).map(Number)
    // Keep the CPU envelope in step with per-instance shader amplitudes.
    assert.ok(shader.includes('flex=.85+.15*fract(17.*habit)'))
    assert.ok(shader.includes('spread=1.+(.08-.13*fract(11.*habit))*smoothstep(.0,.58,h)'))
    assert.ok(shader.includes('.34*(fract(41.*habit)-.5)'))
    assert.ok(shader.includes('.077+.014*fract(habit*32.)'))
    const vertices=[]
    for(let i=0;i<data.vertices;i++){
      const useForm=form!=='original'&&i>=bladeStart
      const p=new Vector3().fromBufferAttribute(attrs[useForm?form+'Position':'position'],i)
      if(useForm)p.multiplyScalar(2)
      const normal=new Vector3().fromBufferAttribute(attrs[useForm?form+'Normal':'normal'],i)
      assert.ok(Math.abs(normal.length()-1)<.00005,'normal '+i)
      vertices.push(p)
      // Use full flex and the maximum spread at every height. That leaves
      // a convex bound over the rest positions, so linear interpolation
      // between vertices during a detail change also fits. Compression and
      // burial lower the visible crown. Exclude points hidden by sediment.
      const h=Math.max(0,p.y-.38)
      const radial=1.08*Math.hypot(p.x,p.z)+Math.max(Math.abs(sx),Math.abs(sz))*h+Math.hypot(...lean)*h*h
      const top=Math.max(.068+.077+.014,p.y+Math.abs(sy)*h-.068-.077)
      assert.ok(Math.hypot(radial,top)<1.9,'culling radius at vertex '+i)
    }
    const tri=new Triangle()
    const pose=vertices.map(v=>v.clone())
    // Check rest, then three different crowns over five seconds at 24 Hz.
    // The common vertical offset also applies to the stone and stipes.
    for(const habit of seeds)for(let frame=-1;frame<120;frame++){
      const flex=.85+.15*fract(17*habit)
      const burial=.068+.077+.014*fract(habit*32)
      const phaseOffset=3+.34*(fract(41*habit)-.5)
      for(let i=frame<1?0:bladeStart;i<vertices.length;i++){
        const p=vertices[i],h=Math.max(0,p.y-.38)
        if(frame<0){pose[i].copy(p);continue}
        const spread=1+(.08-.13*fract(11*habit))*MathUtils.smoothstep(h,0,.58)
        const x=p.x*spread,z=p.z*spread
        const phase=frame*Math.PI/60-3.4*h+.88*x-.49*z+phaseOffset
        pose[i].set(x+sx*h*Math.sin(phase)+lean[0]*h*h*flex,
          p.y+sy*h*Math.sin(phase)-burial,z+sz*h*Math.cos(phase)+lean[1]*h*h*flex)
        assert.ok(pose[i].lengthSq()<1.9**2)
      }
      for(const mesh of [near,far]){
        const index=mesh.geometry.index.array
        for(let i=0;i<index.length;i+=3){
          if(frame>=0&&index[i]<bladeStart)continue
          tri.setFromPointsAndIndices(pose,index[i],index[i+1],index[i+2])
          if(!(tri.getArea()>1e-10))assert.fail('degenerate triangle '+i/3+' at frame '+frame)
        }
      }
    }
  })
}

test('at the detail handoff every surviving triangle matches the distant draw in winding and multiplicity',()=>{
  const g=near.geometry,retained=[...new Set(far.geometry.index.array)]
  const slots=g.attributes.collapse
  assert.equal(slots,far.geometry.attributes.collapse)
  assert.equal(slots.count,data.vertices)
  assert.ok(retained.every(i=>slots.getX(i)===0))
  const target=Array.from(slots.array,(slot,i)=>slot?retained[slot-1]:i)
  assert.ok(target.every(i=>retained.includes(i)))
  // A duplicate triangle or reversed winding could cause a visible seam.
  function faces(indices){
    const result=[]
    for(let k=0;k<indices.length;k+=3){
      const tri=indices.slice(k,k+3)
      if(new Set(tri).size!==3)continue
      const j=tri.indexOf(Math.min(...tri))
      result.push(tri.concat(tri).slice(j,j+3).join(','))
    }
    return result.sort()
  }
  assert.deepEqual(faces(Array.from(g.index.array,i=>target[i])),faces([...far.geometry.index.array]))
  const {width,height,data:texels}=near.material.uniforms.targets.value.image
  assert.deepEqual([width,height],[retained.length,7])
  const names=['position','normal','fanPosition','fanNormal','spirePosition','spireNormal','color']
  for(const [row,name] of names.entries()){
    const attr=g.attributes[name],scale=name.endsWith('Position')?2:1
    for(const [x,i] of retained.entries()){
      if(row>=2&&row<6&&i<bladeStart)continue
      for(let c=0;c<3;c++)assert.equal(texels[4*(width*row+x)+c],Math.fround(attr.getComponent(i,c)*scale))
    }
  }
  // The transverse shading coordinate has to collapse as well.
  for(let i=bladeStart;i<target.length;i++){
    const edge=(i-bladeStart)%4<2?0:3
    assert.equal((target[i]-bladeStart)%4,edge)
    assert.equal(Math.floor((i-bladeStart)/72),Math.floor((target[i]-bladeStart)/72))
  }
})
