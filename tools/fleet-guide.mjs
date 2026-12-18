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
// Recognition cues describe the review models, including inferred fittings.
const cues={
  viic:'Based on U-569 on 22 May 1943. An 8.8 cm gun forward and two single 20 mm C/38 guns on separate platforms aft of the bridge. Simplified naval cross flag.',
  tclass:'HMS Tally-Ho · P317 · May 1943. Stepped bow and one open 4-inch gun mount forward of the bridge. White Ensign.',
  gato:'USS Pargo · SS-264 · March 1944. Short black fairwater and a long bare afterdeck. One 4-inch/50 gun forward. The two 20 mm guns on the bridge platforms are inferred. 48-star U.S. ensign.',
  b1:'IJN I-36 · 22 April 1944. After the floatplane launch off Majuro, the empty catapult rail leads back to a closed hangar. Twin 25 mm mount behind the bridge and a 14 cm gun farther aft. Japanese naval ensign.',
  flower:'HMCS Snowberry · K166 · Single 4-inch gun forward, one 20 mm Oerlikon on each side and a single pom-pom aft. Paired searchlights and White Ensign.',
  z36:'Type 1936A · Based on Z25. Twin 15 cm guns at the bow. The first of three single 15 cm guns aft faces forward. Twin 37 mm mounts to port and starboard. Simplified naval cross flag.',
  tribal:'Class study based on HMS Eskimo. Two funnels and Type 285 aerials above the bridge. Twin 4.7-inch guns at A and B forward and Y aft. X carries twin 4-inch guns. Single 20 mm Oerlikons to port and starboard. White Ensign.',
  river:'K232, based on HMS Tay. One funnel and a Type 271 radar lantern above the bridge. Single 4-inch guns fore and aft, with a single 20 mm Oerlikon on each side. White Ensign.',
  essex:'Essex class · USS Hornet CV-12 · March 1944. Stepped twin 5-inch guns flank the island. Four open singles sit along the port edge beside the deck-edge lift. Eight quad 40 mm mounts are a representative fit. 48-star U.S. ensign.',
  casablanca:'USS Casablanca · CVE-55 · August 1944. Compact island and Measure 32/12A camouflage. A single 5-inch gun sits beneath the stern of the flight deck. Four twin 40 mm mounts are a representative fit. 48-star U.S. ensign.',
  kresta1:'Vice-Admiral Drozd · Project 1134 · Twin missile tubes on each side of the bridge. M-1 Volna fore and aft, twin AK-725 guns on both sides. Number 097 inferred for early 1987.',
  kresta2:'Admiral Yumashev · Project 1134A · 688 · Early 1987. Four Metel tubes on each side of the bridge. M-11 Shtorm fore and aft, twin AK-725 guns on both sides.',
  belknap:'USS Belknap · CG-26 · Early 1987. Twin-arm Mk 10 forward, stepped flagship bridge and a Mk 42 gun behind the raised landing platform. Two Phalanx mounts.',
  leahy:'USS Leahy · CG-16 · Early 1987. Twin-arm Mk 10 launchers fore and aft, a box launcher ahead of the bridge and a low stern. Two Phalanx mounts.',
  emory:'USS Emory S. Land · AS-39 · Submarine tender. One long lattice crane boom points forward. A single yardarm carries the U.S. ensign below the scanner.',
  yellowstone:'USS Yellowstone · AD-41 · Destroyer tender. Two solid crane booms point in opposite directions. The U.S. ensign flies from the lower of two yardarms.',
  ugra:'Project 1886 · PB-20 Tobol 914 · Four twin AK-725 57 mm AA mounts, two stepped forward and two abreast aft.',
  kashin:'Smetlivy · Project 61 · 717 · Early 1987. Twin AK-726 guns at both ends, each with a raised M-1 Volna launcher inboard. Open helicopter deck aft.',
  grisha:'Project 1124 · MPK-143 347 · Osa-M launcher forward, twin AK-725 aft and an AK-630 on a raised platform just ahead of it.',
  petya:'Petya II · Project 159A · SKR-87 421 · Twin AK-726 guns fore and aft, split radar screen and mine rails on the quarterdeck.',
  adams:'DDG-2 · Two Mk 42 guns, twin-arm Mk 11 launcher and two raked stacks.',
  knox:'FF-1052 · Mk 42 gun, combined mast and funnel, landing guides and inferred Mk 25 Sea Sparrow launcher.',
  kidd:'DDG-993 · Two Mk 45 guns, two Mk 26 launchers and Phalanx domes on opposite corners.',
  brooke:'FFG-1 · Mk 30 gun, fixed ASROC and a single-arm Mk 13 launcher ahead of the short hangar.',
  garcia:'FF-1040 · Two enclosed Mk 30 guns, fixed ASROC, open reflector and longer hangar.',
  perry:'FFG-7 · High surface scanner, open reflector, port boat, Mk 75 gun and Phalanx. The missile launcher stays fixed.',
  spruance:'Two Mk 45 guns and two Phalanx mounts. Missile launchers stay fixed.',
  leander:'HMS Ariadne · F72 · Twin Mk 6 gun forward, two single 20 mm Oerlikons and Sea Cat above the hangar. Look for the Limbo well behind the Wasp landing circle.',
  type21:'HMS Amazon · F169 · Two tall grey masts, swept funnel and four MM38 boxes. Mk 8 gun forward, Sea Cat aft and two single 20 mm guns.',
  bristol:'HMS Bristol · Type 82 · D23 · Dark mainmast, three funnels and two cream domes. Mk 8 gun forward, twin Sea Dart aft, two twin 30 mm and two single 20 mm guns.',
  type42:'Glasgow · Mk 8 gun, Sea Dart launcher and two twin light guns.',
  type22:'Broadsword · Two Sea Wolf launchers and two twin light guns.',
  udaloy:'Two AK-100 guns and four outboard AK-630 mounts.',
  sovremenny:'Two AK-130 mounts and four outboard AK-630 mounts.',
  nimitz:'CVN-68 · Three Phalanx mounts and three Sea Sparrow launchers.',
  ticonderoga:'CG-47 · Two Mk 45 guns and two Mk 26 launchers.'
}
const images=[],data=[]
for(const [sheet,ids] of plates.entries()){
  const img=await readFile(evidence+'group'+sheet+'.webp')
  images.push('data:image/webp;base64,'+img.toString('base64'))
  for(const [i,id] of ids.split(' ').entries()){
    const {name,nation,year,role,length,beam,near,far,rig,parts,distantMounts,scanners,searchlights=0}=models[id]
    assert.ok(length>0&&beam>0&&length<=350)
    const labels=[]
    if(distantMounts){
      const count=distantMounts.length-searchlights
      labels.push(count===1?'1 mount':count+' mounts')
    }
    if(searchlights)labels.push(searchlights===1?'1 searchlight':searchlights+' searchlights')
    if(scanners)labels.push(scanners===1?'1 rotating radar':scanners+' rotating radars')
    if(rig==='screw')labels.push(parts===2?'Twin screws':'Single screw')
    if(rig==='mixed'||rig==='cloth'||rig==='sweep')labels.push('Flag')
    const motion=labels.join(' · ')||'Hull motion only'
    data.push({id,name,nation,year,role,length,beam,near,far,motion,cue:cues[id]??'',sheet,x:i%2,y:i>>1})
  }
}
assert.deepEqual(data.map(d=>d.id).sort(),Object.keys(models).sort())
assert.equal(data.length,63)
const fleet=Object.values(models)
const armed=fleet.filter(m=>m.distantMounts)
assert.equal(fleet.filter(m=>m.rig!=='static').length,48)
assert.equal(fleet.filter(m=>m.rig==='cloth').length,8)
assert.equal(armed.length,34)
assert.equal(armed.filter(m=>m.rig==='mixed').length,27)
assert.equal(armed.reduce((n,m)=>n+m.distantMounts.length,0),149)
assert.deepEqual(armed.filter(m=>m.searchlights).map(m=>m.searchlights).sort(),[1,1,1,2])
assert.deepEqual(fleet.filter(m=>m.scanners).map(m=>m.scanners).sort(),[1,1,1,2,2])
for(const id of ['emory','yellowstone']){
  const {rig,parts,scanners,distantScanners,distantMounts}=models[id]
  assert.deepEqual([rig,parts,scanners,distantScanners.length,distantMounts],['sweep',2,1,1,undefined],id)
  assert.ok(distantScanners[0]>0,id)
}
assert.deepEqual([models.ugra.length,models.ugra.beam,models.ugra.scanners],[144.8,18.1,1])
for(const [id,count] of Object.entries({viic:3,tclass:1,gato:3,b1:2,essex:16,casablanca:5,tribal:7,river:5,flower:6,z36:7,ugra:4,grisha:3,petya:2,adams:3,knox:2,kidd:6,brooke:2,garcia:2,type21:4,bristol:6,leander:4,kashin:4,kresta1:4,kresta2:4,belknap:4,leahy:4})){
  assert.equal(models[id].distantMounts.length,count,id)
}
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
.cue{display:block;padding:0 14px 12px;color:#abc2d0;font-size:14px}
.card{display:flex;flex-direction:column}.card>span:not(.length){width:100%}
.length{margin-top:auto;display:block;height:3px;background:#e6c782}
#pins{margin-bottom:22px}#pins:empty{margin:0}#pins .card{border-color:#dfbf7d} [hidden]{display:none}
@media(max-width:820px){.grid{grid-template-columns:1fr}input{flex-basis:100%}.caption{font-size:13px}button,select{font-size:14px;padding:8px}}
</style>
<header><small>Project Abyss &nbsp; / &nbsp; Art review &nbsp; 01</small><h1>Fleet recognition</h1>
<p>63 Transit profiles · 1917 to 1987. Select two ships to compare. Filter between picks or select a third to replace the first. Each image fits its frame. The gold bars compare lengths on a common 350 m scale.</p></header>
<nav><input type=search id=q placeholder="Ship, nation, role, metres, motion or fitting" aria-label="Search profiles"><select id=era aria-label=Year><option value="">All years</option><option>1987</option><option>1944</option><option>1943</option><option>1917</option></select><select id=role aria-label=Role><option value="">All roles</option></select><button id=reset>Reset</button></nav>
<div class=row><small id=count role=status></small><button id=clear hidden>Clear comparison</button></div>
<div class=grid id=pins></div><main class=grid></main>
<p>Measurements give game length and beam. TRI shows near and distant triangle counts. All ships follow the waves. Motion labels describe extra animated parts at close range. Mount movement is illustrative. Some fittings are estimates. Details reflect the review build and can differ from the historical ship.</p>
<script>
const data=${JSON.stringify(data).replaceAll('<','\\u003c')},images=${JSON.stringify(images)}
const $=s=>document.querySelector(s),q=$('#q'),era=$('#era'),role=$('#role'),pins=$('#pins'),grid=$('main')
let chosen=[]
for(const item of [...new Set(data.map(d=>d.role))].sort())role.add(new Option(item,item))
function card(d,pinned=false){
 const b=document.createElement('button')
 b.className='card'
 b.setAttribute('aria-label',(pinned?'Remove ':'Compare ')+d.name+' · '+d.year+' · '+d.nation+' · '+d.role+' · '+d.length+' by '+d.beam+' metres · '+d.motion+' '+d.cue)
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
 if(d.cue){
  const cue=document.createElement('span')
  cue.className='cue'
  cue.textContent=d.cue
  b.append(cue)
 }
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
// Match Huszár, Gäa and U-27 with or without accents and punctuation.
const normalize=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9.]+/g,' ').trim()
const index=data.map(d=>normalize([d.name,d.id,d.year,d.role,d.nation,d.motion,d.length,d.beam,d.cue].join(' ')))
function render(){
 const terms=normalize(q.value).replace(/\b(mk|ak|type|as|ad) (\d+)/g,'$1$2').split(/\s+/)
 const list=data.filter((d,i)=>(!era.value||d.year==era.value)&&(!role.value||d.role===role.value)&&terms.every(t=>{
  if(t==='us'||t==='uk'||t==='ussr')return d.nation.toLowerCase()===t
  if(/^(mk|ak|type|as|ad)\d/.test(t))return index[i].replaceAll(' ','').includes(t)
  return index[i].includes(t)
 }))
 $('#count').textContent=list.length+' of 63 ships · '+chosen.length+' selected'
 $('#clear').hidden=!chosen.length
 pins.replaceChildren(...chosen.map(d=>card(d,true)))
 grid.replaceChildren(...list.map(d=>card(d)))
 if(!list.length)grid.textContent='No matching ships. Try another name or reset the filters.'
}
$('#clear').onclick=()=>{chosen=[];render();q.focus()}
$('#reset').onclick=()=>{q.value=era.value=role.value='';chosen=[];render();q.focus()}
for(const el of [q,era,role])el.oninput=render
render()
</script></html>`)
