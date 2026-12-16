// Build an offline comparison from matching Coastal drill screenshots.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {navalRegister} from '../../naval-register.js'

const [before,after,out,...ids]=process.argv.slice(2)
if(!ids.length)throw Error('Expected before-folder after-folder output.html and one or more model IDs')
const shots=ids.map(id=>{
  const {name,year,role,nation,length}=navalRegister.find(v=>v.model===id)
  const views=['detail','quarter','beam'].map(view=>[before,after].map(dir=>
    'data:image/jpeg;base64,'+readFileSync(join(dir,id+'-'+view+'.jpg'),'base64')))
  return {name,year,role,nation,length,views}
})
writeFileSync(out,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ABYSS · Deck lighting study</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0a161e;color:#eeeae2;font:15px system-ui,sans-serif}
main{width:min(95vw,1040px);margin:auto;padding:24px 0}
header,section,nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
header{padding-bottom:16px;border-bottom:1px solid #3b515f}
strong,small,aside{font:12px monospace;letter-spacing:.1em;text-transform:uppercase;color:#aac3cf}
strong{color:#ffc680}
h1{font:normal clamp(27px,5vw,44px) Georgia,serif;margin:4px 0 8px}
section{margin:20px 0 16px}nav{gap:5px}
button,select{font:inherit;color:inherit;border:1px solid #466070;background:#142835;border-radius:5px;padding:9px 12px;cursor:pointer}
button:hover,select:hover{background:#233e4c}
button[aria-pressed=true]{color:#ffcd86;border-color:#efb568;background:#382d21}
figure{position:relative;aspect-ratio:8/5;overflow:hidden;margin:0;background:#101f27;--cut:50%}
img{position:absolute;width:100%;height:100%}
#old{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
i{position:absolute;left:var(--cut);height:100%;border-left:2px solid #fff6df;filter:drop-shadow(0 1px 4px #0d1a22);pointer-events:none}
i:after{content:'‹  ›';position:absolute;top:50%;left:0;transform:translate(-50%,-50%);color:#192e3c;font:bold 23px system-ui;background:#fff6df;border-radius:50%;width:40px;line-height:40px;text-align:center}
input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0;cursor:ew-resize}
figure:focus-within{outline:2px solid #ffc680}
aside{position:absolute;top:12px;background:#07141deb;color:white;padding:7px 10px;pointer-events:none}
#left{left:12px}#right{right:12px}
footer{margin:14px 0;line-height:1.55;color:#b0c4cd}
@media(max-width:580px){main{padding:14px 0}button,select{padding:8px;font-size:13px}aside{top:5px;font-size:10px}#left{left:5px}#right{right:5px}}
</style>
<main>
<header><strong>Project Abyss &nbsp; / &nbsp; Deck lighting</strong><select aria-label="Vessel"></select></header>
<section><div><h1></h1><small></small></div>
<nav aria-label="Camera"><button>Deck detail</button><button>Quarter</button><button>Beam</button></nav></section>
<figure><img id="new" alt="Revised patrol capture"><img id="old" alt="Original patrol capture">
<i></i><aside id="left">Before</aside><aside id="right">After</aside>
<input type="range" aria-label="Before image coverage" value="50" min="0" max="100" step=".1"></figure>
<section><nav aria-label="Comparison"><button>Before</button><button>Split</button><button>After</button></nav>
<small>Coastal drill &nbsp; / &nbsp; 1024 × 640</small></section>
<footer>Drag the divider or use the arrow keys to compare the same paused view. The shaded pass adds local contact shadows on surface ships. The submarine is an unchanged control.</footer>
</main>
<script>
const shots=${JSON.stringify(shots).replaceAll('<','\\u003c')}
const el=s=>document.querySelector(s),select=el('select'),range=el('input')
const [camera,mode]=document.querySelectorAll('nav')
let view=0
shots.forEach((s,i)=>select.add(new Option(s.name,i)))
function mark(nav,i){[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function update(){
 const s=shots[select.selectedIndex]
 el('h1').textContent=s.name
 el('small').textContent=[s.year,s.nation,s.role,s.length+' m'].join(' · ')
 el('#old').src=s.views[view][0]
 el('#new').src=s.views[view][1]
 mark(camera,view)
}
function split(){
 const p=Number(range.value)
 el('figure').style.setProperty('--cut',p+'%')
 el('#left').hidden=p<24
 el('#right').hidden=p>76
 el('i').hidden=p===0||p===100
 mark(mode,p===0?2:p===100?0:1)
}
select.onchange=update
range.oninput=split
;[...camera.children].forEach((b,i)=>b.onclick=()=>{view=i;update()})
;[...mode.children].forEach((b,i)=>b.onclick=()=>{range.value=100-50*i;split()})
update()
split()
</script></html>`)
