// node tools/kelp-grounding.mjs [--before]
// Capture p before rasterization so burial cannot hide sideways motion.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const before=process.argv.includes('--before')
const base=process.env.BASE||'9d766bc2a7fb4f8030feaf503d1cb8847e93bf8d'
const contents=`
import * as T from 'three'
import {kelpBed} from './models/kelp-bed.js'
import data from './models/kelp.json' with {type:'json'}
const floor=new T.Object3D(),camera=new T.PerspectiveCamera(46,16/9,.25,500)
floor.material={uniforms:{anchor:{value:new T.Vector2()},hasKelp:{value:false},rootShade:{value:null}}}
camera.position.set(0,-9,0)
kelpBed({},'')(floor,{id:'gebco26-2-0',elevation:()=>-12},camera,0,false)
window.sample={mesh:floor.children[0],start:data.forms.bladeStart,T}`
const {outputFiles:[bundle]}=await build({
  stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,
  plugins:before?[{name:'baseline',setup(b){
    b.onLoad({filter:/kelp-bed\.js$/},()=>({
      contents:execFileSync('git',['show',base+':models/kelp-bed.js'],{encoding:'utf8'})
    }))
  }}]:[]
})

function probe(frames){
  const {mesh,start,T}=window.sample
  const gl=document.createElement('canvas').getContext('webgl2')
  const program=gl.createProgram()
  function attach(type,source){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  attach(gl.VERTEX_SHADER,`
    #define attribute in
    #define varying out
    uniform mat4 modelMatrix,projectionMatrix,viewMatrix;
    uniform vec3 cameraPosition;
    in vec3 position,normal,color;
    in mat4 instanceMatrix;
  `+mesh.material.vertexShader)
  attach(gl.FRAGMENT_SHADER,'out vec4 c;void main(){c=vec4(1.);}')
  gl.transformFeedbackVaryings(program,['p'],gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const a=mesh.geometry.attributes,count=a.position.count
  for(const [name,attr] of Object.entries(a)){
    const loc=gl.getAttribLocation(program,name)
    if(loc<0||attr.isInstancedBufferAttribute)continue
    const n=attr.itemSize,values=Float32Array.from(attr.array,(_,i)=>attr.getComponent(Math.floor(i/n),i%n))
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)
  }
  const instance=gl.getAttribLocation(program,'instanceMatrix'),identity=new T.Matrix4().elements
  for(let i=0;i<3;i++)gl.vertexAttrib4fv(instance+i,identity.slice(4*i,4*i+4))
  for(const name of ['modelMatrix','projectionMatrix','viewMatrix']){
    gl.uniformMatrix4fv(gl.getUniformLocation(program,name),false,identity)
  }
  gl.uniform3f(gl.getUniformLocation(program,'cameraPosition'),0,-5,6)
  const positions=new Float32Array(frames*count*3),target=gl.TRANSFORM_FEEDBACK_BUFFER
  gl.bindBufferBase(target,0,gl.createBuffer())
  gl.bufferData(target,positions.byteLength,gl.STREAM_READ)
  gl.enable(gl.RASTERIZER_DISCARD)
  const rows=[]
  for(const [form,habit] of Object.entries({fan:.09,spire:.452,original:.781})){
    gl.vertexAttrib1f(gl.getAttribLocation(program,'habit'),habit)
    for(const gap of [0,1.5,3]){
      gl.vertexAttrib4f(instance+3,gap,-5,0,1)
      gl.beginTransformFeedback(gl.POINTS)
      for(let f=0;f<frames;f++){
        gl.uniform1f(gl.getUniformLocation(program,'swellTime'),5*f/frames)
        gl.drawArrays(gl.POINTS,0,count)
      }
      gl.endTransformFeedback()
      gl.getBufferSubData(target,0,positions)
      if(gl.getError()||gl.isContextLost())throw Error('Invalid transform feedback')
      // Mean over a full cycle isolates current lean. Measure sway about that
      // mean separately. The rest shape includes each plant's static spread.
      let lean=0,sway=0,root=0,tip=-Infinity
      for(let i=0;i<count;i++){
        const alt=i>=start&&form!=='original'
        const p=new T.Vector3().fromBufferAttribute(alt?a[form+'Position']:a.position,i)
        if(alt)p.multiplyScalar(2)
        const h=Math.max(0,p.y-.38)
        const spread=1+(.08-.13*(11*habit%1))*T.MathUtils.smoothstep(h,0,.58)
        let x=0,z=0
        for(let k=i*3;k<positions.length;k+=count*3){
          x+=positions[k]/frames
          z+=positions[k+2]/frames
          tip=Math.max(tip,positions[k+1]+5)
        }
        const offset=Math.hypot(x-gap-p.x*spread,z-p.z*spread)
        if(h>0)lean=Math.max(lean,offset)
        for(let k=i*3;k<positions.length;k+=count*3){
          const motion=Math.hypot(positions[k]-x,positions[k+2]-z)
          if(h>0)sway=Math.max(sway,motion)
          else root=Math.max(root,offset+motion)
        }
      }
      rows.push({form,gap,lean,sway,root,tip})
    }
  }
  return rows
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({offline:true})
  await page.addScriptTag({content:bundle.text})
  const frames=16,rows=await page.evaluate(probe,frames)
  console.log(JSON.stringify({shader:before?base:'working',units:'metres',frames,periodSeconds:5,rows},null,2))
  for(const r of rows){
    assert.ok(r.root<1e-5)
    if(r.gap===3)assert.ok(r.lean>.05&&r.sway>.05&&r.tip>.8)
    if(r.gap===0)assert.ok(r.tip<.1)
    const upright=rows.find(x=>x.form===r.form&&x.gap===3)
    // At the midpoint the free blade length halves. Sway scales linearly,
    // current lean quadratically. The old shader ignores both reductions.
    const free=before?1:r.gap/3
    assert.ok(Math.abs(r.lean-upright.lean*free*free)<1e-5)
    assert.ok(Math.abs(r.sway-upright.sway*free)<1e-5)
  }
}finally{await browser.close()}
