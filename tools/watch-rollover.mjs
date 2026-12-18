// Compare the same six orders across Puffin's 240:00 departure.
// BUILD=/tmp/old-watch.html OUT=/tmp/roll-prior node tools/watch-rollover.mjs --baseline
// OUT=/tmp/roll-after node tools/watch-rollover.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||(baseline?'/tmp/roll-prior':'/tmp/roll-after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const hash=value=>createHash('sha256').update(value).digest('hex')
const orders=[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar'],[12,'select','C05'],
  [12,'prepare','heavy'],[36,'fire',null],[72,'speed',0]]
// Unmodified saveWar checksums pin the original journal and simulation.
const saves=[[14399,310633599,1248322354],[14400,1550154346,1728225582]]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:hash(body),runs:[],errors:[],passed:false}
async function play(width,height,scale,time,checksum,check){
  const log=JSON.stringify([110,7,time,orders,checksum])
  const raw=JSON.stringify({career:{version:2,name:'Ames',seed:7},journal:[{mission:'raider',log}],check})
  const run={width,height,scale,time,journal:hash(raw)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const focused=el=>el.evaluate(node=>node===document.activeElement&&node.matches(':focus-visible'))
  const chart=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    rate:document.querySelector('[data-rate].active')?.dataset.rate,
    helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    exterior:document.querySelector('#game').classList.contains('exterior')
  }))
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+time+'-'+stage+'.jpg',quality:90,animations:'disabled'})
  await p.goto(url)
  await p.locator('#continueCareer').press('Enter')
  await p.waitForSelector('#game.patrolShell #map:visible')
  run.before=await chart()
  assert.equal(run.before.clock,clock(time))
  assert.ok(run.before.paused&&!run.before.exterior)
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  const opener=p.locator('[data-act=log]:visible,[data-act=watchHistory]:visible').first()
  await opener.focus()
  await press('k')
  await p.waitForSelector('#allLog:visible')
  assert.ok(await focused(p.locator('#logClock')))
  const rows=p.locator('#allLog [data-time]:visible')
  const read=()=>rows.evaluateAll(list=>list.map(el=>[Number(el.dataset.time),el.innerText,el.getAttribute('aria-label')]))
  const original=await read()
  assert.equal(original.some(([at,line])=>at===14400&&line.includes('Puffin')),time===14400)
  await press('/')
  const search=p.locator('#reportSearch')
  assert.ok(await focused(search))
  await p.keyboard.type('Kelda')
  run.filtered=await read()
  const present=!baseline||time===14399
  assert.deepEqual(run.filtered.map(([t])=>t),baseline?(present?[192,72,12]:[192,12]):[192,72,36,36,12])
  if(!baseline){
    assert.equal(run.filtered[0][1],'Kelda · Sonar report expired (issued 00:12)')
    // At laptop scale the captain can see the original report beside its expiry
    // without scrolling. Allow the larger desktop text to wrap.
    if(width===1440){
      run.textClearance=await rows.last().evaluate(row=>{
        const text=document.createRange()
        text.selectNodeContents(row)
        return row.parentElement.getBoundingClientRect().bottom-text.getBoundingClientRect().bottom
      })
      // Allow subpixel rounding of the font box at 120% scale.
      assert.ok(run.textClearance>-1,'Original report clipped by '+(-run.textClearance)+' px')
    }
    const columns=await rows.evaluateAll(list=>list.map(el=>{
      const text=document.createRange()
      text.selectNodeContents(el)
      return {left:text.getBoundingClientRect().left,sequence:el.dataset.sequence}
    }))
    assert.equal(new Set(columns.map(row=>row.left)).size,1)
    assert.deepEqual(columns.slice(2,4).map(row=>row.sequence),['2/2','1/2'])
    assert.match(run.filtered[2][1],/Heavy torpedo launched · Kelda/)
    assert.match(run.filtered[3][1],/heavy torpedo ready/)
  }
  assert.ok(run.filtered.every(([,line,label])=>label.includes(line)))
  await shot('search')
  await press('Enter')
  assert.ok(await focused(rows.first()))
  assert.equal(await p.inputValue('#logClock'),'192')
  if(present){
    const hit=rows.nth(1)
    assert.match(run.filtered[1][1],/Kelda · Confirmed sunk/)
    await press('Tab')
    assert.ok(await focused(hit))
    await press('Space')
    assert.match(await hit.getAttribute('class'),/reviewTime/)
    assert.equal(await p.inputValue('#logClock'),'72')
    run.reading=await p.innerText('#watchReading')
    await shot('impact')
  }
  await press('Escape')
  assert.ok(await focused(search))
  assert.equal(await search.inputValue(),'')
  assert.deepEqual(await read(),original)
  await press('Escape')
  await p.locator('#panel').waitFor({state:'hidden'})
  run.focusReturned=await focused(opener)
  assert.ok(run.focusReturned)
  run.returned=await chart()
  assert.deepEqual(run.returned,run.before)
  const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
  assert.equal(saved,raw)
  run.returnedJournal=hash(saved)
  await shot('chart')
  await p.close()
  console.log(width,time,run.filtered.map(([at])=>at))
}
try{
  for(const viewport of [[1440,900,120],[1920,1080,150]])for(const save of saves)await play(...viewport,...save)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
