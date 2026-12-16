// node tools/keel-cost.mjs > /tmp/keel-cost.json
// Steady frames only. Isolate the finish with both current boats in one draw list.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const base='6e6fa74'
const before=execFileSync('git',['show',base+':grounding-hull.js'],{encoding:'utf8'})
const after=await readFile('grounding-hull.js','utf8')
// Same light and noise hooks as tools/hull213.mjs.
const ocean=await readFile('ocean.js','utf8')
function section(a,b){
  const start=ocean.indexOf(a),end=ocean.indexOf(b,start)
  assert.ok(start>=0&&end>start,a)
  return ocean.slice(start,end)
}
const light="import * as T from 'three'\n"+section('const uniforms=Object.fromEntries','function environment(')+
  'export '+section('function filteredLight(', 'let boat=baseBoat')+'\nuniforms.t.value=3'
const modules=new Map([['/light.js',light],['/before.js',before],['/after.js',after]])
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',async r=>{
    const {origin,pathname}=new URL(r.request().url())
    if(origin!=='http://localhost')return r.abort()
    if(pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>'})
    if(!/^\/(node_modules\/three\/build\/|models\/)?[a-z0-9.-]+\.js$/.test(pathname))return r.abort()
    return r.fulfill({contentType:'text/javascript',body:modules.get(pathname)??await readFile('.'+pathname,'utf8')})
  })
  await page.goto('http://localhost')
  const result=await page.evaluate(async()=>{
    const T=await import('three')
    const {historical}=await import('/historical.js')
    const {vesselFor,regions}=await import('/regions.js')
    const {filteredLight}=await import('/light.js')
    const {weatherHull}=await import('/weathering.js')
    const canvas=new OffscreenCanvas(448,224)
    const renderer=new T.WebGLRenderer({canvas})
    const gl=renderer.getContext(),pixel=new Uint8Array(4)
    const driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    const camera=new T.OrthographicCamera(-56,56,28,-28,1,200)
    camera.position.set(-80,-36,0)
    camera.lookAt(0,0,0)
    const up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion)
    const cases=[]
    for(const revision of ['before','after']){
      const {installGrounding}=await import('/'+revision+'.js')
      for(const heavy of [false,true]){
        const scene=new T.Scene(),sun=new T.DirectionalLight(0x8ce8ff,3)
        sun.position.set(-6,12,5)
        scene.add(sun,new T.HemisphereLight(0xbcfaff,0x123248,2))
        scene.fog=new T.FogExp2(0x0b5869,.0024)
        const marks=heavy?[0,1,2].map(bay=>({bay,time:1,severity:.99})):[]
        const updates=[],buffers=new Set()
        for(const region of [2,0]){
          const unit=vesselFor({region},'Sable')
          const model=historical(unit,regions[region].year,true,true)
          model.position.copy(up).multiplyScalar(region?11:-16)
          if(model.userData.sailBase)for(const {material} of model.children)
            material.defines={...material.defines,ABYSS_SABLE_FINISH:1}
          filteredLight(model,{value:38})
          weatherHull(model)
          updates.push(installGrounding(model,unit))
          // Revisions can share an identical cache key despite different GLSL.
          const material=model.children[0].material,key=material.customProgramCacheKey()
          material.customProgramCacheKey=()=>revision+key
          model.traverse(({geometry})=>{
            if(!geometry)return
            for(const attr of [...Object.values(geometry.attributes),geometry.index])
              if(attr)buffers.add(attr.array)
          })
          scene.add(model)
        }
        function frame(){
          const t=performance.now()
          for(const update of updates)update(marks,3)
          renderer.render(scene,camera)
          // Synchronous readback includes command completion and fence overhead.
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          return performance.now()-t
        }
        const bytes=[...buffers].reduce((sum,a)=>sum+a.byteLength,0)
        cases.push({revision,heavy,bytes,frame,ms:[]})
      }
    }
    // Balanced Latin square. Each case occupies each slot and follows each other case.
    const orders=[[0,1,3,2],[1,2,0,3],[2,3,1,0],[3,0,2,1]]
    const memory=()=>({...renderer.info.memory,programs:renderer.info.programs.length})
    let warm
    for(let pass=0;pass<=6;pass++){
      for(const order of orders)for(const index of order){
        const c=cases[index],elapsed=c.frame()
        const {calls,triangles}=renderer.info.render
        if(pass)c.ms.push(elapsed)
        else Object.assign(c,{calls,triangles})
        if(c.calls!==calls||c.triangles!==triangles)throw Error('Draw list changed')
      }
      if(!pass)warm=memory()
      if(gl.getError()||gl.isContextLost())throw Error('WebGL failure')
    }
    // Check visible work outside the timed loop, separately for each half.
    const pixels=cases.map(c=>{
      c.frame()
      const rgba=new Uint8Array(canvas.width*canvas.height*4)
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      return new Uint32Array(rgba.buffer)
    })
    for(const index of [0,2])for(const half of [0,1]){
      const n=pixels[index].length/2
      const visible=pixels[index].subarray(half*n,(half+1)*n)
      if(!visible.some((p,i)=>p!==pixels[index+1][half*n+i]))throw Error('No visible wear')
    }
    const rows=cases.map(({frame,ms,...data})=>{
      const sorted=ms.slice().sort((a,b)=>a-b)
      return {...data,medianMs:(sorted[11]+sorted[12])/2,p95Ms:sorted[22],ms}
    })
    return {driver,warm,end:memory(),rows}
  })
  assert.deepEqual(errors,[])
  assert.deepEqual(result.end,result.warm)
  for(const row of result.rows){
    assert.equal(row.calls,2)
    assert.equal(row.bytes,result.rows[0].bytes)
    assert.equal(row.triangles,result.rows[0].triangles)
  }
  console.log(JSON.stringify({base,sha256:createHash('sha256').update(after).digest('hex'),
    chromium:browser.version(),scope:'448x224 offscreen WebGL2 software render + readback, 1987 and 1943 together. Clean or three settled .99 hits per hull. Four warmup and 24 timed frames per case. Not device or patrol timing.',...result},null,2))
}finally{
  await browser.close()
}
