import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {waveTwo,navalRegister} from '../../naval-register.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir=(process.env.FLEET_MODELS||'../atlantic12/models')+'/'
writeFileSync('register.json',JSON.stringify(navalRegister,null,2))
// Start each new study beside its visual comparison. Keep years contiguous
// so filtering and the era headings agree even when a batch spans two eras.
const periods=[1987,1917,1944,1943]
const pairs=['kortenaer','bremen','nacken','vastergotland','stockholm','norrkoping','atle','helsinki','turunmaa','pohjanmaa','wodnik','p206f','parchim','koni','kondor','frosch','polnocny','piast','tarantul','osa','nanuchka','zhuk','stenka','turya','kaiser','sliva','belo','coutinho','cacine','gabriel','clemenceau','slava','ouragan','estienne','descubierta','sierra','akula','castle','island','hunt','hvid','agdlek','tourville','leygues','jeanne','durance','daphne','agosta','rubis','redoutable','skram','juel','wielingen','hamburg','zuiderkruis','iroquois','annapolis','stlaurent','restigouche','protecteur','tromp','suffren','fearless','kobben','type206','zwaardvis','whidbey','newport','narvik','nordkapp','cavour','courbet','tegetthoff','enterprise','essex','yamato','fletcher','blackswan','river','bogue','u175','viic']
const rank=v=>pairs.includes(v.model)?pairs.indexOf(v.model):pairs.length
const order=[...navalRegister].sort((a,b)=>periods.indexOf(a.year)-periods.indexOf(b.year)||rank(a)-rank(b))
if(order.length!==navalRegister.length||new Set(order.map(v=>v.model)).size!==order.length)throw Error('Incomplete or duplicate roster')
const fleet=order.map(v=>{
 const {focus}=JSON.parse(read(dir+v.model+'.motion.json'))
 return {...v,focus,pennant:waveTwo.includes(v),thumb:read('thumbs/'+v.model+'.webp','base64'),
   data:gzipSync(read(dir+'animated/'+v.model+'.glb'),{level:9}).toString('base64')}
})
const js=(await build({absWorkingDir:process.cwd(),entryPoints:['view.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
let page=read('base.html','utf8').replace('{{count}}',fleet.length)
for(const [family,name,weight] of [['libre-franklin','Sans',500],['ibm-plex-mono','Mono',400],['libre-baskerville','Baskerville',400]]){
 const dir='../../node_modules/@fontsource/'+family
 page=page.replace('/*fonts*/','@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+read(dir+'/files/'+family+'-latin-'+weight+'-normal.woff2','base64')+')}/*fonts*/')
 page+='<!--\n'+read(dir+'/LICENSE')+'-->\n'
}
writeFileSync('Viewer.html',page+'<!--\n'+read('../../node_modules/three/LICENSE')+'--><script>const fleet='+JSON.stringify(fleet)+';'+js.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
