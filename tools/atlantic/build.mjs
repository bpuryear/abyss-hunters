import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'

const low=process.argv.includes('--lod')
const crossing=process.argv.includes('--crossing')
if(low&&crossing)throw Error('Select one guide edition')
const dir=crossing?'results/crossing':low?'results/atlantic/lod':'results/atlantic', src='tools/atlantic'
mkdirSync(dir,{recursive:true})
const catalog={
  'Working vessels':[
    ['varda','Varda','Stern trawler'],['eider','Eider','Longliner'],
    ['skerry','Skerry','Geared container coaster'],['lofn','Lofn','Coastal ferry'],
    ['ternholm','Ternholm','Offshore supply vessel']],
  'Coastal marks':[['beacon','Beacon','Skerry light station'],['lantern','Lantern','Weather buoy']],
  'Search & rescue':[['kittiwake','Kittiwake','Twin-engine helicopter'],['puffin','Puffin','Twin turboprop floatplane']],
  'Marine life':[['orca','Killer whale','Orcinus orca'],['cod','Atlantic cod','Gadus morhua'],['herring','Atlantic herring','Clupea harengus']],
  'Seabed':[['kelp','Sugar kelp','Kelp bed'],['anemone','Jewel anemones','Encrusted outcrop'],['fan','Coral garden','Deep-water sea fans'],['basalt','Glacial erratics','Basalt boulders']]
}
if(crossing)catalog.Convoy=[
  ['fjord','Fjord','Geared cargo liner'],['bergen','Bergen','Gantry cargo liner'],['puffin_tug','Puffin','Harbour tug']]
if(crossing&&process.argv.includes('--blender'))for(const ship of ['fjord','bergen','puffin'])
  execFileSync('blender',['-t','2','-b','--factory-startup','--python-exit-code','1','-P','models/crossing/'+ship+'.py'],{stdio:'inherit'})
if(process.argv.includes('--blender'))for(const name of ['fishing','coaster','offshore','air','wildlife','benthos'])
  execFileSync('blender',['-t','2','-b','--factory-startup','--python-exit-code','1','-P','models/atlantic/'+name+'.py'],{stdio:'inherit'})
const assets=[]
for(const [i,[group,rows]] of Object.entries(catalog).entries())for(const [id,name,description] of rows){
  if(low&&i!==0)continue
  const path=(crossing&&group!=='Convoy'?'results/atlantic':dir)+'/'+id+'.glb'
  if(!existsSync(path)&&process.argv.includes('--partial'))continue
  const data=read(path), gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
  const prims=gltf.nodes.filter(n=>n.mesh!=null).flatMap(n=>gltf.meshes[n.mesh].primitives)
  if(data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(8)!==data.length||!prims.length||
    prims.some(p=>p.attributes.TEXCOORD_0==null||(p.mode??4)!==4))throw Error('Inspect geometry or UVs for '+id)
  const triangles=prims.reduce((n,p)=>n+gltf.accessors[p.indices??p.attributes.POSITION].count/3,0)
  const clips=gltf.animations?.map(a=>a.name)||[]
  assets.push({id,name,description,group,zone:['ship','coast','air','life','reef','ship'][i],triangles:Math.round(triangles),primitives:prims.length,
    materials:gltf.materials?.length||0,skins:gltf.skins?.length||0,clips,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),
    blob:gzipSync(data).toString('base64')})
}
write(dir+'/manifest.json',JSON.stringify(assets.map(({blob,...x})=>x),null,2)+'\n')
const js=await build({entryPoints:[src+'/viewer.js'],bundle:true,minify:true,write:false,legalComments:'inline'})
const html=read(src+'/field.html','utf8').replace('ASSET_DATA',()=>JSON.stringify(assets))
  .replace('VIEW_JS',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('LICENSES',()=>read('node_modules/three/LICENSE','utf8')+'\n'+read('tools/atlantic/fflate.txt','utf8'))
write(dir+'/Atlantic-Field-Guide.html',html)
console.log(assets.length,'assets',html.length,'bytes')
if(process.env.GAME){
  const game=read(process.env.GAME,'utf8')
  const embed=read(src+'/embed.js','utf8').replace('FIELD_GUIDE',()=>JSON.stringify(html).replaceAll('<','\\u003c'))
  if(!game.includes('</body>'))throw Error('No closing body in standalone game')
  write(dir+'/Abyss-Atlantic.html',game.replace('</body>',()=>'<script>'+embed+'</script></body>'))
}
