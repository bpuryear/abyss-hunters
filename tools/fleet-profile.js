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
   // Fixed public tracks for silhouette review. No private scenario state.
   window.shot=(id,confidence=1)=>{
     if(id==='C04'||id==='deep'){
       const contacts=id==='C04'?[{id,kind:'sub',confidence,x:-35,y:-39,heading:174,depth:37}]:[]
       draw({speed:6,storm:.18,x:0,y:0,heading:0,depth:65,contacts},3)
       return
     }
     const contacts=id?[{id,kind:'ship',confidence,x:id==="C03"?-99:-88,y:id==="C03"?-20:-36,heading:354,depth:0}]:[]
     draw({speed:6,storm:.18,x:0,y:0,heading:0,depth:0,contacts},3)
   }
 })
 async function capture(id,confidence){
   await page.evaluate(([id,c])=>window.shot(id,c),[id,confidence])
   return page.screenshot({path:'results/fleet-'+(id||'clear')+'-'+confidence+'.png'})
 }
 const deep=await capture('deep',0)
 if((await capture('C04',1)).equals(deep))throw Error('Missing Gannet')
 if(!(await capture('C04',.84)).equals(deep))throw Error('Low-confidence Gannet visible')
 const clear=await capture(null,0)
 for(const id of ['C01','C02','C03']){
   if((await capture(id,1)).equals(clear))throw Error('Missing vessel '+id)
   if(!(await capture(id,.84)).equals(clear))throw Error('Low-confidence track visible '+id)
 }
}finally{await browser.close()}
