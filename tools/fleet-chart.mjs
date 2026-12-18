// #397 #352 · Chart handover and expiry from paired pursuit-strike departures.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'

const prior=process.argv.includes('--prior')
const one=process.argv.includes('--one-update')
const old=process.argv.includes('--old-update')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const out=process.env.OUT||'results/fleet-chart',url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:hash(body),errors:[],runs:[],passed:false}
async function play(width,height,scale,path){
  const id=width+'-'+path,row={id,scale}
  const raw=await readFile('docs/evidence/pursuit-strike/1440-'+(path==='keep'?'keep':'send')+'-sailed.json','utf8')
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,followHits:false})}]}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const act=name=>use('[data-act='+name+']')
  const shot=name=>p.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:88})
  const paused=()=>p.isVisible('#top [data-act=pause].active')
  async function advance(time){
    const rate=4
    for(let i=0;i<6&&await p.innerText('[data-act=rate]')!==rate+'×';i++)await p.keyboard.press('t')
    for(let i=0;i<120;i++){
      const [m,s]=(await p.innerText('#clock')).split(':').map(Number)
      const left=time-60*m-s
      assert.ok(left>=0,'past '+time)
      if(!left){
        if(!await paused())await act('pause')
        return
      }
      if(await paused())await act('pause')
      await p.clock.fastForward(Math.min(1000,Math.ceil(left*1000/rate)))
    }
    assert.fail('timeout at '+await p.innerText('#clock'))
  }
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{fillText,setTransform}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.chartNames=[]
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/^(KELDA|SABLE|ROYAL VIKING STAR)/.test(text))
        window.chartNames.push({text,x,y})
      return fillText.call(this,text,x,y,...args)
    }
  })
  async function read(t,source,until){
    await p.clock.runFor(50)
    assert.equal(await p.innerText('#clock'),clock(t))
    assert.ok(!await p.isVisible('#unitList'))
    const labels=row[t]=await p.evaluate(()=>window.chartNames)
    const name=labels.find(x=>x.text.startsWith('KELDA'))
    assert.ok(labels.some(x=>x.text.startsWith('SABLE')),JSON.stringify(labels))
    if(!source)assert.ok(!name)
    else if(prior)assert.ok(name&&!name.text.includes('Fleet'))
    else assert.ok(name?.text.includes(source+' track · '+clock(until-t)+' left'),JSON.stringify(labels))
    await shot(t)
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    if(path==='keep')await read(0)
    else{
      await read(0,'Fleet',180)
      if(path==='renew'){
        await use('#contactToggle')
        await use('[data-unit=C05]')
        if(one){
          const button=p.locator('[data-act=updateContact]')
          row.order=await button.innerText()
          row.box=await button.boundingBox()
          assert.equal(row.order,'Update Kelda '+(old?'track':'once')+' · 12 s after resume')
          assert.ok(await button.evaluate(b=>{
            const r=b.getBoundingClientRect()
            return b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&
              [r.top+3,r.bottom-3].every(y=>b.contains(document.elementFromPoint(r.x+r.width/2,y)))
          }))
          await shot('order')
        }
        await act('updateContact')
        await use('#deskClose')
        await advance(11)
        await read(11,'Fleet',180)
        await advance(12)
        await read(12,'Sable',192)
        await use('#contactToggle')
        assert.match(await p.innerText('[data-unit=C05]'),/Sable.*03:00/s)
        if(one){
          await use('#deskClose')
          await advance(179)
          await read(179,'Sable',192)
          await use('#contactToggle')
          const update=p.locator('[data-act=updateContact]')
          assert.ok(await update.isEnabled())
          await use('#deskClose')
          await advance(180)
          await read(180,'Sable',192)
          await use('#contactToggle')
          assert.ok(await update.isDisabled())
          assert.match(await update.innerText(),/Too late to update/)
          await use('#deskClose')
          await advance(191)
          await read(191,'Sable',192)
          await advance(192)
          await read(192)
        }
      }else{
        await advance(179)
        await read(179,'Fleet',180)
        await advance(180)
        await read(180)
      }
    }
    row.save=hash(await p.evaluate(k=>localStorage.getItem(k),captainKey))
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const path of one?['renew']:['renew','expire','keep'])await play(...size,path)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
