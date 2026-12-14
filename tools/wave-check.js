// Compare the exact vertex displacement function with a CPU calculation.
// Transform feedback tests positions before triangle interpolation.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {swell,seaShader} from '../float.js'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const result=await page.evaluate(({waves,shader})=>{
  const gl=document.createElement('canvas').getContext('webgl2')
  const program=gl.createProgram()
  const add=(type,body)=>{
    const stage=gl.createShader(type)
    gl.shaderSource(stage,'#version 300 es\nprecision highp float;\n'+body)
    gl.compileShader(stage)
    if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(stage))
    gl.attachShader(program,stage)
  }
  add(gl.VERTEX_SHADER,'uniform float t,storm;\n'+shader+
   '\nout vec4 data;void main(){vec2 point=vec2(gl_VertexID%10,gl_VertexID/10)*75.-337.5;data=sea(point);gl_Position=vec4(0.);}')
  add(gl.FRAGMENT_SHADER,'out vec4 frag;void main(){frag=vec4(1.);}')
  gl.transformFeedbackVaryings(program,['data'],gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.RASTERIZER_DISCARD)
  const buffer=gl.createBuffer(),target=gl.TRANSFORM_FEEDBACK_BUFFER,out=new Float32Array(400)
  gl.bindBuffer(target,buffer)
  gl.bufferData(target,out.byteLength,gl.STREAM_READ)
  gl.bindBufferBase(target,0,buffer)
  let maxHeight=0,maxSlope=0,samples=0
  for(const yaw of [0,.73,Math.PI/2,4.2])for(const t of [0,11.8,310])for(const storm of [.1,.95]){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    gl.uniform4f(gl.getUniformLocation(program,'seaFrame'),178,-244,c,s)
    gl.uniform1f(gl.getUniformLocation(program,'t'),t)
    gl.uniform1f(gl.getUniformLocation(program,'storm'),storm)
    gl.beginTransformFeedback(gl.POINTS)
    gl.drawArrays(gl.POINTS,0,100)
    gl.endTransformFeedback()
    gl.getBufferSubData(target,0,out)
    for(let i=0;i<100;i++){
      const u=i%10*75-337.5,v=Math.floor(i/10)*75-337.5
      let y=0,dx=0,dz=0
      for(const [a,b,h,w] of waves){
        const p=a*(178+c*u-s*v)+b*(-244+s*u+c*v)+t*w
        y+=h*Math.sin(p)
        dx+=h*(a*c+b*s)*Math.cos(p)
        dz+=h*(b*c-a*s)*Math.cos(p)
      }
      const m=1+2*storm
      maxHeight=Math.max(maxHeight,Math.abs(m*y-out[4*i]))
      maxSlope=Math.max(maxSlope,Math.abs(m*dx-out[4*i+1]),Math.abs(m*dz-out[4*i+2]))
      samples++
    }
  }
  return {samples,maxHeight,maxSlope,error:gl.getError()}
 },{waves:swell,shader:seaShader})
 console.log(result)
 assert.equal(result.error,0)
 assert(result.maxHeight<.02&&result.maxSlope<.005)
}finally{await browser.close()}
