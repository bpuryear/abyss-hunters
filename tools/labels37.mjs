// BASELINE=1 BUILD=../Abyss-0.36.0.html OUT=/tmp/before37 node tools/labels37.mjs
// Compare with node tools/labels37.mjs after npm run offline. A fixed-width
// click area can turn the boat instead of selecting a long name. Exercise
// actual glyph positions independently of the game's selection geometry.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1'
const out=resolve(process.env.OUT||'results/labels37')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:resolve(out,name+'.png')})
  }
  const pausedChart=async target=>{
    await p.waitForSelector('[data-act=pause].active')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Expected chart')
    assert.equal(await clock(),target)
  }
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const fill=proto.fillText
    window.chartText=new Map()
    proto.fillText=function(text,x,y,...rest){
      const result=fill.call(this,text,x,y,...rest)
      if(this.canvas.id==='map'&&typeof text==='string'){
        const m=this.measureText(text),matrix=this.getTransform()
        // actualBoundingBoxLeft/Right already account for right-aligned labels.
        const left=x-m.actualBoundingBoxLeft,right=x+m.actualBoundingBoxRight
        const middle=y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2
        const name=text.replace(/\s*◆/g,'').trim().toUpperCase()
        // Limit Petrel's sample to its name, excluding the objective diamond.
        const end=text.includes('◆')?left+this.measureText(name).width:right
        const points=[.1,.5,.9].map(t=>{
          const pt=matrix.transformPoint({x:left+(end-left)*t,y:middle})
          return {x:pt.x*this.canvas.clientWidth/this.canvas.width,y:pt.y*this.canvas.clientHeight/this.canvas.height}
        })
        window.chartText.set(name,points)
      }
      return result
    }
  })
  const map=p.locator('#map')
  const rows=p.locator('#unitList button[data-unit]')
  const selected=()=>p.locator('#unitList [aria-pressed=true] strong').innerText().then(t=>t.replace('◆','').trim().toUpperCase())
  const trials=[]
  for(const [level,zoom] of [['default',[]],['wide',['out','out']],['near',['in','in']]]){
    await p.goto(url)
    await action('single').waitFor()
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await action('single').evaluate(button=>{
      button.click()
      document.querySelector('[data-act=pause]').click()
    })
    await p.waitForSelector('#sea:visible')
    await click('chart')
    for(const step of zoom)await click(step)
    await pausedChart('00:00')
    await p.mouse.move(12,12)
    await capture(level)
    const names=(await rows.locator('strong').allInnerTexts()).map(n=>n.replace('◆','').trim().toUpperCase())
    assert.equal(names.length,5)
    for(const [i,name] of names.entries()){
      for(const [index,part] of ['start','middle','end'].entries()){
        // Force a fresh draw while a different row is selected, even after a miss.
        await p.evaluate(()=>window.chartText.clear())
        await rows.nth((i+1)%names.length).click()
        assert.notEqual(await selected(),name)
        const points=await p.evaluate(key=>window.chartText.get(key),name)
        assert.ok(points,'Expected chart label '+name+' at '+level)
        const position=points[index]
        const before=await p.inputValue('#heading')
        await map.click({position})
        const actual=await selected()
        const after=await p.inputValue('#heading')
        const pass=actual===name&&before===after
        const trial={level,name,part,position,before,after,actual,pass}
        trials.push(trial)
        if(!pass)console.log('MISS',level,name,part,'selected',actual,'heading',before,'->',after)
      }
    }
    await pausedChart('00:00')
  }
  const failures=trials.filter(t=>!t.pass)
  await writeFile(resolve(out,'labels.json'),JSON.stringify({build,trials,errors},null,2))
  console.log(build,trials.length,'clicks,',failures.length,'misses,',trials.filter(t=>t.before!==t.after).length,'heading changes')
  assert.deepEqual(errors,[])
  if(!baseline)assert.equal(failures.length,0,'See '+resolve(out,'labels.json'))
}finally{await browser.close()}
