// Run from the project root. Paused eco resize must redraw despite unchanged GPU buffer.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(process.cwd()+'/package.json')
const {build}=require('esbuild'),{chromium}=require('playwright-core')
const bundle=await build({stdin:{contents:`
 import {createOcean} from './ocean.js'
 import {sortie} from './sim.js'
 import {prepareCrossing} from './crossing.js'
 import {newTheatre} from './breakwater.js'
 Object.assign(window,{createOcean,game:prepareCrossing(sortie(newTheatre(1987,2),0))})
`,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const result=await page.evaluate(()=>{
   function setup(){
     let noise=7,draws=0
     Math.random=()=>((noise=Math.imul(noise,1664525)+1013904223>>>0)/4294967296)
     const c=document.body.appendChild(document.createElement('canvas'))
     const render=createOcean(c),gl=c.getContext('webgl2')
     for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
       const fn=gl[key].bind(gl)
       gl[key]=(...args)=>{draws++;return fn(...args)}
     }
     return (width,force=false)=>{
       c.style.width=width+'px';c.style.height=width*9/16+'px'
       draws=0
       render(game,0,true,null,280,10,force,true)
       return {draws,size:[c.width,c.height],pixels:draws?c.toDataURL():undefined}
     }
   }
   const run=setup(),before=run(1280),unchanged=run(1280),resize=run(1920),repeat=run(1920),forced=run(1920,true),fresh=setup()(1920)
   const samples={before,unchanged,resize,repeat,forced,fresh}
   const comparisons={differentBefore:before.pixels!==fresh.pixels,resizeMatches:resize.pixels===fresh.pixels,forcedMatches:forced.pixels===fresh.pixels}
   for(const item of Object.values(samples))delete item.pixels
   return {...samples,...comparisons}
 })
 console.log(JSON.stringify(result))
 for(const key of ['before','unchanged','resize','repeat','forced','fresh']){
   assert.deepEqual(result[key].size,[480,270])
   assert.equal(result[key].draws>0,!['unchanged','repeat'].includes(key),key)
 }
 assert.ok(result.differentBefore&&result.resizeMatches&&result.forcedMatches)
 // The half-size backdrop must reuse its target and release replaced attachments.
 const stats=await page.evaluate(()=>{
   const c=document.body.appendChild(document.createElement('canvas'))
   const render=createOcean(c),gl=c.getContext('webgl2')
   const names=['Texture','Framebuffer','Renderbuffer'],live={}
   for(const name of names){
     const handles=new Set()
     live[name]=handles
     const make=gl['create'+name].bind(gl),drop=gl['delete'+name].bind(gl)
     gl['create'+name]=()=>{const item=make();handles.add(item);return item}
     gl['delete'+name]=item=>{handles.delete(item);drop(item)}
   }
   const counts=()=>Object.fromEntries(names.map(n=>[n,live[n].size]))
   const renderCycle=i=>{
     c.style.width=(i%2?400:480)+'px'
     c.style.height=(i%2?225:270)+'px'
     for(const native of [false,true]){
       render.nativeWater=native
       render(game,i,false,null,0,i)
     }
     if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL resize failure')
   }
   renderCycle(0)
   const start=counts()
   for(let i=1;i<=32;i++)renderCycle(i)
   return {start,finish:counts()}
 })
 console.log('32 resize and quality cycles',stats)
 assert.ok(stats.start.Framebuffer>0)
 assert.deepEqual(stats.finish,stats.start)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
