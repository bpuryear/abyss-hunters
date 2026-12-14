import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());process.exitCode=1}})
 page.on('pageerror',e=>{console.error(e);process.exitCode=1})
 const url=process.env.URL||'http://localhost:3000'
 await page.route('**/profile.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>'}))
 await page.goto(url+'/profile.html')
 await page.evaluate(async()=>{
   const canvas=document.querySelector('canvas')
   const draw=(await import('/ocean.js')).createOcean(canvas)
   const gl=canvas.getContext('webgl2')
   window.sample=(depth,t,eco)=>{
     const start=performance.now()
     draw({depth,speed:18,storm:.35},t,eco)
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
     return performance.now()-start
   }
 })
 for(const depth of [38,0]){
   const samples=await page.evaluate(([depth,eco])=>Array.from({length:6},(_,i)=>window.sample(depth,2.5+i/10,eco)),[depth,!!process.env.ECO])
   console.log(JSON.stringify({depth,samples,median:samples.slice(1).sort((a,b)=>a-b)[2]}))
   await page.screenshot({path:'results/sea'+depth+'.png'})
 }
}finally{await browser.close()}
