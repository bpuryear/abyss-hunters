import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const out=process.env.OUT||file("../docs/evidence/core62/after/")
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:["--disable-accelerated-2d-canvas",'--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text().slice(0,500))})
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const shot=async name=>{
await p.mouse.move(1,1)
await tick(40)
const ui=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,visibleButtons:[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&(!document.querySelector('dialog[open]')||x.closest('dialog'))).map(x=>x.innerText||x.title)}))
summary.steps.push({name,...ui})
console.log(name,ui.clock,ui.visibleButtons.length)
await p.screenshot({path:out+"/"+name+".png"})
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await tick(80)
await shot('external')
await key('p')
for(const pose of ['low','bow','beam','quarter']){
  await p.selectOption('#orbit',pose)
  await tick(100)
  await shot(pose)
}
await key('p')
await key('Space')
for(let i=0;i<10;i++)await tick(200)
await key('Space')
await shot('sailing')
assert.ok((await p.innerText('#clock')).slice(0,5)>'00:00')
assert.ok(await p.isVisible('[data-act=pause].active'))
assert.deepEqual(summary.errors,[])
}finally{
 await b.close()
 await writeFile(out+'/hull.json',JSON.stringify(summary,null,2)+'\n')
}
