import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,DoubleSide,Mesh,MeshBasicMaterial,Object3D,PerspectiveCamera,Raycaster,Vector2,Vector3} from 'three'
import {kelpBed} from './models/kelp-bed.js'
import data from './models/kelp.json' with {type:'json'}

const floor=new Object3D()
floor.material={uniforms:{anchor:{value:new Vector2()},hasKelp:{value:false},rootShade:{value:null}}}
const camera=new PerspectiveCamera(46,16/9,.25,500)
camera.position.set(0,-9,0)
kelpBed({},'')(floor,{id:'gebco26-2-0',elevation:()=>-12},camera,0,false)
const [near,far]=floor.children
const {position,collapse}=near.geometry.attributes
const targets=near.material.uniforms.targets.value.image.data
const stone=data.ranges[0]
const rest=Array.from({length:data.forms.bladeStart},(_,i)=>new Vector3().fromBufferAttribute(position,i))
// Row zero of the shader texture holds the stone and stalk destinations.
const end=rest.map((p,i)=>collapse.getX(i)?new Vector3().fromArray(targets,4*(collapse.getX(i)-1)):p)
const nearIds=near.geometry.index.array,farIds=far.geometry.index.array
const coreFaces=192,chipFaces=48,farFaces=48

test('all nine stipe bases stay inside the stone through the detail switch',()=>{
  const ray=new Raycaster(),down=new Vector3(0,-1,0)
  const shell=new Mesh(new BufferGeometry(),new MeshBasicMaterial({side:DoubleSide}))
  // Check both index buffers at full collapse, before and after the swap.
  for(const [ids,faces,weights] of [[nearIds,coreFaces,[0,.25,.5,.75,1]],[farIds,farFaces,[1]]]){
    shell.geometry.setIndex(Array.from(ids.subarray(0,3*faces)))
    for(const w of weights){
      const pose=rest.map((p,i)=>p.clone().lerp(end[i],w))
      shell.geometry.setFromPoints(pose)
      shell.geometry.computeBoundingSphere()
      for(let stem=0;stem<9;stem++){
        // Six bottom corners per 60-face tube, two per distant strip.
        const tube=ids===nearIds
        const start=tube?3*(stone.triangles+60*stem):3*farFaces+6*stem
        for(let side=0;side<(tube?6:2);side++){
          const p=pose[ids[start+(tube?6:1)*side]]
          ray.set(new Vector3(p.x,1,p.z),down)
          const hits=ray.intersectObject(shell,false)
          assert.ok(hits[0]?.point.y>p.y&&hits.at(-1).point.y<p.y,
            'stipe '+stem+' corner '+side+' at '+w+(tube?' near':' far'))
        }
      }
    }
  }
})

test('nine gravel chips cross a flat bed at rest and collapse below it',()=>{
  const shallow=.068+.077,deep=shallow+.014
  assert.equal(stone.triangles,coreFaces+9*chipFaces)
  for(let chip=0;chip<9;chip++){
    const first=3*(coreFaces+chip*chipFaces)
    const ids=nearIds.subarray(first,first+3*chipFaces)
    assert.ok(ids.every(i=>i>=stone.chipStart&&i<stone.vertices))
    assert.ok(ids.some(i=>rest[i].y<shallow),'floating chip '+chip)
    assert.ok(ids.some(i=>rest[i].y>deep),'buried chip '+chip)
    assert.ok(ids.every(i=>end[i].y<shallow),'visible at switch '+chip)
  }
})

test('site wear varies visible gravel and conceals it before lateral motion',()=>{
  const shader=near.material.vertexShader.replace(/\s+/g,'')
  const sink='blade.y-=.012+.14*wear*wear+.12*sand*sand+.14*smoothstep(12.,20.,dist)'
  assert.ok(shader.includes(sink)&&shader.indexOf(sink)<shader.indexOf('blade=mix('))
  assert.ok(shader.includes('wear=fract(37.4*habit+collapse*(.39+7.*habit))'))
  assert.ok(shader.includes('sand=fract(53.*habit)'))
  const chips=new Map()
  for(let i=stone.chipStart;i<stone.vertices;i++){
    const slot=collapse.getX(i)
    assert.ok(slot>0)
    chips.set(slot,Math.max(chips.get(slot)??0,rest[i].y))
    assert.ok(rest[i].y-.012-.14<.068+.077)
  }
  assert.equal(chips.size,9)
  const fract=x=>x-Math.floor(x),patterns=new Set()
  for(let sample=0;sample<4096;sample++){
    const habit=sample/4096
    const level=.068+.077+.014*fract(habit*32)+.012+.12*fract(53*habit)**2
    let mask=0
    for(const [slot,height] of chips){
      const wear=fract(37.4*habit+slot*(.39+7*habit))
      mask=2*mask+Number(height>level+.14*wear*wear)
    }
    patterns.add(mask)
  }
  assert.ok(patterns.has(0)&&patterns.size>100,patterns.size+' distinct exposures')
})
