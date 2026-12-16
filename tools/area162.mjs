// Test the current standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||(baseline?'docs/evidence/core162/baseline':'docs/evidence/core162')
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:91})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:false})))
  await p.reload()
  await act('planner')
  await shot('planner')
  if(!baseline){
    const pin=()=>p.getAttribute('[data-origin]','transform',{timeout:1500})
    await click('[data-route=outer]')
    await click('[data-helm=manual]')
    const title=await p.innerText('#panel h2')
    const number=await p.inputValue('#encounterNumber')
    await click('#areaMap')
    assert.equal(await pin(),'translate(126 177)')
    for(const i of [2,0,1,3]){
      await click('[data-area="'+i+'"]')
      assert.equal(await p.innerText('#panel h2'),'Regional depth atlas')
      // Check the embedded palette and band limits against the actual chart key.
      const counts=await p.locator('#areaSheet').evaluate(async sheet=>{
        const img=new Image()
        img.src=sheet.querySelector('image').getAttribute('href')
        await img.decode()
        const c=document.createElement('canvas')
        c.width=img.width;c.height=img.height
        const ctx=c.getContext('2d')
        ctx.drawImage(img,0,0)
        const data=ctx.getImageData(0,0,c.width,c.height).data
        const colors=new Map()
        for(let k=0;k<data.length;k+=4){
          if(!data[k+3])continue
          const key=data[k]*65536+data[k+1]*256+data[k+2]
          colors.set(key,(colors.get(key)||0)+1)
        }
        const swatches=[...sheet.querySelectorAll('section i')].slice(0,-1)
        if(swatches.length!==colors.size)throw Error('Missing chart key')
        return swatches.map(s=>{
          ctx.fillStyle=s.style.background
          return colors.get(parseInt(ctx.fillStyle.slice(1),16))
        })
      })
      assert.deepEqual(counts,[[192646,144931],[33077,34089,28078,18314,18010,48339,5502],[160323,45603,15266,11939],[78590,49388,16660,76865,16244]][i])
      await shot('sheet-'+i)
      assert.equal(await p.isVisible('[data-origin]'),i===2)
      assert.equal(await p.isVisible('[data-act=launchPlan]'),false)
      assert.ok(await p.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight))
      assert.ok((await p.getAttribute('#areaSheet image','href')).startsWith('data:image/png;base64,'))
    }
    await p.keyboard.press('Escape')
    await tick(125)
    assert.equal(await p.innerText('#panel h2'),title)
    assert.equal(await p.inputValue('#encounterNumber'),number)
    for(const selector of ['[data-route=outer]','[data-helm=manual]'])
      assert.equal(await p.getAttribute(selector,'aria-pressed'),'true')
    await click('[data-brief=kelda]')
    await click('#areaMap')
    assert.equal(await pin(),'translate(222 93)')
    await shot('kelda')
    await click('#areaMap')
    await click('[data-size=crossing]')
    await click('#areaMap')
    assert.equal(await pin(),'translate(126 177)')
    assert.ok(!await p.isVisible('#planDuty'))
    await click('#areaMap')
  }
  await act('close')
  if(await p.isVisible('#titleBack'))await click('#titleBack')
  if(await p.isVisible('#referenceMenu'))await click('#referenceMenu')
  await act('periods')
  for(let i=0;i<4;i++){
    await click('[data-region="'+i+'"]')
    await shot('region-'+i)
    console.log(await p.locator('#panel').evaluate(el=>[el.clientHeight,el.scrollHeight,el.clientWidth,el.scrollWidth]))
  }
  if(!baseline){
    await act('home')
    await act('planner')
    await click('#areaMap')
    await click('[data-area="1"]')
    await click('#areaMap')
    await act('launchPlan')
    await act('chart')
    await shot('underway')
    assert.ok(await p.isVisible('#clock'))
  }
  assert.deepEqual(log.errors,[])
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
} finally {await b.close()}
