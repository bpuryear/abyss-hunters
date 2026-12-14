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
   const {sortie,step,order}=await import('/sim.js')
   const {newTheatre}=await import('/breakwater.js')
   const s=sortie(newTheatre(1943,0),0)
   s.depth=s.targetDepth=0
   s.speed=s.targetSpeed=14
   order(s,'heading',s.heading+90)
   draw.preset('overhead')
   for(let i=0;i<36;i++){step(s);draw.sample?.(s)}
   draw(s,s.time)
 })
 await page.screenshot({path:'results/turn-'+(process.env.LABEL||'current')+'.png'})
}finally{await browser.close()}
