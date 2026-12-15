import {build} from 'esbuild'
import {mkdirSync,existsSync,readFileSync as read,writeFileSync as write} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'

const animals=process.argv.includes('--fauna')?['dolphin','seal','medusa','wolffish','lobster']:[]
const dir=animals.length?'results/fauna/':'results/shelf/',src='tools/shelf/'
mkdirSync(dir,{recursive:true})
const ids=['asteria','mistral','columns','ledge','shingle','plumose','urchins','seapens','skate','dogfish']
const reused=['kelp','cod','herring','fan','anemone','basalt']
if(process.argv.includes('--blender')){
 for(const file of ['asteria','wreck','ridges','colonies','skate']){
  execFileSync('blender',['-t','2','-b','--factory-startup','--python-exit-code','1','-P','models/shelf/'+file+'.py'],{stdio:'inherit'})
 }
}
if(process.argv.includes('--blender'))for(const id of animals){
 execFileSync('blender',['-t','2','-b','--factory-startup','--python-exit-code','1','-P','models/fauna/'+id+'.py'],{stdio:'inherit'})
}
const data={},manifest=[]
for(const id of [...ids,...reused,...animals]){
 const series=animals.includes(id)?'fauna':ids.includes(id)?'shelf':'atlantic'
 const path='results/'+series+'/'+id+'.glb'
 if(process.argv.includes('--partial')&&!existsSync(path))continue
 const file=read(path)
 const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
 const primitives=doc.nodes.filter(n=>n.mesh!==undefined).flatMap(n=>doc.meshes[n.mesh].primitives)
 const tris=primitives.reduce((n,p)=>n+doc.accessors[p.indices??p.attributes.POSITION].count/3,0)
 if(!primitives.length||primitives.some(p=>p.attributes.TEXCOORD_0==null||p.attributes.NORMAL==null))throw Error('Missing attributes on '+id)
 manifest.push({id,series,tris,draws:primitives.length,clips:doc.animations?.map(a=>a.name)||[],bytes:file.length,sha256:createHash('sha256').update(file).digest('hex')})
 data[id]=gzipSync(file).toString('base64')
}
const code=await build({entryPoints:[src+'dive.js'],bundle:true,minify:true,write:false,legalComments:'inline'})
const page=read(src+'dive.html','utf8').replace('DIVE_DATA',()=>JSON.stringify(data)).replace('DIVE_CODE',()=>code.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('LICENSES',()=>read('node_modules/three/LICENSE','utf8')+'\n'+read('tools/atlantic/fflate.txt','utf8'))
write(dir+'manifest.json',JSON.stringify(manifest,null,2)+'\n')
write(dir+'Shelf-Dive.html',page)
console.log(manifest.length,'models',page.length,'bytes')
if(process.env.GAME){
 const game=read(process.env.GAME,'utf8')
 const embed=read(src+'launch.js','utf8').replace('EXPEDITION',()=>JSON.stringify(page).replaceAll('<','\\u003c'))
 if(!game.includes('</body>'))throw Error('Expected a standalone game')
 write(dir+'Abyss-Shelf.html',game.replace('</body>',()=>'<script>'+embed+'</script></body>'))
}
