import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D,PerspectiveCamera,Triangle,Vector2,Vector3} from 'three'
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

for(const form of ['original','fan','spire']){
  test(form+' stays inside the culling sphere and has sound triangles at both detail levels',()=>{
    const attrs=near.geometry.attributes
    const shader=near.material.vertexShader.replace(/\s+/g,'')
    // Current is added after instance scaling. Without this factor the
    // smallest deep-water stands can lose their tips at the frustum edge.
    assert.match(shader,/p\.xz\+=[^;]*length\(instanceMatrix\[0\]\.xyz\)/)
    const [sx,sy,sz]=shader.match(/blade\+=h\*vec3\(([-.\d]+)\*sin\(phase\),([-.\d]+)\*sin\(phase\),([-.\d]+)\*cos\(phase\)\)/).slice(1).map(Number)
    const lean=shader.match(/p\.xz\+=[^;]*vec2\(([-.\d]+),([-.\d]+)\)/).slice(1).map(Number)
    const vertices=[]
    for(let i=0;i<data.vertices;i++){
      const useForm=form!=='original'&&i>=bladeStart
      const p=new Vector3().fromBufferAttribute(attrs[useForm?form+'Position':'position'],i)
      if(useForm)p.multiplyScalar(2)
      const normal=new Vector3().fromBufferAttribute(attrs[useForm?form+'Normal':'normal'],i)
      assert.ok(Math.abs(normal.length()-1)<.00005,'normal '+i)
      vertices.push(p)
      // All phases and headings. The horizontal surge describes an ellipse.
      // Compression and distance burial only lower the visible canopy.
      const h=Math.max(0,p.y-.38)
      const radial=Math.hypot(p.x,p.z)+Math.max(Math.abs(sx),Math.abs(sz))*h+Math.hypot(...lean)*h*h
      const top=Math.max(.126,p.y+Math.abs(sy)*h-.068-.058)
      assert.ok(Math.hypot(radial,top)<1.9,'culling radius at vertex '+i)
    }
    const tri=new Triangle()
    const pose=vertices.map(v=>v.clone())
    // Check rest, then a full five-second loop at 24 Hz. The static
    // stone and stipes use the same positions at every frame.
    for(let frame=-1;frame<120;frame++){
      if(frame>=0)for(let i=bladeStart;i<vertices.length;i++){
        const p=vertices[i],h=Math.max(0,p.y-.38)
        const phase=frame*Math.PI/60-3.4*h+.88*p.x-.49*p.z+3
        pose[i].set(p.x+sx*h*Math.sin(phase)+lean[0]*h*h,
          p.y+sy*h*Math.sin(phase),p.z+sz*h*Math.cos(phase)+lean[1]*h*h)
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
