// OUT=results/blocked-patch node tools/blocked-patch.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {patchOffer} from '../patch.js'

const url='http://localhost/play',out=process.env.OUT||'results/blocked-patch'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const [width,height,scale,key] of [[1440,900,120,true],[1920,1080,150,false],[1920,1080,100,true]]){
    for(const unsafe of [false,true]){
      const journal=unsafe?'[21,1,757,[[0,"ocean159",0,"manual"],[520,"depth",220]],1258525723]':
        '[21,1,741,[[0,"ocean159",0,"manual"],[520,"depth",220]],3945282406]'
      const {state}=decodeBattle(journal)
      assert.equal(patchOffer(state).unsafe,unsafe)
      const p=await browser.newPage({viewport:{width,height}})
      p.setDefaultTimeout(5000)
      p.on('pageerror',e=>report.errors.push(e.message))
      await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
      await p.addInitScript(({journal,scale})=>{
        localStorage.setItem('abyss.single.1',journal)
        localStorage.setItem('options',JSON.stringify({scale,muted:true}))
      },{journal,scale})
      await p.goto(url,{timeout:60000})
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      const act=async sel=>key?p.locator(sel).press('Enter'):p.locator(sel).click()
      await act('[data-act=continueBattle]:visible')
      await p.waitForSelector('#crewCall:visible')
      const name=scale+'-'+state.time
      const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:84})
      const call=await p.innerText('#crewCall')
      console.log(name,call)
      assert.doesNotMatch(call,/View stays paused|Pause first to inspect/)
      await shot('crew')
      assert.equal(await p.isDisabled('#crewCall [data-act=patch]'),unsafe)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.match(call,unsafe?/Window closes in 18s/:/Decide in 18s/)
      assert.match(call,/18s · Timer paused/)
      if(unsafe)assert.match(call,/Patch blocked · flood risk/)
      await p.keyboard.press('d')
      const row=p.locator('#damageSheet .detailRow:has([data-detail=patch])')
      const systems=await row.innerText()
      console.log(systems)
      await shot('systems')
      assert.equal(await row.locator('button').isDisabled(),unsafe)
      assert.equal(systems.includes('Patch blocked · flood risk'),unsafe)
      await p.keyboard.press('Escape')
      assert.equal(await p.innerText('#crewCall'),call)
      await act('#crewCall [data-act=declinePatch]')
      assert.ok(!await p.isVisible('#crewCall [data-act=declinePatch]'))
      const time=await p.innerText('#clock')
      assert.equal(time,unsafe?'12:37':'12:21')
      report.runs.push({width,height,scale,key,journal,call,systems,time})
      await p.close()
    }
  }
  assert.deepEqual(report.errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
