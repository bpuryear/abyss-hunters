// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/angle95')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step,order},{respond},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','combat-watch.js','single-check.js'].map(load))
const state=startEncounter(1987,false,0,true,'ocean')
for(let n=0;n<825;n++){
  if(n===795){order(state,'patch');respond(state)}
  step(state);respond(state)
}
order(state,'pump')
const raw=encodeBattle(state,[[0,'ocean',0],[795,'patch',null],[825,'pump',null]])
assert.equal(decodeBattle(raw).state.time,825)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
for(const [width,height] of [[1024,600]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async act=>{
    const el=p.locator('[data-act='+act+']:visible').last()
    const r=await el.boundingBox()
    assert.ok(r,'No '+act)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  await click('continueBattle')
  const tick=ms=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  await key('Shift+d')
  const canvas=p.locator('#damageSheet[data-ready=true][data-deck=support] canvas')
  await canvas.waitFor({state:'attached'})
  const pressed=()=>p.locator('[data-room][aria-pressed=true]').getAttribute('data-room')
  async function snap(label,i){
    await tick(80)
    const data=await p.evaluate(i=>{
      const sheet=document.querySelector('#damageSheet')
      const pos=parseFloat(sheet.style.getPropertyValue('--station'+i))
      const rooms=[...sheet.querySelectorAll('.roomBar button')].map(button=>{
        const r=button.getBoundingClientRect(),outside=[]
        const texts=document.createTreeWalker(button,NodeFilter.SHOW_TEXT)
        while(texts.nextNode()){
          const range=document.createRange()
          range.selectNodeContents(texts.currentNode)
          for(const t of range.getClientRects()){
            if(t.left<r.left-1||t.right>r.right+1||t.top<r.top-1||t.bottom>r.bottom+1)outside.push(texts.currentNode.nodeValue)
          }
        }
        return {text:button.innerText,outside,visible:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}
      })
      const panel=sheet.closest('dialog')
      const overflow=panel.scrollHeight-panel.clientHeight
      const pumpLines=[...sheet.querySelectorAll('.pumpPanel button')].map(b=>b.clientHeight)
      return {rooms,pos,overflow,pumpLines,time:document.getElementById('clock').textContent}
    },i)
    console.log(label,data)
    summary.steps.push({label,...data})
    await p.screenshot({path:out+'/'+label+'.png'})
    assert.match(data.time,/^13:45/)
    assert.equal(data.rooms.length,3)
    assert.ok(data.overflow<=1)
    assert.ok(data.pumpLines.every(h=>h<=30))
    for(const room of data.rooms){
      assert.ok(room.visible,room.text)
      assert.deepEqual(room.outside,[])
    }
    assert.ok(data.pos>0&&data.pos<100)
    assert.equal(await pressed(),String(i))
    return data.pos
  }
  for(const [i,name] of [[0,'workshop'],[2,'stores']]){
    const button=p.locator('[data-room="'+i+'"]')
    assert.ok(await button.isEnabled())
    const r=await button.boundingBox()
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    const start=await snap(name,i)
    const rect=await canvas.boundingBox()
    const x=rect.x+rect.width*start/100,y=rect.y+rect.height/2
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+(i===0?100:-100),y+25,{steps:4})
    await p.mouse.up()
    const pos=await snap(name+'-drag',i)
    await p.mouse.click(rect.x+rect.width*pos/100,y)
    await tick(80)
    assert.equal(await pressed(),'-1')
    summary.steps.at(-1).cleared=true
  }
  await p.close()
}
assert.deepEqual(summary.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(summary,null,2))
  await b.close()
}
