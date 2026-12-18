// Build an offline recognition guide from the reviewed plates in this checkout.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'

const evidence='docs/evidence/fleet-review/'
const {models}=JSON.parse(await readFile(evidence+'audit.json'))
// The two-column plates have labels baked into each 666 × 277 tile.
// Keep this manifest independent of inventory sorting.
const plates=[
  'losangeles sturgeon swiftsure foxtrot tango oscar perry spruance type42 type22',
  'udaloy sovremenny alfa kilo typhoon resolution emory yellowstone ugra edenton',
  'nimitz forrestal kittyhawk kiev kirov kresta1 kresta2 kynda ticonderoga',
  'longbeach belknap leahy virginia california leander type21 bristol',
  'kashin grisha petya kidd knox garcia brooke adams',
  'u27 eclass huszar sloop novara gaa',
  'viic tclass z36 flower river tribal',
  'b1 gato essex casablanca cimarron lst'
]
const images=[],data=[]
for(const [sheet,ids] of plates.entries()){
  const img=await readFile(evidence+'group'+sheet+'.webp')
  images.push('data:image/webp;base64,'+img.toString('base64'))
  for(const [i,id] of ids.split(' ').entries()){
    const {name,nation,year,role,length,beam,near,far,rig,parts,distantMounts,scanners}=models[id]
    assert.ok(length>0&&beam>0&&length<=350)
    const labels=[]
    if(distantMounts)labels.push(distantMounts.length+' mounts')
    if(scanners)labels.push(scanners+' rotating radars')
    if(rig==='screw')labels.push(parts===2?'Twin screws':'Single screw')
    if(rig==='mixed'||rig==='cloth')labels.push('Flag')
    const motion=labels.join(' · ')||'Hull motion only'
    data.push({id,name,nation,year,role,length,beam,near,far,motion,sheet,x:i%2,y:i>>1})
  }
}
assert.deepEqual(data.map(d=>d.id).sort(),Object.keys(models).sort())
await writeFile(process.argv[2],String.raw`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>PROJECT ABYSS • Fleet recognition</title>
<style>
*{box-sizing:border-box}body{max-width:1460px;margin:auto;background:#071520;color:#e6f1f4;font:16px/1.5 system-ui;padding:clamp(14px,4vw,54px);color-scheme:dark}
header{border-top:2px solid #debc78;padding-top:18px}small{color:#e6c782;letter-spacing:.18em;text-transform:uppercase;font:600 12px monospace}
h1{font:normal clamp(36px,5vw,68px)/1 Georgia;margin:18px 0}p{color:#abc2d0;margin:10px 0 20px}
nav,.row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:12px 0}
button,select,input{border:1px solid #3d5a6b;border-radius:5px;background:#102938;color:inherit;font:inherit;padding:9px 12px;cursor:pointer}
input{min-width:0;flex:1 1 220px;cursor:text}button:hover,button:focus-visible,select:hover,input:focus{border-color:#f8d692}
button[aria-pressed=true]{border-color:#f8d692;color:#f8d692} .row{justify-content:space-between}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.card{padding:0;overflow:hidden;text-align:left;position:relative;min-width:0}.pic{display:block;position:relative;overflow:hidden;aspect-ratio:666/277}.pic img{position:absolute;width:200%;height:auto}
.caption{display:flex;gap:5px;flex-wrap:wrap;justify-content:space-between;font:14px/1.5 system-ui;padding:10px 14px} .meta{color:#abc2d0;font:12px/1.75 monospace}
.length{display:block;height:3px;background:#e6c782}
#pins{margin-bottom:22px}#pins:empty{margin:0}#pins .card{border-color:#dfbf7d} [hidden]{display:none}
@media(max-width:820px){.grid{grid-template-columns:1fr}input{flex-basis:100%}.caption{font-size:13px}button,select{font-size:14px;padding:8px}}
</style>
<header><small>Project Abyss &nbsp; / &nbsp; Art review &nbsp; 01</small><h1>Fleet recognition</h1>
<p>63 Transit profiles · 1917 to 1987. Select two ships to compare their silhouettes. Each image fits its frame. The gold bars compare lengths on a common 350 m scale.</p></header>
<nav><input type=search id=q placeholder="Ship, nation, role or animation" aria-label="Search profiles"><select id=era aria-label=Year><option value="">All years</option><option>1987</option><option>1944</option><option>1943</option><option>1917</option></select><select id=role aria-label=Role><option value="">All roles</option></select><button id=reset>Reset</button></nav>
<div class=row><small id=count role=status></small><button id=clear hidden>Clear comparison</button></div>
<div class=grid id=pins></div><main class=grid></main>
<p>Measurements give game length and beam. TRI shows near and distant triangle counts. All ships follow the waves. Motion labels describe extra animated parts. Details reflect the review build and can differ from the historical ship.</p>
<script>
const data=${JSON.stringify(data).replaceAll('<','\\u003c')},images=${JSON.stringify(images)}
const $=s=>document.querySelector(s),q=$('#q'),era=$('#era'),role=$('#role'),pins=$('#pins'),grid=$('main')
let chosen=[]
for(const item of [...new Set(data.map(d=>d.role))].sort())role.add(new Option(item,item))
function card(d,pinned=false){
 const b=document.createElement('button')
 b.className='card'
 b.setAttribute('aria-label',(pinned?'Remove ':'Compare ')+d.name+' · '+d.year+' · '+d.nation+' · '+d.role+' · '+d.length+' by '+d.beam+' metres · '+d.motion)
 b.setAttribute('aria-pressed',chosen.includes(d))
 b.innerHTML='<span class=pic><img alt=""></span><span class=caption><span></span><span class=meta></span></span>'
 const image=b.querySelector('img')
 image.src=images[d.sheet]
 image.style.left=-100*d.x+'%'
 image.style.top=-100*d.y+'%'
 b.querySelector('.meta').textContent=d.near.toLocaleString('en-US')+' / '+d.far.toLocaleString('en-US')+' TRI'
 const mark=document.createElement('span')
 mark.className='length'
 mark.style.width=100*d.length/350+'%'
 b.append(mark)
 b.querySelector('.caption span').textContent=d.length+' × '+d.beam+' m · '+d.motion
 b.onclick=()=>{
  chosen=chosen.includes(d)?chosen.filter(s=>s!==d):[...chosen.slice(-1),d]
  render()
  const target=pins.lastChild||q
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest'})
 }
 return b
}
function render(){
 const terms=q.value.trim().toLowerCase().split(/\s+/)
 const list=data.filter(d=>(!era.value||d.year==era.value)&&(!role.value||d.role===role.value)&&terms.every(t=>[d.name,d.id,d.year,d.role,d.nation,d.motion].join(' ').toLowerCase().includes(t)))
 $('#count').textContent=list.length+' of 63 ships · '+chosen.length+' selected'
 $('#clear').hidden=!chosen.length
 pins.replaceChildren(...chosen.map(d=>card(d,true)))
 grid.replaceChildren(...list.map(d=>card(d)))
 if(!list.length)grid.textContent='No matching ships. Try another name or reset the filters.'
}
$('#clear').onclick=()=>{chosen=[];render()}
$('#reset').onclick=()=>{q.value=era.value=role.value='';chosen=[];render();q.focus()}
for(const el of [q,era,role])el.oninput=render
render()
</script></html>`)
