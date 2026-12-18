// node tools/wave2/cruiser-light.mjs prior current Compare.html
// Use two CRUISER_LIGHT patrols of the same ship. Works offline.
// For the three cruisers start with Virginia and append four directories,
// California before/after followed by Long Beach before/after.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const [before,after,output,...others]=process.argv.slice(2)
assert(output&&before!==after,'Expected prior and revised patrol directories, then output HTML')
function frame(dir,name){
  const ext=existsSync(join(dir,name+'.png'))?'png':'webp'
  return 'data:image/'+ext+';base64,'+readFileSync(join(dir,name+'.'+ext)).toString('base64')
}
const views={moving:'Underway',beam:'Starboard',port:'Port',quarter:'Quarter',high:'Above',detail:'Deck',distant:'Economy'}
assert(others.length===0||others.length===4,'Expected two more pairs of patrol directories')
function patrol(title,oldDir,newDir,angles){
  assert.notEqual(oldDir,newDir)
  return [title,Object.entries(angles).map(([key,label])=>[label,frame(oldDir,key),frame(newDir,key)])]
}
const ships=[patrol(others.length?'USS Virginia':'Cruiser',before,after,views)]
if(others.length){
  const short={moving:views.moving,detail:views.detail}
  ships.push(patrol('USS California',others[0],others[1],short),patrol('USS Long Beach',others[2],others[3],short))
}
writeFileSync(output,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Project Abyss · Cruiser lighting</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#091720;color:#d3e5ed;font:15px system-ui}
main{max-width:1440px;margin:auto;padding:clamp(8px,2vw,28px)}
header,nav,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0}
strong{letter-spacing:.14em;color:#ebb865}small{margin-left:auto;color:#94aebc}
button,select{background:#162d39;color:inherit;font:inherit;padding:8px 14px;border:1px solid #36505c;border-radius:5px;cursor:pointer}
button[aria-pressed=true]{color:#12222b;background:#ebbc74;border-color:#ebbc74}
figure{margin:0;position:relative;touch-action:none;cursor:ew-resize;overflow:hidden}
img{display:block;width:100%;pointer-events:none;user-select:none}
#new{position:absolute;inset:0;clip-path:inset(0 0 0 var(--split))}
i{position:absolute;inset:0 auto 0 var(--split);border-left:2px solid #ffe1a0}
input{flex:1;accent-color:#e9b762;min-width:80px}
output{font:13px monospace;color:#9eb9c7}
</style>
<main><header><strong>ABYSS</strong> Cruiser lighting <select aria-label="Ship"></select><small>03 s · Matched patrol views</small></header>
<nav aria-label="View"></nav>
<figure style="--split:50%"><img id="old" alt="Previous lighting"><img id="new" alt="Revised lighting"><i></i></figure>
<footer><button id="prior">Original</button><input aria-label="Wipe position" type="range" min="0" max="100" value="50"><button id="revised">Revised</button></footer>
<output></output></main>
<script>
const ships=${JSON.stringify(ships)}
const one=s=>document.querySelector(s),stage=one('figure'),range=one('input')
function split(x){
  range.value=x
  stage.style.setProperty('--split',range.value+'%')
}
range.oninput=()=>split(range.value)
one('#prior').onclick=()=>split(100)
one('#revised').onclick=()=>split(0)
function move(e){
  const r=stage.getBoundingClientRect()
  split(100*(e.clientX-r.left)/r.width)
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);move(e)}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))move(e)}
const ship=one('select')
ships.forEach(([name],i)=>ship.add(new Option(name,i)))
ship.hidden=ships.length===1
let selected
function viewButton([label,a,b]){
  const button=document.createElement('button')
  button.textContent=label
  button.setAttribute('aria-pressed','false')
  button.onclick=async()=>{
    selected?.setAttribute('aria-pressed','false')
    selected=button
    one('output').textContent='Loading…'
    selected.setAttribute('aria-pressed','true')
    const images=[one('#old'),one('#new')]
    const ready=await Promise.allSettled(images.map((img,i)=>{img.src=i?b:a;return img.decode()}))
    if(selected!==button)return
    if(ready.some(r=>r.status==='rejected'))throw Error('Cannot decode patrol images')
    const c=document.createElement('canvas')
    c.width=images[0].naturalWidth;c.height=images[0].naturalHeight
    if(c.width!==images[1].naturalWidth||c.height!==images[1].naturalHeight)throw Error('Image sizes differ')
    const ctx=c.getContext('2d',{willReadFrequently:true})
    const [prior,next]=images.map(img=>{ctx.drawImage(img,0,0);return ctx.getImageData(0,0,c.width,c.height).data})
    let count=0
    for(let i=0;i<prior.length;i+=4){
      if(Math.abs(prior[i]-next[i])>=2||Math.abs(prior[i+1]-next[i+1])>=2||Math.abs(prior[i+2]-next[i+2])>=2)count++
    }
    one('output').textContent=label+' · '+c.width+' × '+c.height+' · '+count.toLocaleString('en-US')+' pixels changed by ≥2 levels in any RGB channel'
  }
  one('nav').append(button)
}
ship.onchange=()=>{
  const previous=selected?.textContent
  one('nav').replaceChildren()
  ships[ship.value][1].forEach(viewButton)
  const buttons=[...one('nav').children]
  ;(buttons.find(button=>button.textContent===previous)??buttons[0]).click()
}
ship.onchange()
</script></html>`)
