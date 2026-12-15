import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const out=process.env.OUT||file("../docs/evidence/core61/")
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:["--disable-accelerated-2d-canvas",'--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  for(const [width,height] of [[1280,720],[1440,900]]){
    const p=await b.newPage({viewport:{width,height}})
    p.on('pageerror',e=>summary.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.goto('http://localhost/play')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.clock.pauseAt(new Date(+now+60000))
    const tick=()=>p.clock.fastForward(100)
    const key=async k=>{await p.keyboard.press(k);await tick()}
    const visible=async q=>{
      const el=p.locator(q)
      assert.ok(await el.isVisible(),q+' hidden')
      const r=await el.boundingBox()
      assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,q+' outside viewport')
      return r
    }
    const click=async act=>{
      const q='[data-act='+act+']'
      const r=await visible(q)
      const x=r.x+r.width/2,y=r.y+r.height/2
      assert.ok(await p.locator(q).evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[x,y]),q+' covered')
      await p.mouse.click(x,y)
      await p.mouse.move(1,1)
      await tick()
    }
    const mode=()=>p.innerText('#helmMode')
    const size='[data-act=helmSize]'
    const check=async (name,expanded,view='map')=>{
      const row={width,height,name,mode:await mode(),clock:await p.innerText('#clock'),
        helm:(await visible('#helm')).height,stage:(await visible('#stage')).height}
      summary.steps.push(row)
      await p.screenshot({path:out+'/helm-'+width+'-'+name+'.png'})
      await visible('#'+view)
      await visible('#helmMode')
      await visible(size)
      assert.equal(await p.getAttribute(size,'aria-expanded'),String(expanded))
      assert.match(row.mode,/manual|auto/i)
      assert.equal(row.clock,pausedClock)
      for(const id of ['heading','depth','speed']){
        await visible('#'+id+'Val')
        assert.match(await p.innerText('#'+id+'Val'),/\d/)
        const input=p.locator('#'+id)
        assert.equal(await input.count(),1)
        if(expanded){
          await visible('#'+id)
          assert.ok(await input.isEnabled())
        }else assert.ok(await input.isHidden(),id+' slider visible')
      }
      for(const q of ['#hull','#helm [data-act=pump]','#helm [data-act=repair]'])await visible(q)
      console.log(width,name,row.mode,row.helm,row.stage)
      return row
    }
    await click('ocean')
    await key('Space')
    await visible('#sea')
    const pausedClock=await p.innerText('#clock')
    await key('v')
    const full=await check('full',true)
    await click('waypoint')
    await key('o')
    assert.equal(await p.getAttribute('[data-act=waypoint]','aria-pressed'),'true')
    await key('o')
    assert.equal(await p.getAttribute('[data-act=waypoint]','aria-pressed'),'true')
    await key('Escape')
    await click('helmSize')
    const small=await check('compact',false)
    assert.ok(full.helm-small.helm>=30,'Helm saved less than 30px')
    await key('Control+h')
    assert.equal(await p.getAttribute(size,'aria-expanded'),'false')
    await key('o')
    await check('folded',false)
    if(/auto/i.test(await mode()))await click('foldGuide')
    assert.match(await mode(),/manual/i)
    await click('foldGuide')
    assert.match(await mode(),/auto/i)
    await check('auto',false)
    await key('v')
    await check('external',false,'sea')
    await key('v')
    await check('return',false)
    await key('h')
    await check('expanded',true)
    await key('o')
    await key('Control+h')
    await check('restored',true)
    const slider=p.locator('#heading')
    const initial=Number(await slider.inputValue())
    await slider.focus()
    const delta=initial===359?-1:1
    await key(delta>0?'ArrowRight':'ArrowLeft')
    assert.equal(Number(await slider.inputValue()),initial+delta)
    assert.match(await mode(),/manual/i)
    await p.close()
  }
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(out+'/helm.json',JSON.stringify(summary,null,2)+'\n')
}
