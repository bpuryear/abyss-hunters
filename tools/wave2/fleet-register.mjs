// Create next to Fleet.html after fleet-lab-check.mjs --plates.
import {readFile,writeFile} from 'node:fs/promises'
import {navalRegister} from '../../naval-register.js'

const dir=process.argv[2]??'fleet-review/plates'
const plates=JSON.parse(await readFile(dir+'/index.json','utf8'))
const ships=new Map(navalRegister.map(s=>[s.model,s]))
const ids=[...new Set(plates.map(p=>p.id))]
const groups=[]
for(const id of ids){
  const u=ships.get(id),cards=[]
  for(const [i,{file,label}] of plates.filter(p=>p.id===id).entries()){
    const data=await readFile(dir+'/'+file,'base64')
    cards.push(`<a href="Fleet.html#${id}/${i+1}"><img width="320" height="205" loading="lazy" alt="" src="data:image/jpeg;base64,${data}"><span>${label}</span></a>`)
  }
  groups.push(`<section id="${id}"><h2>${u.name} <small>${u.year} · ${u.nation} · ${u.role}</small></h2><div>${cards.join('')}</div></section>`)
}
await writeFile(process.argv[3]??'DeckRegister.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>PROJECT ABYSS · Deck register</title>
<style>
body{background:#0c1b24;color:#e4ecee;margin:3vw;font:15px system-ui,sans-serif}
main{max-width:1336px;margin:auto}
small,p{color:#a9c8d2;font:13px monospace}p{font:16px/1.5 system-ui,sans-serif;max-width:72ch}
b{color:#ffc16f;letter-spacing:.2em}h1{font-size:42px;margin:6px 0;letter-spacing:-.04em}h2{margin-top:2em}
div{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(265px,100%),1fr));gap:14px}
div a{display:block;margin:0;background:#1a3443;max-width:340px;text-decoration:none;color:#eef7f9}
div a:hover,div a:focus{outline:2px solid #ffc16f}
img{width:100%;height:auto;display:block}span{display:block;padding:8px 10px}
small{white-space:nowrap}a{display:inline-block;color:#a4dcd8;margin:3px 10px 4px 0}nav{position:sticky;top:0;float:right;background:#0c1b24;padding:6px}
</style><main id="top"><nav><a href="#top">Index ↑</a></nav><b>PROJECT ABYSS</b><h1>Deck register</h1>
<p>Select any of ${plates.length} positions across ${ids.length} ships to inspect it in <a href="Fleet.html">Fleet Lab</a>. Keep both files in the same folder. Labels describe the modeled fittings. Individual refits varied.</p>
${ids.map(id=>`<a href="#${id}">${ships.get(id).name}</a>`).join(' ')}
${groups.join('')}</main></html>`)
