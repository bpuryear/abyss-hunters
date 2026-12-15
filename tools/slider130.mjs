// Build a network-free matched-frame comparison from the two desktop runs.
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const dir='docs/evidence/core130/'
const runs=await Promise.all(['old','new'].map(async key=>JSON.parse(await readFile(dir+key+'/live.json'))))
const frames=[]
for(const [i,frame] of runs[0].steps.entries()){
 const {name,clock,angle,paused}=frame
 for(const key of ['clock','name','angle','paused'])assert.equal(frame[key],runs[1].steps[i][key])
 const images=await Promise.all(['old','new'].map(async key=>'data:image/jpeg;base64,'+(await readFile(dir+key+'/'+name+'.jpg')).toString('base64')))
 frames.push({name,clock,angle,paused,images})
}
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Project Abyss · Sable</title>
<style>
*{box-sizing:border-box}
body{margin:24px auto;padding:0 22px;width:min(100%,1324px);background:#091318;color:#dee5e3;font:15px system-ui}
header,nav,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
h1{font:normal 30px Georgia;margin:6px 0 14px;color:#f5f0de}
small,output{font:13px monospace;color:#a4c8c9;letter-spacing:.08em}
output{margin-left:auto}
button{font:inherit;padding:7px 14px;border:1px solid #425453;color:inherit;background:#1b2c30;cursor:pointer}
button[aria-pressed=true]{background:#dbd1b6;color:#0c2025;border-color:#dbd1b6}
figure{margin:14px 0;position:relative;aspect-ratio:16/9;--cut:50%;cursor:ew-resize;overflow:hidden}
img{position:absolute;width:100%;height:100%;pointer-events:none}
#before{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
figure::after{content:"";position:absolute;height:100%;left:var(--cut);border-left:2px solid #fad78d}
input{flex:1;accent-color:#fad78d}
p{color:#a4c8c9}
</style>
<small>PROJECT ABYSS　 /　 OPEN OCEAN　 /　 38 M</small>
<header><h1>Sable in the Norwegian Sea</h1><output></output></header>
<nav aria-label="View"></nav>
<figure><img id="after" alt="Revised frame"><img id="before" alt="Previous frame"></figure>
<footer>0.129<input type="range" aria-label="Image divider" value="50">0.130</footer>
<p>Drag across the frame to compare. Focus the slider and press Home for the revised view or End for the original. Both versions use the same camera settings.</p>
<script>
const frames=${JSON.stringify(frames)}
const nav=document.querySelector('nav'),slider=document.querySelector('input'),figure=document.querySelector('figure')
const labels={opening:'Opening',photo:'Free orbit',quarter:'Quarter',beam:'Beam',bow:'Bow',stern:'Stern',sail1:'Underway · 1 s',sail4:'Underway · 4 s'}
for(const frame of frames){
 const button=document.createElement('button')
 button.textContent=labels[frame.name]
 button.onclick=()=>{
   document.querySelector('#before').src=frame.images[0]
   document.querySelector('#after').src=frame.images[1]
   document.querySelector('output').textContent=frame.clock.slice(0,5)+(frame.paused?' · PAUSED':' · UNDERWAY')
   for(const other of nav.children)other.setAttribute('aria-pressed',String(other===button))
 }
 nav.append(button)
}
slider.oninput=()=>figure.style.setProperty('--cut',slider.value+'%')
function drag(e){
 const r=figure.getBoundingClientRect()
 slider.value=(e.clientX-r.left)/r.width*100
 slider.oninput()
}
figure.onpointerdown=e=>{figure.setPointerCapture(e.pointerId);slider.focus();drag(e)}
figure.onpointermove=e=>{if(figure.hasPointerCapture(e.pointerId))drag(e)}
nav.firstChild.click()
</script></html>`
await writeFile('../Abyss-Exterior-0.130.html',html)
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
 const p=await b.newPage({viewport:{width:1440,height:1024}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent(html)
 for(const button of await p.locator('button').all()){
   await button.click()
   assert.ok(await p.evaluate(async()=>{
     await Promise.all([...document.images].map(i=>i.decode()))
     return [...document.images].every(i=>i.naturalWidth===1280&&i.naturalHeight===720)
   }))
 }
 for(const [key,val] of [['Home','0%'],['End','100%']]){
   await p.locator('input').press(key)
   assert.equal(await p.locator('figure').evaluate(el=>el.style.getPropertyValue('--cut')),val)
 }
 await p.locator('figure').click({position:{x:320,y:200}})
 assert.equal(await p.locator('input').inputValue(),'25')
 assert.deepEqual(errors,[])
 console.log('PASS',frames.length,'pairs')
}finally{await b.close()}
