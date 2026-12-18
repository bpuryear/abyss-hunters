// node tools/wave2/mount-paint.mjs
// Read linear albedo and roughness directly from the live ship shader.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import hulls from '../../models/naval.json' with {type:'json'}

const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {navalModel,skySheen} from './models/naval.js'
import {weatherHull} from './weathering.js'
import {lst} from './models/naval.json'
window.run=()=>{
  const size=64,target=new T.WebGLRenderTarget(size,size)
  const renderer=new T.WebGLRenderer(),scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=4
  renderer.setRenderTarget(target)
  const root=weatherHull(navalModel({model:'lst'}))
  skySheen(root)
  const mesh=root.children[0],mat=mesh.material,previous=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',
      'gl_FragColor=vec4(diffuseColor.rgb,roughnessFactor);')
  }
  scene.add(mesh)
  mesh.frustumCulled=false
  const start=lst.batteries[0].range[0]
  function sample(first,color){
    const g=mesh.geometry=new T.BufferGeometry()
    // Put the IDs on either side of the boundary last for flat interpolation.
    const indices=first===start?[1,2,0,2,3,0]:[0,1,3,1,2,3]
    g.setIndex(indices.map(i=>first+i))
    function attribute(name,data){
      const a=new Float32Array((first+4)*3)
      a.set(data,first*3)
      g.setAttribute(name,new T.BufferAttribute(a,3))
    }
    attribute('normal',Array(4).fill([0,0,1]).flat())
    attribute('color',Array(4).fill(color).flat())
    function read(x){
      // Shift in model space only. Keep identical coverage and view angles.
      attribute('position',[x-1,4,0,x+1,4,0,x+1,6,0,x-1,6,0])
      mesh.position.set(-x,-5,0)
      renderer.render(scene,camera)
      const pixels=new Uint8Array(size*size*4)
      renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
      return pixels
    }
    const a=read(0),b=read(3.25)
    g.dispose()
    const delta=[0,0,0,0],min=[255,255,255,255],max=[0,0,0,0]
    for(let i=0;i<a.length;i++){
      const c=i%4
      delta[c]=Math.max(delta[c],Math.abs(a[i]-b[i]))
      min[c]=Math.min(min[c],a[i])
      max[c]=Math.max(max[c],a[i])
    }
    return {min,max,delta}
  }
  const steel=[.08,.09,.1]
  return {hull:sample(start-4,steel),steel:sample(start,steel),brass:sample(start,[.42,.24,.08])}
}
`},bundle:true,write:false,minify:true,plugins:[{
 name:'lst',setup(p){p.onLoad({filter:/naval\.json$/},()=>({loader:'json',contents:JSON.stringify({lst:hulls.lst})}))}
}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:process.env.NATIVE==='1'?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({offline:true})
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
  await page.addScriptTag({content:outputFiles[0].text})
  const {hull,steel,brass}=await page.evaluate(()=>window.run())
  console.log(JSON.stringify({hull,steel,brass}))
  for(const panel of [steel,brass]){
    assert.deepEqual(panel.delta,[0,0,0,0])
    assert.ok(panel.min.every(v=>v>0))
    assert.ok(panel.max[3]<hull.min[3])
  }
  assert.ok(brass.min[0]>steel.max[0])
  assert.ok(hull.delta.every(v=>v>0))
}finally{await browser.close()}
