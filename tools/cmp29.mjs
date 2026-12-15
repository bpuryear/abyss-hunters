// From the project root with dependencies installed: node tools/cmp29.mjs
// BASE=31455f1 OUT=results/scenes CHROME=/usr/bin/chromium
// ECONOMY=1 compares Open ocean at 480x270 inside the same 960x540 CSS viewport.
// Compare matched, own-vessel-only WebGL readbacks, excluding UI and alpha.
// MAE averages all RGB channel differences in 8-bit units. A pixel counts
// once if any of its three absolute channel differences exceeds eight.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,mkdirSync,copyFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire(resolve('package.json'))
const {buildSync}=require('esbuild')
const {chromium}=require('playwright-core')
const base=execFileSync('git',['rev-parse','--verify',process.env.BASE||'31455f1'],{encoding:'utf8'}).trim()
const out=resolve(process.env.OUT||'results/scenes')
const groups=['old','new']
const viewport={width:960,height:540}
const eco=process.env.ECONOMY==='1'
const width=eco?480:viewport.width,height=eco?270:viewport.height
const lighting=process.env.LIGHTING==='1'
// Sweep the moving camera through the region where ripple sampling changes.
const dive=process.env.DIVE==='1'
const scenes=dive?Array.from({length:36},(_,i)=>({
  name:'dive'+String(i).padStart(2,'0'),pose:null,depth:29+i*.25,t:i/12
})):lighting?[
  {name:'opening',pose:null,depth:38,t:0},
  {name:'deep',pose:null,depth:130,t:0},
  {name:'bow',pose:'bow',depth:38,t:10},
  {name:'quarter',pose:'quarter',depth:130,t:10},
  {name:'beam',pose:'beam',depth:15,t:10},
  {name:'waterline',pose:'low',depth:0,t:10},
  {name:'paused',pose:'bow',depth:38,t:10,paused:true}
]:[
  {name:'opening',pose:null,depth:38,t:0},
  {name:'bow',pose:'bow',depth:38,t:10},
  {name:'quarter',pose:'quarter',depth:55,t:10},
  {name:'overhead',pose:'overhead',depth:170,t:10},
  {name:'waterline',pose:'low',depth:0,t:10},
  {name:'shallow',pose:'beam',depth:7,t:10},
  {name:'native',pose:'bow',depth:38,t:10,native:true},
  {name:'paused',pose:'bow',depth:38,t:10,paused:true},
  {name:'capture',pose:'bow',depth:38,t:10,capture:true}
]
const root=mkdtempSync(join(tmpdir(),'abyss-scenes-'))
let browser
try{
  const dirs=groups.map(name=>join(root,name))
  for(const dir of dirs)mkdirSync(dir)
  const archive=execFileSync('git',['archive',base,'*.js','package.json'],{maxBuffer:32*1024*1024})
  execFileSync('tar',['-xf','-','-C',dirs[0]],{input:archive})
  for(const file of readdirSync('.')){
    if(file.endsWith('.js')||file==='package.json')copyFileSync(file,join(dirs[1],file))
  }
  const bundles=dirs.map(dir=>buildSync({absWorkingDir:dir,entryPoints:['./ocean.js'],bundle:true,write:false,
    nodePaths:[resolve('node_modules')],globalName:'oceanAPI',format:'iife'}).outputFiles[0].text)
  const hashes=bundles.map(code=>createHash('sha256').update(code).digest('hex'))
  console.log('Baseline',base,'\nBundle SHA256 old/new',...hashes)
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>body{margin:0}canvas{position:absolute;inset:0;width:100%;height:100%}</style><canvas></canvas><canvas></canvas>')
  for(const content of bundles)await page.addScriptTag({content:'{'+content+'; (window.views??=[]).push(oceanAPI)}'})
  const gpu=await page.evaluate(()=>{
    window.renderers=window.views.map((api,i)=>{
      const canvas=document.querySelectorAll('canvas')[i]
      const draw=api.createOcean(canvas)
      const gl=canvas.getContext('webgl2')
      return {canvas,draw,gl}
    })
    const gl=window.renderers[0].gl
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
  })
  console.log('Chromium',browser.version(),gpu,width+'x'+height)
  console.log('scene  RGB_MAE_0_to_255  pixels_any_channel_gt_8_pct')
  for(const group of groups)mkdirSync(join(out,group),{recursive:true})
  const rows=[]
  for(const scene of scenes){
    const {png,mae,changedPct}=await page.evaluate(({scene,width,height,eco})=>{
      const {pose,depth,t}=scene
      const count=width*height
      const output=document.createElement('canvas')
      output.width=width
      output.height=height
      const ctx=output.getContext('2d')
      const pairs=window.renderers.map(({draw,gl,canvas})=>{
        const state={x:0,y:0,depth,speed:9,heading:36,storm:.35,time:t,contacts:[],single:true,
          battle:{bluewater:eco,own:{drive:0,helm:0,trim:0,water:0},foe:{},departure:-100,lastOwn:-100,lastFoe:-100,c:{region:2},index:0,assigned:true}}
        if(pose)draw.preset(pose)
        draw.nativeWater=!!scene.native
        draw(state,t,eco,null,0,t,!!scene.capture,!!scene.paused)
        if(canvas.width!==width||canvas.height!==height)throw Error('Unexpected render resolution')
        const pixels=new Uint8Array(count*4)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Invalid WebGL readback')
        const frame=ctx.createImageData(width,height)
        const stride=width*4
        for(let y=0;y<height;y++)frame.data.set(pixels.subarray(y*stride,(y+1)*stride),(height-y-1)*stride)
        ctx.putImageData(frame,0,0)
        return {pixels,png:output.toDataURL('image/png').split(',')[1]}
      })
      const [a,b]=pairs.map(pair=>pair.pixels)
      let sum=0,changed=0
      for(let i=0;i<a.length;i+=4){
        if(a[i+3]!==255||b[i+3]!==255)throw Error('Invalid alpha channel')
        const r=Math.abs(a[i]-b[i]),g=Math.abs(a[i+1]-b[i+1]),blue=Math.abs(a[i+2]-b[i+2])
        sum+=r+g+blue
        if(Math.max(r,g,blue)>8)changed++
      }
      return {png:pairs.map(pair=>pair.png),mae:sum/(count*3),changedPct:100*changed/count}
    },{scene,width,height,eco})
    if(!lighting&&(scene.native||scene.paused||scene.capture||scene.depth<=7)&&mae!==0)
      throw Error('Expected unchanged rendering for '+scene.name)
    if(lighting&&scene.name==='waterline'&&mae!==0)throw Error('Surface regression')
    if(!lighting&&(mae>.75||changedPct>.15))throw Error('Excessive colour difference for '+scene.name)
    if(errors.length)throw Error(errors.join('\n'))
    groups.forEach((group,i)=>writeFileSync(join(out,group,scene.name+'.png'),Buffer.from(png[i],'base64')))
    rows.push({...scene,mae,changedPct})
    console.log(scene.name,mae.toFixed(5),changedPct.toFixed(4))
  }
  writeFileSync(join(out,'metrics.json'),JSON.stringify({base,hashes,chromium:browser.version(),gpu,width,height,viewport,eco,
    metric:'Mean absolute RGB channel difference (0–255), percent pixels with any channel difference >8',rows},null,2)+'\n')
}finally{
  await browser?.close()
  rmSync(root,{recursive:true,force:true})
}
