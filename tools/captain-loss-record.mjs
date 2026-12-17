// BUILD=dist/Abyss.html OUT=results/captain-loss-record node tools/captain-loss-record.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/captain-loss-record',url='http://localhost/play'
const fixtures=JSON.parse(await readFile('docs/evidence/lost-command/report.json','utf8'))
const bergen='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const history=JSON.stringify([{time:625,win:true,condition:'Sound',seed:17}])
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}

async function check({id,width,height,scale,terminal},populated){
  const run={id:id+'-'+(populated?'populated':'empty'),width,height,scale,storageChecks:[],shots:[]}
  report.runs.push(run)
  const second=id.endsWith('-replacement')
  const stamp=(second?'19':'18')+' June 1984 at 06:05:05 UTC'
  const slots={[captainKey]:terminal,'abyss.single.1':bergen,history:populated?history:null}
  const localStorage=Object.entries({...slots,options:JSON.stringify({scale})})
    .filter(([,value])=>value!==null).map(([name,value])=>({name,value}))
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function unchanged(stage){
    const actual=await p.evaluate(keys=>keys.map(key=>localStorage.getItem(key)),Object.keys(slots))
    assert.deepEqual(actual,Object.values(slots),stage)
    run.storageChecks.push(stage)
  }
  async function enter(selector){
    await p.locator(selector+':visible').press('Enter')
    await unchanged(selector)
  }
  async function shot(stage){
    const name=run.id+'-'+stage+'.jpg'
    await p.screenshot({path:out+'/'+name,quality:90})
    run.shots.push(name)
  }
  async function panel(title){
    assert.equal(await p.innerText('#panelTitle'),title)
    return p.innerText('#panel[open]')
  }
  async function review(reload){
    await enter('#continueCareer')
    const loss=await panel('Command lost')
    assert.ok(loss.includes(stamp))
    assert.equal(await p.innerText('#lossRecord'),'Service record')
    run.actions=await p.locator('#panel button:visible').evaluateAll(buttons=>buttons.map(b=>{
      const r=b.getBoundingClientRect()
      return {label:b.innerText,visible:r.left>=0&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&
        [r.top+2,r.bottom-2].every(y=>b.contains(document.elementFromPoint(r.x+r.width/2,y)))}
    }))
    assert.equal(run.actions.length,4)
    assert.ok(run.actions.every(b=>b.visible))
    if(!reload)await shot('loss')
    await enter('#lossRecord')
    const record=await panel('Service record')
    if(!reload)await shot('record')
    assert.match(record,/Command lost at sea/)
    assert.ok(record.includes(stamp),record)
    assert.match(record,/Sam Reid/)
    assert.match(record,/HMS Sable/)
    assert.doesNotMatch(record,/Assignment completed|Free patrol assistance|You brought Morrow/)
    if(second){
      assert.match(record,/Lark took Morrow’s passengers/)
      assert.match(record,/06:36:59 return/)
      assert.match(record,/Free patrol/)
      assert.match(record,/Pier supplies/)
    }else assert.doesNotMatch(record,/Lark|06:36:59|Pier supplies/)
    assert.ok(await p.isVisible('#lossBack:focus'))
    run.back=populated?'Escape':'Back'
    if(populated){
      await p.keyboard.press('Escape')
      await unchanged('Escape')
    }else await enter('#lossBack')
    assert.equal(await panel('Command lost'),loss)
    assert.ok(await p.isVisible('#lossRecord:focus-visible'))
    if(reload){
      assert.equal(loss,run.loss)
      assert.equal(record,run.record)
    }else{
      Object.assign(run,{loss,record,backFocus:'lossRecord'})
      await shot('back')
    }
  }
  try{
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await unchanged('title')
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await review(false)
    await enter('#lossNew')
    await panel('New campaign')
    await enter('#panel [data-act=close]')
    assert.equal(await panel('Command lost'),run.loss)
    await enter('#panel [data-act=home]')
    assert.match(await p.getAttribute('#referenceMenu','data-hint'),/standalone results/i)
    await enter('#referenceMenu')
    const results='#referenceChoices [data-act=records]'
    assert.equal(await p.innerText(results),'Standalone results')
    await enter(results)
    run.results=await panel('Standalone results')
    await shot('results')
    assert.doesNotMatch(run.results,/Sam Reid|Command lost|Service record|06:05:05/i)
    if(populated){
      assert.match(run.results,/Glass Tide · 10:25 · Delivered/)
      assert.match(run.results,/Series 17/)
    }else assert.match(run.results,/No standalone results yet/i)
    await enter('#panel [data-act=close]')
    assert.ok(await p.isVisible(results))
    await enter('#titleBack')
    await p.reload()
    await unchanged('reload')
    await review(true)
    run.restored=true
    console.log(run.id,'passed')
  }catch(e){
    await shot('failure')
    console.error(run.id,await p.locator('#panel').innerText())
    throw e
  }finally{await p.context().close()}
}
try{
  for(const fixture of fixtures.runs.slice().sort((a,b)=>b.id.endsWith('-replacement')-a.id.endsWith('-replacement')))await Promise.all([false,true].map(populated=>check(fixture,populated)))
  assert.equal(report.runs.length,8)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
