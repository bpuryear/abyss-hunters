// BUILD=dist/Abyss.html OUT=results/heading-north node tools/heading-north.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"heading",37],[0,"speed",10],[0,"depth",39]],386443104]'
const out=process.env.OUT||'results/heading-north',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:b.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],losses:[],errors:[]}
try{
  for(const [width,height,scale] of [[960,540,120],[1280,720,100]]){
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const p=await b.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88})
    await p.goto(url)
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#map:visible')
    const slider=p.locator('#heading')
    async function read(action,expected){
      const row=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        return {view:q('#game').classList.contains('exterior')?'sea':'chart',
          focus:document.activeElement.id||document.activeElement.getAttribute('aria-label'),
          actual:q('#headingVal').innerText,label:q('#headingEdit').closest('section').querySelector('.edgeOrder').innerText,
          orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
          speech:q('#heading').getAttribute('aria-valuetext'),paused:!!q('[data-act=pause].active'),time:q('#clock').innerText}
      })
      run.steps.push({action,expected,...row})
      const [heading,speed,depth]=row.orders
      assert.ok(row.paused&&row.time==='00:00')
      assert.equal(row.actual,'036°')
      assert.deepEqual([speed,depth],[10,39])
      assert.equal(row.label,'Order '+String(heading).padStart(3,'0')+'°')
      assert.equal(row.speech,heading+(heading===1?' degree':' degrees')+' ordered')
      if(heading!==expected)report.losses.push([width,row.view,action,expected,heading])
      return row
    }
    for(const view of ['chart','sea']){
      if(view==='sea'){
        await press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      await p.locator('#headingEdit').press('Enter')
      for(const [edge,k,expected] of [['End','ArrowRight',0],['Home','ArrowLeft',359],['Home','ArrowDown',359],['End','ArrowUp',0]]){
        await press(edge)
        await press(k)
        const row=await read(k,expected)
        assert.equal(row.focus,'heading')
        assert.equal(row.view,view)
        if(k==='ArrowRight')await shot(view)
      }
      for(const [edge,name,value] of [['Home','Decrease heading',359],['End','Increase heading',0]]){
        await slider.press(edge)
        await p.getByRole('button',{name,exact:true}).click()
        assert.equal((await read(name,value)).orders[0],value)
      }
      await slider.press('End')
      await p.keyboard.down('ArrowRight')
      await p.keyboard.down('ArrowRight')
      await p.keyboard.up('ArrowRight')
      await read('repeat',1)
      await press('Escape')
      assert.ok(await p.locator('#headingEdit').evaluate(el=>el.closest('.dial-head')===document.activeElement))
    }
    for(const [id,max,original] of [['speed',28,10],['depth',220,39]]){
      await p.locator('#'+id+'Edit').press('Enter')
      for(const [edge,k,value] of [['Home','ArrowLeft',0],['End','ArrowRight',max]]){
        await press(edge)
        await press(k)
        assert.equal(await p.inputValue('#'+id),String(value))
      }
      await press('Home')
      for(let i=0;i<original;i++)await press('ArrowRight')
      await press('Escape')
    }
    await p.reload()
    await p.locator('#chooseSave').press('Enter')
    const tab=p.locator('[data-act=resumeTab]')
    run.tab=await tab.innerText()
    assert.match(run.tab,baseline?/359°/:/001°/)
    await tab.press('Enter')
    await p.waitForSelector('#map:visible')
    await read('recovered',1)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await b.close()
}
