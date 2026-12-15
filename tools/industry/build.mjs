import {build} from 'esbuild'
import {mkdirSync,writeFileSync as write,readFileSync as read} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {stations,launch,strait,ice} from './run.js'

const polar=process.argv.includes('--ice'),extended=polar||process.argv.includes('--strait')
const dir=polar?'results/ice/':extended?'results/strait/':'results/industry/',src='tools/industry/'
mkdirSync(dir,{recursive:true})
const assets={},manifest=[]
for(const entry of [launch,...stations,...(extended?strait:[]),...(polar?ice:[])]){
  const {id,name}=entry,series=ice.includes(entry)?'ice':strait.includes(entry)?'strait':'industry'
  if(process.argv.includes('--blender'))execFileSync('blender',['-t','2','-b','--factory-startup','--python-exit-code','1','-P','models/'+series+'/'+id+'.py'],{stdio:'inherit'})
  const file=read('results/'+series+'/'+id+'.glb')
  const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  const parts=doc.nodes.filter(n=>n.mesh!=null).flatMap(n=>doc.meshes[n.mesh].primitives)
  const tris=parts.reduce((sum,p)=>sum+doc.accessors[p.indices??p.attributes.POSITION].count/3,0)
  if(!parts.length||parts.some(p=>p.attributes.NORMAL==null||p.attributes.TEXCOORD_0==null)||doc.images?.some(i=>i.uri))throw Error('Inspect '+id)
  manifest.push({name,id,series,tris,parts:parts.length,clips:doc.animations?.map(a=>a.name)||[],bytes:file.length,sha256:createHash('sha256').update(file).digest('hex')})
  assets[id]=gzipSync(file).toString('base64')
}
write(dir+'manifest.json',JSON.stringify(manifest,null,2)+'\n')
const code=await build({entryPoints:[src+'sea.js'],bundle:true,minify:true,write:false,legalComments:'inline'})
const html=read(src+'run.html','utf8').replace('SHIP_DATA',()=>JSON.stringify(assets)).replace('SHIP_CODE',()=>code.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('THREE_LICENSE',()=>read('node_modules/three/LICENSE','utf8')+'\n'+read('tools/atlantic/fflate.txt','utf8'))
write(dir+'Offshore.html',html)
console.log(manifest.map(m=>m.name+' '+m.tris+' tris').join(', '),html.length,'bytes')
if(process.env.GAME){
  const game=read(process.env.GAME,'utf8')
  const embed=read(src+'launch.js','utf8').replace('OFFSHORE_HTML',()=>JSON.stringify(html).replaceAll('<','\\u003c'))
  if(!game.includes('</body>'))throw Error('Expected an Abyss game')
  write(dir+'Abyss-Offshore.html',game.replace('</body>',()=>'<script>'+embed+'</script></body>'))
}
