// BUILD=../Abyss-0.59.0.html OUT=results/frame59 node tools/frame60.mjs
// Use STRICT=1 to fail on pixel or layout regressions after collecting both views.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle} from '../single-check.js'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'docs/evidence/core60')
await mkdir(out,{recursive:true})
const body=await readFile(build)
const state=startEncounter(118,true,0,true,'crossing')
for(let i=0;i<526;i++){step(state);respond(state)}
assert.equal(state.time,526)
const raw=encodeBattle(state,[[0,'crossing',1]])
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:118,time:526,steps:[],issues:[],errors:[]}
const check=(ok,message)=>{if(!ok)summary.issues.push(message)}
async function run(width,height){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async act=>{
    const el=p.locator('[data-act='+act+']:visible').last()
    const r=await el.boundingBox()
    assert.ok(r,act+' missing')
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  const capture=async(label,shot=true)=>{
    const name=width+'-'+label
    await p.mouse.move(1,1)
    await p.clock.fastForward(60)
    const snap=await p.evaluate(async()=>{
      const el=id=>document.getElementById(id)
      const map=el('map'),ctx=map.getContext('2d')
      const bytes=ctx.getImageData(0,0,map.width,map.height).data
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
      const review=document.querySelector('#panel[open] #passageReview')
      const bounds=node=>node.getBoundingClientRect().toJSON()
      const panel=review?bounds(el('panel')):null
      const blocked=review?[...review.querySelectorAll('button')].filter(btn=>{
        const r=bounds(btn)
        return !btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }).map(btn=>btn.innerText):[]
      return {hash,map:bounds(map),panel,blocked,review:review?.innerText,clock:el('clock').innerText,
        helm:el('helm').innerText,folded:el('game').classList.contains('folded'),
        paused:!!document.querySelector('[data-act=pause].active')}
    })
    summary.steps.push({name,...snap})
    if(shot)await p.screenshot({path:resolve(out,name+'.png')})
    check(snap.paused&&snap.clock.startsWith('08:46'),name+' clock changed')
    if(snap.panel){
      const r=snap.panel
      check(r.left>=0&&r.top>=0&&r.right<=width&&r.bottom<=height,name+' panel outside viewport')
      check(snap.map.right<=r.left+.5,name+' panel covers map')
      check(!snap.blocked.length,name+' buttons obscured')
    }
    return snap
  }
  await click('continueBattle')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const opening=await capture('opening')
  let standard
  const compare=async(label,base)=>{
    const reviews=[]
    for(const suffix of ['review','reopen']){
      await click('changeLane')
      const review=await capture(label+'-'+suffix,suffix==='review')
      if(label==='default')standard=review.hash
      if(label==='panned')check(review.hash===standard,width+' frame depends on prior pan')
      check(review.review?.includes('2 min 55 s later'),width+' missing entry delta')
      check(!!review.panel,width+' '+label+' no review')
      check(review.helm===base.helm,width+' '+label+' review changed helm')
      reviews.push(review.hash)
      await p.keyboard.press('Escape')
      const back=await capture(label+'-'+(suffix==='review'?'escape':'escape-again'),suffix==='review')
      check(!back.panel&&back.folded===base.folded,width+' '+label+' panel state changed')
      check(back.helm===base.helm,width+' '+label+' Escape changed helm')
      check(back.hash===base.hash,width+' '+label+' '+suffix+' did not restore chart pixels')
    }
    check(reviews[0]===reviews[1],width+' '+label+' reopened canvas differs')
  }
  await compare('default',opening)
  await click('in')
  const zoom=await capture('zoom',false)
  check(zoom.hash!==opening.hash,width+' zoom had no effect')
  const r=zoom.map
  await p.mouse.move(r.x+r.width*.48,r.y+r.height*.52)
  await p.mouse.down()
  await p.mouse.move(r.x+r.width*.62,r.y+r.height*.60,{steps:5})
  await p.mouse.up()
  const pan=await capture('panned')
  check(pan.hash!==zoom.hash&&pan.helm===opening.helm,width+' pan failed or changed helm')
  await compare('panned',pan)
  await p.keyboard.press('o')
  const folded=await capture('folded')
  check(folded.folded,width+' panel did not fold')
  await compare('folded',folded)
  await p.close()
}
try{
  for(const [w,h] of [[1280,720],[1920,1080]])await run(w,h)
  console.log(summary.sha256,summary.steps.length,'samples',summary.issues,summary.errors)
  if(process.env.STRICT==='1')assert.deepEqual([...summary.issues,...summary.errors],[])
}finally{
  await b.close()
  await writeFile(resolve(out,'frame.json'),JSON.stringify(summary,null,2)+'\n')
}
