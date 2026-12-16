import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {waveTwo,yardShips,navalRegister,auxiliaryDecks} from '../../naval-register.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir=(process.env.FLEET_MODELS||'../atlantic12/models')+'/'
writeFileSync('register.json',JSON.stringify(navalRegister,null,2))
const others=yardShips.filter(v=>!auxiliaryDecks.includes(v))
const order=[...auxiliaryDecks,...others.filter(v=>v.kind==='ship'),...yardShips.filter(v=>v.kind==='sub'),
 ...waveTwo,...navalRegister.filter(v=>!waveTwo.includes(v)&&!yardShips.includes(v))]
if(new Set(order.map(v=>v.model)).size!==96)throw Error('Expected 96 vessels')
const fleet=order.map(v=>{
 const {focus}=JSON.parse(read(dir+v.model+'.motion.json'))
 return {...v,focus,pennant:waveTwo.includes(v),thumb:read('thumbs/'+v.model+'.webp','base64'),
   data:gzipSync(read(dir+'animated/'+v.model+'.glb'),{level:9}).toString('base64')}
})
const js=(await build({absWorkingDir:process.cwd(),entryPoints:['view.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
let page=read('base.html','utf8')
for(const [family,name,weight] of [['libre-franklin','Sans',500],['ibm-plex-mono','Mono',400],['libre-baskerville','Baskerville',400]]){
 const dir='../../node_modules/@fontsource/'+family
 page=page.replace('/*fonts*/','@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+read(dir+'/files/'+family+'-latin-'+weight+'-normal.woff2','base64')+')}/*fonts*/')
 page+='<!--\n'+read(dir+'/LICENSE')+'-->\n'
}
writeFileSync('Viewer.html',page+'<!--\n'+read('../../node_modules/three/LICENSE')+'--><script>const fleet='+JSON.stringify(fleet)+';'+js.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
