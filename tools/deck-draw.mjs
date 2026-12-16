// REFERENCE=/path/to/old/deck-shading.js node tools/deck-draw.mjs
// Synchronized software draw cost, including readback. Excludes startup and animation.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

assert.ok(process.env.REFERENCE,'Set REFERENCE to the earlier deck-shading.js')
const reference=await readFile(process.env.REFERENCE,'utf8')
const {outputFiles:[bundle]}=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import * as T from 'three'
    import {navalRegister} from './naval-register.js'
    import {navalModel,deckFocus,deckDistance,skySheen} from './models/naval.js'
    import {weatherHull} from './weathering.js'
    import {deckShading as current} from './models/deck-shading.js'
    import {deckShading as original} from 'reference'
    window.api={T,navalModel,deckFocus,deckDistance,skySheen,weatherHull,current,original,
      unit:navalRegister.find(v=>v.model==='tarawa')}
  `},
  bundle:true,write:false,format:'iife',
  plugins:[{name:'deck-comparison',setup(build){
    // Defer only the final skySheen hook so all three paths share the same fleet and Three.
    build.onResolve({filter:/^\.\/deck-shading\.js$/},()=>({path:'off',namespace:'fixture'}))
    build.onResolve({filter:/^reference$/},()=>({path:'original',namespace:'fixture'}))
    build.onLoad({filter:/.*/,namespace:'fixture'},({path})=>({
      resolveDir:resolve('models'),contents:path==='off'?'export function deckShading(){}':reference
    }))
  }}]
})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.text})
  const report=await page.evaluate(()=>{
    const {T,unit,navalModel,weatherHull,skySheen,deckFocus,deckDistance,current,original}=window.api
    const width=480,height=300,warmup=6,samples=36
    const renderer=new T.WebGLRenderer({antialias:false})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
    const device=gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
    const camera=new T.PerspectiveCamera(46,width/height,.25,6000)
    const target=new T.Vector3(...deckFocus(unit))
    camera.position.setFromSphericalCoords(deckDistance(unit),.85,-.9).add(target)
    camera.lookAt(target)
    const scene=new T.Scene(),root=navalModel(unit)
    const sun=new T.DirectionalLight(0xffedcf,2)
    sun.position.set(-4,6,1)
    scene.add(root,sun,new T.HemisphereLight(0xe4f4ff,0x666666,1.6))
    // Build the real weathered materials, then swap only the static hull material.
    // The geometry, animated equipment and draw order stay identical.
    const variants=[null,original,current].map((shade,i)=>{
      const model=weatherHull(i===0?root:navalModel(unit))
      skySheen(model)
      const hull=model.children[0]
      if(shade)model.userData.shade=shade(hull)
      // Two revisions may use the very same program key.
      const key=hull.material.customProgramCacheKey()
      hull.material.customProgramCacheKey=()=>key+'|fixture'+i
      model.userData.detail(true)
      model.userData.animate(0)
      return hull.material
    })
    const pixel=new Uint8Array(4)
    function draw(i){
      root.children[0].material=variants[i]
      const start=performance.now()
      renderer.render(scene,camera)
      gl.finish()
      gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      return performance.now()-start
    }
    const frames=variants.map((_,i)=>{
      draw(i)
      const data=new Uint8Array(width*height*4)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data)
      const {calls,triangles}=renderer.info.render
      return {data,calls,triangles}
    })
    function changed(a,b){
      let count=0
      const left=new Uint32Array(frames[a].data.buffer),right=new Uint32Array(frames[b].data.buffer)
      for(let i=0;i<left.length;i++)if(left[i]!==right[i])count++
      return count
    }
    const checks=frames.map(({calls,triangles},i)=>({calls,triangles,changedPixels:changed(i,0)}))
    // Balance all six permutations. Each paired difference uses the same round.
    const orders=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]]
    const rounds=[]
    for(let i=0;i<warmup+samples;i++){
      const times=[]
      for(const j of orders[i%orders.length])times[j]=draw(j)
      if(i>=warmup)rounds.push(times)
    }
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw failed')
    function stats(a,b){
      const sorted=rounds.map(t=>t[a]-(b===undefined?0:t[b])).sort((x,y)=>x-y)
      return {medianMs:+((sorted[samples/2-1]+sorted[samples/2])/2).toFixed(3),
        p95Ms:+sorted[Math.ceil(.95*samples)-1].toFixed(3)}
    }
    return {device,width,height,warmup,samples,model:unit.model,target:target.toArray(),
      camera:camera.position.toArray(),off:{...checks[0],...stats(0)},
      original:{...checks[1],...stats(1)},current:{...checks[2],...stats(2)},
      changedFromOriginal:changed(2,1),
      paired:{originalMinusOff:stats(1,0),currentMinusOff:stats(2,0),currentMinusOriginal:stats(2,1)}}
  })
  assert.deepEqual(errors,[])
  assert.match(report.device,/SwiftShader/i)
  for(const variant of [report.original,report.current]){
    assert.equal(variant.calls,report.off.calls)
    assert.equal(variant.triangles,report.off.triangles)
    assert.ok(variant.changedPixels>0,'No visible deck shading')
  }
  console.log(JSON.stringify({chromium:browser.version(),...report},null,2))
}finally{
  await browser.close()
}
