import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
const p=await b.newPage()
const file=readFileSync(process.argv[2]||'dist/Abyss.html','utf8')
await p.setContent(file.slice(0,file.indexOf('</head>')).replace(/<script.*?<\/script>/gs,'')+'</head><body><dialog id=panel></dialog></body>')
const all=[]
for (const width of [1440,1920]){
 await p.setViewportSize({width,height:width===1440?900:1080})
 for(const action of ['Back to helm · Paused','Resume at helm','Resume at helm · 32×','Resume to next event','Back to comparison'])for(const deck of ['main','support'])for(const job of ['Crew ready','Drive repair · 60s','Patching drive · 30s']){
 const report=await p.evaluate(async({action,deck,job})=>{
 const el=document.querySelector('#panel')
 el.innerHTML='<h2>Damage control</h2><section id="damageSheet" data-deck="'+deck+'"><div class="sheetLine"><strong>Sable · 06:54</strong><span>'+(deck==='main'?'':'Main crew · ')+job+'</span><span>2 kits left</span><span>Boat water 16% · rising</span></div><div class="cutawayScene"></div><div class="lens"><button>Main deck</button></div><button class="sheetClock">Run 1×</button></section><button data-act=close>'+action+'</button>'
 if(!el.open)el.showModal()
 await document.fonts.ready
 const box=sel=>el.querySelector(sel).getBoundingClientRect()
 return {gap:box('[data-act=close]').left-box('.sheetLine span:last-child').right,titleGap:box('.sheetLine').left-box('h2').right,clock:box('.sheetClock').top-box('.cutawayScene').top,closeHit:el.querySelector('[data-act=close]').contains(document.elementFromPoint(box('[data-act=close]').x+20,box('[data-act=close]').y+10))}
 },{action,deck,job})
 all.push({width,action,deck,job,...report})
 }
}
console.log(JSON.stringify(all,null,2))
await b.close()
if(all.some(t=>t.gap<0||t.titleGap<0||!t.closeHit||t.clock!==6))throw Error('Damage header collision')
