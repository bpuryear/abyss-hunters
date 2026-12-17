// Bundle the same application as a single local file for offline play.
import { build } from 'esbuild'
import { readFile,writeFile,mkdir } from 'node:fs/promises'
// Optional playable checkpoint. Restore in memory without replacing a browser save.
const hold=process.argv.includes('--hold')
let entry={entryPoints:['main.js']}
if(hold){
  const raw=await readFile('docs/evidence/core86/hold.txt','utf8')
  const source=await readFile('main.js','utf8')
  entry={stdin:{sourcefile:'main.js',resolveDir:process.cwd(),contents:source+`
    import {decodeBattle} from './single-check.js'
    const drillSlot=decodeBattle(${JSON.stringify(raw)})
    sound??=createSound()
    start(drillSlot.state,drillSlot)
    actions.switchLane()
  `}}
}
const {outputFiles}=await build({...entry,bundle:true,format:'iife',outdir:'dist',write:false,minify:true,
  loader:{'.woff':'dataurl','.woff2':'dataurl'},external:['/atlantic.png']})
const file=ext=>outputFiles.find(f=>f.path.endsWith(ext)).text
const art=await readFile('public/atlantic.png','base64')
const css=file('.css').replace('/atlantic.png','data:image/png;base64,'+art)
if(css.includes('/atlantic.png'))throw Error('Unbundled title art')
const js=file('.js').replaceAll(/<\/script/gi,'<\\/script')
const licenses=await Promise.all(['three','lucide','@fontsource/barlow-condensed','@fontsource/libre-franklin','@fontsource/libre-baskerville','@fontsource/ibm-plex-mono'].map(async name=>
  name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
licenses.push('fflate 0.8.2\n'+await readFile('public/licenses/fflate.txt','utf8'))
const html=(await readFile('index.html','utf8')).replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/main.js"></script>',()=>'<script>'+js+'</script>')
  .replace('</body>',()=>'<pre hidden>'+licenses.join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></body>')
await mkdir('dist',{recursive:true})
await writeFile(hold?'dist/Hold.html':'dist/Abyss.html',html)
