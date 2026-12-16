// Run with --blender to rebuild the editable originals. GAME supplies the optional host.
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'

const dir='results/pelagic/',src='tools/pelagic/'
mkdirSync(dir,{recursive:true})
const assets={}
for(const id of ['minke','basking','mola','bluefin']){
  if(process.argv.includes('--blender'))execFileSync('blender',['-b','-t','2','--factory-startup','--python-exit-code','1','-P','models/pelagic/'+id+'.py'],{stdio:'inherit'})
  assets[id]=gzipSync(read(dir+id+'.glb')).toString('base64')
}
const {outputFiles}=await build({entryPoints:[src+'survey.js'],bundle:true,minify:true,write:false,legalComments:'inline'})
let html=read(src+'field.html','utf8')
const licenses=['node_modules/three/LICENSE','public/licenses/fflate.txt']
for(const [key,font] of Object.entries({MONO:'ibm-plex-mono',TITLE:'libre-baskerville',SANS:'libre-franklin'})){
  const base='node_modules/@fontsource/'+font+'/'
  licenses.push(base+'LICENSE')
  html=html.replace('FONT_'+key,()=>read(base+'files/'+font+'-latin-400-normal.woff2').toString('base64'))
}
html=html.replace('SURVEY_DATA',()=>JSON.stringify(assets))
  .replace('SURVEY_CODE',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('LICENSES',()=>licenses.map(f=>read(f,'utf8')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;'))
write(dir+'Survey.html',html)
console.log('Survey.html',Buffer.byteLength(html),'bytes')
if(process.env.GAME){
  const main=read(process.env.GAME,'utf8')
  if(!main.includes('</body>')||!main.includes('id="home"'))throw Error('Expected the offline game')
  const code=read(src+'launch.js','utf8').replace('PELAGIC_PAGE',()=>JSON.stringify(html).replaceAll('<','\\u003c'))
  write(dir+'Abyss-Survey.html',main.replace('</body>',()=>'<script>'+code+'</script></body>'))
}
