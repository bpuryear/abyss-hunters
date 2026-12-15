// Generate and exercise a self-contained comparison of paired renderer readbacks.
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const root='docs/evidence/core89/'
const scenes=[]
for(const {name,depth} of JSON.parse(await readFile(root+'metrics.json','utf8')).rows){
  const images=await Promise.all(['old','new'].map(async side=>
    'data:image/png;base64,'+(await readFile(root+side+'/'+name+'.png')).toString('base64')))
  scenes.push({name,depth,images})
}
const file=resolve(process.env.OUT||'../Abyss-0.89.0-light.html')
await writeFile(file,`<!doctype html><html lang="en"><meta charset="utf-8"><title>Abyss • Underwater lighting</title>
<style>
body{max-width:960px;margin:3vh auto;padding:0 22px;background:#09151b;color:#e4eee9;font:16px system-ui}
h1{font:32px Georgia;margin:10px 0}small,output{font:14px monospace;color:#9bd7ce}
nav,footer{display:flex;gap:8px;align-items:center;margin:16px 0}
button{background:#173039;color:inherit;border:1px solid #3e5c60;padding:8px 12px;font:inherit;cursor:pointer;text-transform:capitalize}
button[aria-pressed=true]{background:#cee5de;color:#10262a}
figure{position:relative;margin:0;aspect-ratio:16/9;--cut:50%}
img{position:absolute;width:100%;height:100%}
#old{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
figure:after{content:"";position:absolute;left:var(--cut);height:100%;border-left:1px solid #ffdb8b}
input{width:100%;accent-color:#ffdb8b}output{margin-left:auto}
</style>
<small>PROJECT ABYSS &nbsp; / &nbsp; EXTERIOR STUDY</small><h1>Light below the surface</h1>
<nav></nav><figure><img id="current" alt="Revised lighting"><img id="old" alt="Original lighting"></figure>
<footer>0.88<input aria-label="Comparison split" type="range" value="50">0.89</footer>
<p>Move the divider to compare the same frame. Use Home for the revised view and End for the original with the slider focused.</p>
<small>960 × 540 · WebGL readbacks · SwiftShader · Own vessel only</small>
<script>
const scenes=${JSON.stringify(scenes)},nav=document.querySelector('nav'),slider=document.querySelector('input')
const depth=document.createElement('output')
scenes.forEach(({name,images,depth:m},i)=>{
 const button=document.createElement('button')
 button.textContent=name
 button.onclick=()=>{
   document.getElementById('old').src=images[0]
   document.getElementById('current').src=images[1]
   depth.textContent=m+' m'
   for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
 }
 nav.append(button)
})
nav.append(depth)
slider.oninput=()=>document.querySelector('figure').style.setProperty('--cut',slider.value+'%')
nav.firstChild.click()
</script></html>`)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent(await readFile(file,'utf8'))
 for(const scene of scenes){
  await p.getByRole('button',{name:scene.name}).click()
  assert.equal(await p.innerText('output'),scene.depth+' m')
  assert.ok(await p.evaluate(async()=>{
    await Promise.all([...document.images].map(i=>i.decode()))
    return [...document.images].every(i=>i.naturalWidth===960&&i.naturalHeight===540)
  }))
 }
 for(const [key,value] of [['Home','0%'],['End','100%']]){
   await p.locator('input').press(key)
   assert.equal(await p.locator('figure').evaluate(e=>e.style.getPropertyValue('--cut')),value)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',scenes.length,'pairs')
}finally{await browser.close()}
