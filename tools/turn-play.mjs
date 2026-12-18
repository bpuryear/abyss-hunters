import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/turn-play',url='http://localhost/play'
const html=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const pairs=JSON.parse(await readFile(process.env.PAIRS||'results/turn/pairs.json','utf8'))
const early=process.argv.includes('--early')||pairs[0]?.time===607
const expected=[7,8].flatMap(seed=>(early?[114,116]:[114,115,116]).concat(seed===7?[117]:[])
  .map(version=>[seed,version,early?(seed===7?607:673):(seed===7?6542:6548)]))
assert.deepEqual(pairs.map(({seed,version,time})=>[seed,version,time]),expected)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={sha256:hash(html),browser:browser.version(),runs:[],errors:[]}

async function play({seed,version,time,before,after},keyboard){
  const width=keyboard?1440:1920,height=keyboard?900:1080,scale=keyboard?120:100
  const name=[seed,version,time,keyboard?'keyboard':'pointer'].join('-')
  const row={name,seed,version,time,width,height,scale,before:hash(before)}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:before},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const use=q=>keyboard?p.locator(q+':visible').press('Enter'):p.locator(q+':visible').click()
  const press=k=>p.keyboard.press(k)
  const raw=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function chart(t){
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    assert.equal(await p.innerText('#clock'),clock(t))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.ok(!await p.isVisible('#allLog'))
    assert.match(await p.innerText('#helm .helmIdentity'),/^Sable · Manual$/i)
  }
  async function watch(){
    await press('k')
    await p.waitForSelector('#allLog:visible')
    const lines=await p.locator('#allLog [data-time]').allTextContents()
    assert.ok(lines.length)
    assert.doesNotMatch(lines.join('\n'),/Petrel requested cover|sail for Petrel|joined Petrel/i)
    await press('Escape')
    return lines
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await chart(time-1)
    await use('[data-act=pause]')
    await p.clock.fastForward(1000)
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    await chart(time)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    row.watch=await watch()
    const baseline=report.runs.find(r=>r.seed===seed&&r.version===114&&r.width===width)
    assert.deepEqual(row.watch,baseline.watch)
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    assert.equal(await raw(),after)
    row.after=hash(after)
    await p.reload()
    await use('#continueCareer')
    await chart(time)
    assert.deepEqual(await watch(),row.watch)
    assert.equal(await raw(),after)
    row.restored=true
    row.helm={}
    for(const id of ['headingEdit','speedEdit','depthEdit']){
      const button=p.locator('#'+id)
      await use('#'+id)
      assert.equal(await button.getAttribute('aria-expanded'),'true')
      await press('Escape')
      assert.equal(await button.getAttribute('aria-expanded'),'false')
      row.helm[id]=await button.boundingBox()
    }
    await chart(time)
    console.log(name,row.watch.length,'reports')
  }catch(e){
    await p.screenshot({path:out+'/'+name+'-failure.jpg'})
    throw e
  }finally{await p.close()}
}
try{
  for(const pair of pairs)for(const keyboard of [true,false])await play(pair,keyboard)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
