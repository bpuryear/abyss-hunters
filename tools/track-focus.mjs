// #397 #102. Let the last update opportunity pass while navigating Contacts.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const control=process.argv.includes('--control'),out=process.env.OUT||'results/track-focus'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=(await readFile('docs/evidence/sable-track-window/start.json','utf8')).trim()
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={control,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale){
  const row={width,height,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter')
  const key=k=>p.keyboard.press(k)
  const active=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id||document.activeElement.tagName)
  async function capture(stage){
    const info=row[stage]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),el=document.activeElement,r=el.getBoundingClientRect()
      return {clock:q('#clock').innerText,focus:el.dataset.act||el.id||el.tagName,
        ring:el.matches(':focus-visible')&&parseFloat(getComputedStyle(el).outlineWidth)>0,
        hit:el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
        stock:q('#tubeStatus').innerText,helm:['heading','speed','depth'].map(id=>q('#'+id).value),
        update:q('[data-act=updateContact]').innerText,track:q('#weaponWindow').innerText,
        fire:q('[data-act=fire]').checkVisibility()&&!q('[data-act=fire]').disabled}
    })
    console.log(width,stage,info.clock,info.focus,info.update)
    await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:89})
    return info
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#ownWeapons')
    await use('[data-act=preparedContact]')
    await use('[data-act=pause]')
    if(!await p.isVisible('#unitList'))await use('#contactToggle')
    await p.focus('[data-act=updateContact]')
    const before=await capture('before')
    assert.equal(before.focus,'updateContact')
    assert.equal(before.clock,'02:59')
    await p.clock.fastForward(1000)
    const closed=await capture('deadline')
    assert.equal(closed.clock,'03:00')
    assert.equal(closed.focus,control?'BODY':'deskClose')
    assert.ok(await p.isDisabled('[data-act=updateContact]'))
    assert.ok(closed.fire)
    assert.equal(closed.stock,before.stock)
    assert.deepEqual(closed.helm,before.helm)
    if(!control){
      assert.ok(closed.ring&&closed.hit)
      await key('ArrowDown')
      assert.equal(await active(),'submitSighting')
      for(let i=0;i<12;i++)await p.clock.fastForward(1000)
      const expired=await capture('expired')
      assert.equal(expired.clock,'03:12')
      assert.equal(expired.focus,'deskClose')
      assert.ok(expired.ring&&expired.hit&&!expired.fire)
      assert.equal(expired.stock,before.stock)
      assert.deepEqual(expired.helm,before.helm)
      assert.match(await p.innerText('#weaponDrawer'),/Order cancelled · Round retained/)
      await key('Escape')
      assert.ok(!await p.isVisible('#patrolDesk'))
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])await play(...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
