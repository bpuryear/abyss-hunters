// node tools/wave2/fleet-lab.mjs Fleet.html
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const [template,license,{outputFiles}]=await Promise.all([
  readFile('tools/wave2/fleet-lab.html','utf8'),
  readFile('node_modules/three/LICENSE','utf8'),
  build({entryPoints:['tools/wave2/fleet-view.js'],bundle:true,write:false,minify:true})
])
const code=outputFiles[0].text
const fingerprint=createHash('sha256').update(template).update(code).digest('hex')
await writeFile(process.argv[2]??'Fleet.html',template
  .replace('FINGERPRINT',fingerprint)
  .replace('<!--bundle-->',()=>`<script>${code}</script><!--${license}-->`))
