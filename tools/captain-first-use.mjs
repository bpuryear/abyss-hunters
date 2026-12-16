// WIDTH=1440 SCALE=120 OUT=results/first-use node tools/captain-first-use.mjs
// Send a JSON list of inputs per line, then "done". Use only fresh output directories.
// REPLAY=<prior report.json> replays every input and checks saved bytes after each step.
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const replay=process.env.REPLAY?JSON.parse(await readFile(process.env.REPLAY)):null
const out=process.env.OUT??'results/first-use'
const width=Number(replay?.width??process.env.WIDTH??1440),height=width===1440?900:1080
const scale=Number(replay?.scale??process.env.SCALE??(width===1440?120:100))
const body=await readFile(process.env.BUILD??'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const url='http://localhost/play'
// With --compare, hold the original inputs and save hashes fixed across builds.
const compare=process.argv.includes('--compare')
if(compare)assert.ok(replay,'--compare needs a REPLAY trace')
if(replay&&!compare)assert.equal(hash(body),replay.sha256,'Use the recorded offline build')
await mkdir(out)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={width,height,scale,sha256:hash(body),browser:browser.version(),errors:[],slots:{},steps:[]}
const input=replay?replay.steps.slice(1).map(step=>JSON.stringify(step.actions)):
  createInterface({input:process.stdin,terminal:false})
try{
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  async function capture(actions){
    const name=String(report.steps.length).padStart(3,'0')+'.jpg'
    const raw=await p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    const slot=raw?hash(raw):null
    if(raw)report.slots[slot]=raw
    const file=out+'/'+name
    if(compare){
      const review=p.locator('#panel[open] #passageReview')
      if(await review.count()){
        const info=await review.evaluate(el=>{
          const timer=document.querySelector('#top [data-act=pause]')
          return {header:el.querySelector('header').innerText,
            status:getComputedStyle(timer,'::after').content,
            booking:el.querySelector('.portTerms span')?.innerText,
            overflow:el.scrollWidth-el.clientWidth}
        })
        console.log(name,info)
        assert.equal(info.status,'"Paused"')
        assert.match(info.header,/UTC.*\nElapsed mm:ss/)
        if(info.booking)assert.match(info.booking,/ UTC/)
        assert.equal(info.overflow,0)
      }
    }
    await p.screenshot({path:file,quality:88})
    if(replay)assert.equal(slot,replay.steps[report.steps.length].slot,'Saved campaign differs at '+name)
    report.steps.push({name,actions,slot})
    await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
    console.log(file)
  }
  await capture([])
  for await(const line of input){
    if(line.trim()==='done')break
    let actions
    try{actions=JSON.parse(line)}catch{console.log('Expected a JSON list');continue}
    for(const a of actions){
      if(a==='reload'){await p.reload();await p.clock.fastForward(100)}
      else if(typeof a==='string')await p.keyboard.press(a)
      else if(Array.isArray(a))await p.mouse.click(...a)
      else if(a.text)await p.keyboard.insertText(a.text)
      else if(a.hover)await p.mouse.move(...a.hover)
      else if(a.wheel)await p.mouse.wheel(0,a.wheel)
      else if(a.wait)for(let i=0;i<a.wait;i++)await p.clock.fastForward(1000)
      else throw Error('Unknown action')
    }
    await capture(actions)
  }
  assert.deepEqual(report.errors,[])
  if(replay)assert.equal(report.steps.length,replay.steps.length)
}finally{await browser.close()}
