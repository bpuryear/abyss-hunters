// Bundle the same application as a single local file for offline play.
import { build } from 'esbuild'
import { readFile,writeFile,mkdir } from 'node:fs/promises'
const {outputFiles}=await build({entryPoints:['main.js'],bundle:true,format:'iife',outdir:'dist',write:false,minify:true,
  loader:{'.woff':'dataurl','.woff2':'dataurl'},external:['/atlantic.png']})
const file=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text
const art=await readFile('public/atlantic.png','base64')
const css=file('.css').replace('/atlantic.png','data:image/png;base64,'+art)
if(css.includes('/atlantic.png'))throw Error('Unbundled title art')
const js=file('.js').replaceAll(/<\/script/gi,'<\\/script')
const licenses=await Promise.all(['three','lucide','@fontsource/libre-franklin','@fontsource/libre-baskerville','@fontsource/ibm-plex-mono'].map(async name=>
  name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
const html=(await readFile('index.html','utf8')).replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/main.js"></script>',()=>'<script>'+js+'</script>')
  .replace('</body>',()=>'<pre hidden>'+licenses.join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></body>')
await mkdir('dist',{recursive:true})
await writeFile('dist/Abyss.html',html)
