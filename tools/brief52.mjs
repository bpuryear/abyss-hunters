import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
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
await p.screenshot({path:file("../docs/evidence/core52/"+name+'.png')})
}
await shot('title')
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await shot('open')
await click('brief')
await shot('orders')
const close=p.locator('#panel.battleBrief > [data-act=close]')
if(!await close.evaluate(el=>{
  const r=el.getBoundingClientRect()
  return r.bottom<=innerHeight && r.top>=0 && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
}))throw Error('Brief exit obscured')
const r=await close.boundingBox()
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
if(await p.isVisible('#panel'))throw Error('Still open')
await click('fold')
await shot('compact')
if(summary.errors.length)throw Error(summary.errors.join())
}finally{
await writeFile(file('../docs/evidence/core52/brief.json'),JSON.stringify(summary,null,2)+'\n')
await b.close()
}
