// npm run build && npm run offline && node tools/captain-estimates.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
const out=process.env.OUT||'results/captain-estimates',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=async name=>JSON.parse(await readFile(new URL('../docs/evidence/'+name+'/report.json',import.meta.url)))
const {runs}=await fixture('captain-credit'),{port}=await fixture('morrow-history')
const planned=process.argv.includes('--course')
const reid=JSON.parse(await readFile(new URL('../docs/evidence/recorder-recovery/reid.json',import.meta.url)))
const headings={ferry:22,onward:22,survey:22,replacement:334,recovery:323}
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={planned,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    for(const [id,raw,choices] of [
      ['first',null,['free','ferry']],['pier',runs.find(r=>r.id==='A').raw,['explore','replacement']],
      ['mail',runs.find(r=>r.id==='B').raw,['explore','onward']],['morrow',port,['replacement','explore','survey']],
      ['recorder',reid.slots[reid.startSlot],['explore','replacement','recovery']]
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
        const angle=headings[choice]
        const arrow=p.locator('#courseArrow path')
        const course=()=>arrow.getAttribute('transform')
        assert.equal(await p.isVisible('#openingCourse'),!!angle)
        if(angle){
          assert.equal(await course(),'rotate(36)')
          if(planned){
            await p.screenshot({path:out+'/'+width+'-'+id+'-'+choice+'-default.jpg',quality:90})
            await use('#approachCourse')
            assert.equal(await course(),'rotate('+angle+')')
            await use('#keepCourse')
            assert.equal(await course(),'rotate(36)')
            await use('#approachCourse')
            if(raw){
              await use('#stayPort')
              await use('#keepOrdersAtPort')
              assert.equal(await course(),'rotate('+angle+')')
            }
          }
        }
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
        assert.ok(result.selected.startsWith(['explore','free','replacement','recovery'].includes(choice)?'West':'East'))
        if(choice==='replacement'){
          const [east,west]={pier:['24–28','26–30'],morrow:['25–29','26–30'],recorder:['26–30','27–31']}[id]
          assert.ok(result.estimate.includes('Via West Pier (334°)'))
          assert.ok(result.estimate.includes('East · '+east+' min'))
          assert.ok(result.estimate.includes('West · '+west+' min'))
        }
        else if(choice==='recovery')assert.match(result.estimate,/East exit.*West exit.*Recorder only.*27–31 min.*West Pier.*30–34 min/s)
        else if(choice==='survey')assert.match(result.estimate,/Survey only.*23–28 min.*30–34 min.*West Pier.*35–39 min · May wait.*34–43 min · May wait/s)
        else if(id==='pier'&&choice==='explore')assert.match(result.estimate,/Direct return.*21–25 min.*25–30 min.*Via West Pier \(338°\).*23–29 min.*26–30 min/s)
        else if(id==='morrow'&&choice==='explore')assert.match(result.estimate,/Direct return.*Report only.*23–28 min.*30–34 min.*Report \+ pier.*35–39 min.*34–43 min/s)
        else if(id==='mail'&&choice==='explore')assert.match(result.estimate,/Direct return.*21–25 min.*25–30 min.*Via Lark.*21–25 min.*28–34 min/s)
        else assert.match(result.estimate,/East · [0-9]+–[0-9]+ min.*West · [0-9]+–[0-9]+ min/s)
      }
      await use('#sailPatrol')
      await p.waitForSelector('#game.patrolShell #map:visible')
      assert.equal(await p.innerText('#clock'),'00:00')
      assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).career.mission,captainKey),choices.at(-1))
      const rawStart=await p.evaluate(k=>localStorage.getItem(k),captainKey)
      const {replay}=loadCaptain({getItem:()=>rawStart})
      const heading=planned?headings[choices.at(-1)]:36
      assert.equal(replay.state.targetHeading,heading)
      assert.equal(replay.state.speed,9)
      assert.ok(!replay.state.battle.guided)
      await p.reload()
      await use('#continueCareer')
      await p.waitForSelector('#game.patrolShell #map:visible')
      assert.equal(+await p.inputValue('#heading'),heading)
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),rawStart)
      report.runs.at(-1).restoredHeading=heading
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
