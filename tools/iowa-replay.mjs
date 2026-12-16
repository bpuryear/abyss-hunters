// node tools/iowa-replay.mjs /tmp/Iowa.html
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

const {outputFiles:[script]}=await build({
  entryPoints:['tools/iowa-replay.js'],bundle:true,minify:true,write:false
})
const html=await readFile('tools/iowa-replay.html','utf8')
const licenses=await Promise.all(['node_modules/three/LICENSE','public/licenses/fflate.txt']
  .map(path=>readFile(path,'utf8')))
await writeFile(process.argv[2]||'Iowa.html',html
  .replace('<!-- licenses -->',()=>'<pre hidden>'+licenses.join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>')
  .replace('<!-- replay -->',()=>'<script>'+script.text.replaceAll(/<\/script/gi,'<\\/script')+'</script>'))
