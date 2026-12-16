// npm run build && npm run offline && node tools/captain-estimates.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
const out=process.env.OUT||'results/captain-estimates',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=async name=>JSON.parse(await readFile(new URL('../docs/evidence/'+name+'/report.json',import.meta.url)))
const {runs}=await fixture('captain-credit'),{port}=await fixture('morrow-history')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    for(const [id,raw,choices] of [
      ['first',null,['free','ferry']],['pier',runs.find(r=>r.id==='A').raw,['explore','replacement']],
      ['mail',runs.find(r=>r.id==='B').raw,['explore','onward']],['morrow',port,['replacement','explore','survey']]
    ]){
      const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
        {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},...(raw?[{name:captainKey,value:raw}]:[])]}
      ]}})
      p.on('pageerror',e=>report.errors.push(e.message))
      await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
      const use=s=>width===1440?p.locator(s).press('Enter'):p.click(s)
      await p.goto(url)
      if(raw){
        await use('#continueCareer')
        await use('#reviewOrders')
      }else{
        await use('#newCareer')
        await p.fill('#captainName','Sam Reid')
        await use('#choosePatrol')
      }
      for(const choice of choices){
        await use('[data-patrol='+choice+']')
        const result=await p.evaluate(()=>{
          const visible=id=>{
            const el=document.getElementById(id),r=el.getBoundingClientRect()
            return [r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
          }
          return {estimate:document.getElementById('returnEstimate').innerText,
            selected:document.querySelector('.chosenExit').innerText,
            fit:visible('returnEstimate')&&visible('sailPatrol')}
        })
        report.runs.push({width,height,scale,id,choice,...result})
        await p.screenshot({path:out+'/'+width+'-'+id+'-'+choice+'.jpg',quality:90})
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
        assert.ok(result.selected.startsWith(['explore','free','replacement'].includes(choice)?'West':'East'))
        assert.match(result.estimate,/East · [0-9]+–[0-9]+ min.*West · [0-9]+–[0-9]+ min/s)
      }
      await use('#sailPatrol')
      await p.waitForSelector('#game.patrolShell #map:visible')
      assert.equal(await p.innerText('#clock'),'00:00')
      assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).career.mission,captainKey),choices.at(-1))
      await p.close()
    }
  }
  assert.deepEqual(report.errors,[])
  assert.ok(report.runs.every(r=>r.fit))
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
