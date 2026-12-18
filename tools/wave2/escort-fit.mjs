// node tools/wave2/escort-fit.mjs
// Read back the actual shader width along the upper edge of the boot stripe.
// Compare the two curves only where the original sheet reached (.28 LOA).
// Fan spread, heel and the instantaneous wave surface are separate effects.
import {chromium} from 'playwright-core'
import {navalModel} from '../../models/naval.js'
import {bowFoam} from '../../bow-foam.js'
import {Scene} from 'three'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({offline:true})
 for(const model of ['adams','rommel']){
 const ship=navalModel({model}),scene=new Scene()
 const foam=bowFoam(scene,{})
 foam.show(ship,133.2,14.3,10)
 const {vertexShader}=scene.children[0].material
 const fn=vertexShader.match(/float adamsBreadth\([^}]+}/)[0]
 const pos=ship.children[0].geometry.attributes.position
 const sections=new Map()
 for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-.57)<.0001&&pos.getX(i)>0&&pos.getZ(i)<0){
    sections.set(.5+pos.getZ(i)/133.2,pos.getX(i))
 }
 const row=[...sections].sort((a,b)=>a[0]-b[0])
 assert.equal(row.length,9)
 const xs=[],ys=[]
 for(let i=1;i<row.length;i++){
   const [x,y]=row[i-1],[u,v]=row[i]
   for(let j=0;j<=128;j++){
    xs.push(x+(u-x)*j/128)
    ys.push(y+(v-y)*j/128)
   }
 }
 const fitted=await p.evaluate(({fn,xs})=>{
   const gl=document.createElement('canvas').getContext('webgl2')
   const prog=gl.createProgram()
   for(const [type,src] of [[gl.VERTEX_SHADER,'in float along;out float w;'+fn+'\nvoid main(){w=7.15*adamsBreadth(along);gl_Position=vec4(1.);}'],[gl.FRAGMENT_SHADER,'out vec4 color;void main(){color=vec4(1.);}']]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(prog,shader)
   }
   gl.transformFeedbackVaryings(prog,['w'],gl.INTERLEAVED_ATTRIBS)
   gl.linkProgram(prog)
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
   gl.useProgram(prog)
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(xs),gl.STATIC_DRAW)
   const a=gl.getAttribLocation(prog,'along')
   gl.enableVertexAttribArray(a)
   gl.vertexAttribPointer(a,1,gl.FLOAT,false,0,0)
   gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,gl.createBuffer())
   const buffer=new Float32Array(xs.length)
   gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,buffer.byteLength,gl.STREAM_READ)
   gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS)
   gl.drawArrays(gl.POINTS,0,xs.length);gl.endTransformFeedback()
   gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffer)
   if(gl.getError())throw Error('readback')
   return [...buffer]
 },{fn,xs})
 const error=fitted.map((v,i)=>Math.abs(v-ys[i]))
 const old=xs.map((a,i)=>{
   const t=(133.2-42)/106,c=1-t*t*(3-2*t)
   return Math.abs(7.15*(1-Math.exp(-(10.7-1.6*c)*Math.max(0,a-.021-.013*c)))-ys[i])
 })
 const summarize=data=>({max:Math.max(...data),mean:data.reduce((a,b)=>a+b,0)/data.length})
 const n=xs.findIndex(x=>x>.28)
 assert.ok(n>0)
 console.log(JSON.stringify({model,sections:row.length,samples:xs.length,common:n,
   prior:summarize(old.slice(0,n)),current:summarize(error.slice(0,n)),full:summarize(error)}))
 assert.ok(Math.max(...error)<.06)
 }
}finally{await browser.close()}
