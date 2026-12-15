// npm run offline && node tools/crossing52.mjs
// Drive the packaged planner and trial through visible desktop controls.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'docs/evidence/core52')
const body=await readFile(build),samples=[],errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const [width,height] of [[1280,720],[1440,900]]){
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    p.setDefaultTimeout(30000)
    p.on('pageerror',e=>errors.push(e.stack||e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
    const url='http://localhost/play'
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const storage=()=>p.evaluate(()=>({...localStorage}))
    const initial=await storage()
    const trial=p.locator('#crossTrial[open] #abyss-cross')
    const button=id=>trial.locator('button[data-action="'+id+'"]')
    const act=id=>button(id).click()
    const text=id=>trial.locator('#ac-'+id).innerText()
    const route=async name=>assert.equal(await text('order'),name)
    const seed='713591'
    const back=async()=>{
      await trial.waitFor({state:'hidden'})
      assert.ok(await p.isVisible('#panel[open] #planner'))
      assert.equal(await p.inputValue('#encounterNumber'),seed)
      assert.deepEqual(await storage(),initial)
    }
    const open=async()=>{
      await p.click('#planner #openCrossing')
      await trial.waitFor()
      await route('Hold')
      assert.match(await text('time'),/^00:00/)
      assert.equal(await text('view'),'Overview')
    }
    const capture=async name=>{
      await p.mouse.move(1,1)
      const file=name+'-'+width+'.png'
      const hidden=await p.locator('#crossTrial').evaluate(dialog=>[...dialog.querySelectorAll('button')].filter(el=>{
        const r=el.getBoundingClientRect()
        return r.width>0&&r.height>0&&(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||
          el.scrollWidth>el.clientWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      }).map(el=>el.id||el.dataset.action))
      assert.ok(await trial.locator('svg').evaluate(svg=>{
        const plot=svg.getBoundingClientRect()
        const end=[...svg.querySelectorAll('text')].find(t=>t.textContent==='EXIT').getBoundingClientRect()
        return end.right<=plot.right && end.left>=plot.left && end.top>=plot.top && end.bottom<=plot.bottom
      }),'Exit label obscured')
      const state={file,order:await text('order'),view:await text('view'),time:await text('time'),
        inspecting:await text('info'),status:await text('status'),report:await text('report'),hidden}
      samples.push(state)
      await p.screenshot({path:resolve(out,file)})
      console.log(file,state.status,hidden)
      assert.deepEqual(hidden,[],file+' controls clipped or obscured')
    }
    await p.click('[data-act=planner]')
    await p.fill('#planner #encounterNumber',seed)
    await open()
    const clue=await text('report')
    await capture('opening')
    await act('follow')
    await act('i2')
    assert.equal(await text('view'),'Bergen')
    assert.match(await text('info'),/Fjord/i)
    await route('Hold')
    await capture('following')
    await act('follow')
    assert.equal(await text('view'),'Fjord')
    await act('back')
    assert.equal(await text('view'),'Bergen')
    await act('wide')
    assert.equal(await text('view'),'Overview')

    await act('r0')
    await route('Hold')
    assert.ok(await button('confirm').isVisible())
    await p.keyboard.press('Escape')
    await trial.waitFor()
    await route('Hold')
    assert.ok(await button('confirm').isHidden())
    await act('r1')
    await act('cancel')
    await route('Hold')
    await act('r0')
    await act('confirm')
    await route('North')
    assert.equal(await text('report'),clue)
    await act('report')
    assert.match(await text('time'),/^00:03/)
    const actual=await text('report')
    assert.notEqual(actual,clue)
    await act('r1')
    await route('North')
    await act('confirm')
    await route('Outer')
    assert.match(await text('time'),/End/)
    assert.match(await text('advice'),/7 min/)
    await capture('result')
    await act('retry')
    assert.equal(await text('report'),clue)
    await act('wait')
    await route('Hold')
    assert.equal(await text('report'),actual)
    await act('r0')
    await act('confirm')
    assert.match(await text('advice'),/3 min/)
    await route('North')
    await act('next')
    await act('r1')
    await act('confirm')
    await act('report')
    assert.match(await text('status'),/Convoy update/)
    await act('finish')
    await route('Outer')
    assert.match(await text('time'),/End/)
    await p.keyboard.press('Escape')
    await back()
    await open()
    await p.click('#exitCrossing')
    await back()
    assert.deepEqual(errors,[])
    await p.close()
  }
  console.log('PASS',build,out)
}finally{
  await browser.close()
  await writeFile(resolve(out,'crossing52.json'),JSON.stringify({sha256:createHash('sha256').update(body).digest('hex'),samples,errors},null,2)+'\n')
}
