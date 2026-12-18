import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {pairs} from './convoy-pairs.mjs'

const out=process.env.OUT||'results/convoy-history',url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const cases=pairs()
assert.equal(cases.length,6)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={sha256:hash(body),browser:browser.version(),baseline,runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    const page=await browser.newPage({offline:true,viewport:{width,height}})
    page.on('pageerror',e=>report.errors.push(e.message))
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await page.goto(url)
    for(const {seed,submitted,first,final} of cases){
      const row={width,height,scale,seed,submitted,first:hash(first),final:hash(final)}
      report.runs.push(row)
      const stamp={7:'06:09:19',8:'06:11:30',10:'06:09:26'}[seed]
      const convoy='Convoy log · 18 Jun '+stamp+' UTC · Fjord reached the pilot station.'
      for(const raw of [first,final]){
        await page.evaluate(([key,raw,scale])=>{
          localStorage.setItem(key,raw)
          localStorage.setItem('options',JSON.stringify({scale,muted:true,reduceMotion:true}))
        },[captainKey,raw,scale])
        await page.reload()
        await page.locator('#continueCareer').press('Enter')
        await page.locator(raw===first?'#nextWar':'#newCampaignWar').waitFor()
        const panel=page.locator('#panel')
        const text=await panel.innerText()
        assert.equal(await page.evaluate(k=>localStorage.getItem(k),captainKey),raw)
        assert.equal(text.split('Fjord').length-1,raw===first||!baseline?1:0,text)
        if(raw===first||!baseline)assert.ok(text.includes(convoy),text)
        if(raw===first){
          await page.locator('#nextWar').press('Enter')
          row.offers=await page.locator('[data-war]').evaluateAll(nodes=>nodes.map(n=>n.dataset.war))
          assert.ok(row.offers.includes(submitted?'pursuit':'raider'))
          assert.ok(!row.offers.includes(submitted?'raider':'pursuit'))
          assert.equal(await page.evaluate(k=>localStorage.getItem(k),captainKey),raw)
          continue
        }
        row.text=text
        row.fit=await panel.evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1&&
          [...el.querySelectorAll('button')].every(b=>{
            const r=b.getBoundingClientRect()
            return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          }))
        await page.screenshot({path:out+'/'+[width,seed,submitted?'sent':'held'].join('-')+'.jpg',quality:90})
        assert.match(text,/Intercept Kelda incomplete/i)
        assert.equal(text.includes('replaced Intercept Kelda'),!baseline&&submitted)
        assert.equal(text.split('sighting accepted').length-1,Number(submitted))
        assert.equal(text.split('0 t confirmed').length-1,1)
        assert.doesNotMatch(text,/Sable service|Scheduled sailing/)
        assert.ok(row.fit,JSON.stringify(row))
      }
    }
    await page.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
