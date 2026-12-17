// BUILD=dist/Abyss.html OUT=results/helm-navigation node tools/helm-navigation.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"heading",37],[0,"speed",10],[0,"depth",39]],386443104]'
const out=process.env.OUT||'results/helm-navigation',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:b.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],losses:[],errors:[]}
try{
  const desktop=process.argv.includes('--desktop')
  const viewport=desktop?{width:1920,height:1080}:{width:1440,height:900}
  const keys={view:desktop?'KeyK':'KeyV',log:desktop?'KeyV':'KeyK',pause:'Space',rate:'KeyT'}
  const options={scale:desktop?120:100,keys}
  Object.assign(report,{viewport,options})
  const p=await b.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  await p.goto(url)
  await p.locator('[data-act=continueBattle]').press('Enter')
  await p.waitForSelector('#map:visible')
  const orders=[37,10,39]
  let sea=false
  async function read(stage,focus){
    const row=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {focus:document.activeElement.id,sea:q('#game').classList.contains('exterior'),
        watch:!!q('dialog[open] #watchHistory'),editor:q('#helm').dataset.editor,
        clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),rate:q('[data-act=rate]').innerText,
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value)}
    })
    report.runs.push({stage,...row})
    console.log(stage,row.focus,row.sea,row.watch)
    assert.deepEqual(row.orders,orders)
    assert.equal(row.clock,'00:00')
    assert.ok(row.paused)
    assert.equal(row.rate,'1×')
    assert.equal(row.sea,sea)
    if(focus)assert.equal(row.focus,focus)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    return row
  }
  for(const [i,id] of ['heading','speed','depth'].entries()){
    await p.locator('#'+id+'Edit').press('Enter')
    await press('ArrowRight')
    const editor=id==='speed'?'bellState':id+'Draft'
    await press('Space')
    await press('t')
    await read(id+' edited',editor)
    await press(keys.log)
    const watch=await read(id+' Watch')
    if(id==='speed')await p.screenshot({path:out+'/watch.jpg',quality:88})
    if(!watch.watch)report.losses.push(id+' Watch')
    else{
      assert.equal(watch.focus,'logClock')
      if(id==='speed')await p.locator('#panel [data-act=close]').press('Enter')
      else{
        if(id==='depth'){
          await press('/')
          await press('v')
          await press('k')
          assert.equal(await p.inputValue('#reportSearch'),'vk')
          await press('Escape')
          assert.equal(await p.inputValue('#reportSearch'),'')
          assert.ok((await read('clear search','reportSearch')).watch)
        }
        await press('Escape')
      }
      await p.waitForSelector('dialog[open]',{state:'hidden'})
      await read(id+' return',editor)
    }
    await press(keys.view)
    if(!baseline)await p.waitForSelector(sea?'#game:not(.exterior) #map:visible':'#game.exterior #sea:visible')
    const switched=await p.isVisible('#game.exterior')
    if(switched===sea)report.losses.push(id+' view')
    sea=switched
    await read(id+' view',editor)
    if(id==='heading')await p.screenshot({path:out+'/view.jpg',quality:88})
    await press('ArrowLeft')

    await press('Escape')
    const closed=await read(id+' closed')
    assert.ok(!closed.editor&&!closed.watch)
    assert.ok(await p.locator('#'+id+'Edit').evaluate(el=>el.closest('.dial-head')===document.activeElement))
  }
  assert.deepEqual(report.errors,[])
  assert.equal(report.losses.length,baseline?6:0)
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await b.close()
}
