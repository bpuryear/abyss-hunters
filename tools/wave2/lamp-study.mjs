// node tools/wave2/lamp-study.mjs Inspect.html
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {Raycaster,Vector3} from 'three'
import hulls from '../../models/naval.json' with {type:'json'}
import {navalModel} from '../../models/naval.js'
import {signalLights} from '../../models/signal-light.js'

const selected={},lengths={}
const names={tribal:'Tribal',river:'River',z36:'Type 1936A',flower:'Flower'}
const hz=12
// Bake a conservative fade for the short mist effect. Probe the centre
// and rim against the animated hull, starting beyond the shutter bolts.
// Keep all raycasts out of the game and the interactive render loop.
for(const model in names){
  selected[model]=hulls[model]
  const ship=navalModel({model}),display=signalLights()
  display(ship)
  const ray=new Raycaster(),lenses=ship.getObjectsByProperty('name','Signal lens')
  lengths[model]=lenses.map(()=>[])
  for(let frame=0;frame<12*hz;frame++){
    ship.userData.animateDeck(frame/hz,0,false,true,false)
    display(ship)
    ship.updateMatrixWorld()
    for(const [i,lens] of lenses.entries()){
      let reach=10
      for(let k=-1;k<8;k++){
        const a=k*Math.PI/4,x=k<0?0:Math.cos(a),y=k<0?0:Math.sin(a)
        ray.ray.origin.set(.315*x,.315*y,.145).applyMatrix4(lens.matrixWorld)
        ray.ray.direction.set(.033*x,.033*y,1).transformDirection(lens.matrixWorld)
        ray.far=reach
        const [hit]=ray.intersectObject(ship.children[0],false)
        if(hit)reach=hit.distance
      }
      lengths[model][i].push(Math.floor(100*reach)/100)
    }
  }
  console.log(model,lengths[model].map(a=>[Math.min(...a),Math.max(...a)]))
}
const {outputFiles}=await build({bundle:true,write:false,minify:true,
  entryPoints:['tools/wave2/lamp-view.js'],
  define:{MIST_TABLE:JSON.stringify({hz,lengths})},
  plugins:[{name:'study',setup(p){
    p.onLoad({filter:/[/\\]models[/\\]naval\.json$/},()=>({loader:'json',contents:JSON.stringify(selected)}))
  }}]})
const license=await readFile('node_modules/three/LICENSE','utf8')
await writeFile(process.argv[2],`<!doctype html><html lang=en><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<title>ABYSS · Signal lamps · 1943</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#08141c;color:#e5eeee;font:15px system-ui;display:flex;height:100dvh;flex-direction:column}
header,footer{padding:14px 3vw;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
strong{letter-spacing:.15em;font-size:14px;margin-right:auto}
span,output{color:#f0cb8a}
canvas{display:block;flex:1;width:100%;min-height:0}
button,select{background:#192f39;color:inherit;border:1px solid #445f6a;border-radius:4px;padding:9px 11px;font:inherit;cursor:pointer}
#play{background:#edcb91;color:#0b2029;width:76px}
input{flex:1;min-width:62px;accent-color:#edcb91}
output{font:14px monospace;width:62px}
small{color:#b5c7d2}
@media(max-width:790px){strong{width:100%}header,footer{padding:10px;gap:6px}button,select{font-size:13px;padding:8px}small{display:none}}
</style>
<header><strong>ABYSS &nbsp; <span>SIGNAL LAMPS · 1943</span></strong>
<select id=ship aria-label="Ship and station">${Object.entries(names).map(([id,n])=>id==='flower'?
 '<option value="flower-0">Flower · Port</option><option value="flower-1">Flower · Starboard</option>':
 '<option value="'+id+'-0">'+n+'</option>').join('')}</select>
<select id=sky aria-label="Light"><option>Blue hour</option><option>Day</option></select>
<button id=lamp aria-pressed=true>Lamp on</button><button id=home>Recenter</button></header>
<canvas id=view aria-label="Orbit the signal lamp"></canvas>
<footer><button id=play>Play</button><input id=clock aria-label="Sweep time" type=range min=0 max=12 step=.01 value=3.5>
<output id=read>3.50 s</output><small>Drag to orbit · Scroll to zoom</small></footer>
<script>${outputFiles[0].text}</script><!--${license}--></html>`)
