// Isolated particle pass. SNOW can point to a prior revision of marine-snow.js.
// OUT=docs/evidence/core188/before SNOW=/tmp/snow188-baseline.js node tools/snow188.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const source=await readFile(process.env.SNOW||'marine-snow.js','utf8')
const out=process.env.OUT||'docs/evidence/core188/after'
const bundle=await build({stdin:{contents:source+'\nwindow.snowTest={T,marineSnow}',resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(()=>{
    const {T,marineSnow}=window.snowTest
    const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,16/9,.25,6000)
    const gl=renderer.getContext()
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const uniforms={seaFrame:{value:new T.Vector4()},t:{value:0},water:{value:38},sink:{value:.23+.77*Math.exp(-38*.006)},viewportH:{value:0}}
    const cloud=marineSnow(uniforms)
    scene.add(cloud)
    renderer.setClearColor(0x103547)
    camera.position.set(0,0,88.5)
    camera.lookAt(0,0,0)
    const passes=[270,1080].map(height=>{
      const width=height*16/9
      renderer.setSize(width,height,false)
      uniforms.viewportH.value=height
      const pixels=new Uint8Array(width*height*4)
      function draw(){
        renderer.render(scene,camera)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      }
      cloud.visible=false
      draw()
      const background=Array.from(pixels.subarray(0,3))
      cloud.visible=true
      function frame(time,z){
        uniforms.t.value=time
        uniforms.seaFrame.value.set(0,z,1,0)
        draw()
        let brightness=0,area=0
        for(let i=0;i<pixels.length;i+=4){
          const light=.2126*(pixels[i]-background[0])+.7152*(pixels[i+1]-background[1])+.0722*(pixels[i+2]-background[2])
          if(light>=1)area++
          brightness+=light
        }
        // Express both measures as equivalent pixels on a 1080p display.
        const factor=(1080/height)**2
        return {time,z,brightness:brightness*factor/255,area:area*factor}
      }
      const frames=[frame(0,0)]
      const frozen=pixels.slice()
      const changed=()=>{
        let n=0
        for(let i=0;i<pixels.length;i+=4)
          if(pixels[i]!==frozen[i]||pixels[i+1]!==frozen[i+1]||pixels[i+2]!==frozen[i+2])n++
        return n
      }
      draw()
      const frozenChanges=changed()
      frame(1,0)
      const driftChanges=changed()
      frame(0,-8)
      const motionChanges=changed()
      for(let i=1;i<8;i++)frames.push(frame(i,-8*i))
      const mean=k=>frames.reduce((sum,f)=>sum+f[k],0)/frames.length
      return {width,height,background,frames,brightness:mean('brightness'),area:mean('area'),frozenChanges,driftChanges,motionChanges,calls:renderer.info.render.calls,points:renderer.info.render.points}
    })
    renderer.dispose()
    return {gpu,three:T.REVISION,passes,brightnessRatio:passes[0].brightness/passes[1].brightness,areaRatio:passes[0].area/passes[1].area}
  })
  const report={sha256:createHash('sha256').update(source).digest('hex'),chromium:browser.version(),errors,...result}
  await mkdir(out,{recursive:true})
  await writeFile(out+'/snow.json',JSON.stringify(report,null,2)+'\n')
  console.log({...report,passes:result.passes.map(({frames,...rest})=>rest)})
  assert.deepEqual(errors,[])
  // Prior revisions are measured for comparison and need not pass this limit.
  if(!process.env.SNOW)assert.ok(Math.abs(result.brightnessRatio-1)<.15,'Integrated brightness changed by more than 15%')

  for(const pass of result.passes){
    assert.equal(pass.frozenChanges,0)
    assert.ok(pass.driftChanges>0&&pass.motionChanges>0)
    assert.ok(pass.frames.every(f=>f.brightness>0&&f.area>0))
    assert.equal(pass.calls,1)
    assert.equal(pass.points,3500)
  }
}finally{await browser.close()}
