import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/heading87')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
const data={width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 const p=await browser.newPage({viewport:{width,height}})
 p.on('pageerror',e=>data.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
 await p.goto('http://localhost/play')
 const act=a=>p.locator('[data-act='+a+']:visible').last()
 await act('ocean').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
 await p.waitForSelector('#sea:visible')
 await p.screenshot({path:resolve(out,'exterior.png')})
 if(!process.env.BASELINE){
   await p.locator('#map').click({position:{x:40,y:52}})
   assert.ok(await p.isVisible('#panel[open] #detourPreview'))
   await p.keyboard.press('Escape')
   assert.equal(await p.inputValue('#heading'),'36')
 }
 await act('chart').click()
 await p.evaluate(()=>document.fonts.ready)
 const map=p.locator('#map')
 const {width:w,height:h}=await map.boundingBox()
 const tap=async(x,y)=>map.click({position:{x:x*w,y:y*h}})
 const capture=async name=>{
   await p.mouse.move(1,1)
   const state=await p.evaluate(()=>{
     const get=id=>document.getElementById(id),modal=get('panel')
     return {clock:get('clock').innerText,mode:get('helmMode').innerText,heading:get('heading').value,speed:get('speed').value,
        waypoint:document.querySelector('[data-act=waypoint]').innerText,
        panel:modal.open?modal.innerText:'',overflow:modal.scrollHeight-modal.clientHeight,focus:document.activeElement.dataset.act}
   })
   console.log(name,state)
   data.cases.push({name,...state})
   await p.screenshot({path:resolve(out,name+'.png')})
   return state
 }
 await capture('opening')
 if(!process.env.BASELINE)assert.ok(await p.evaluate(()=>{
   const clock=document.querySelector('#clock').getBoundingClientRect()
   return clock.top>=0&&clock.height<46&&document.querySelector('#top').scrollWidth<=innerWidth
 }),'Clock or toolbar clipped')
 await act('waypoint').click()
 await tap(.42,.53)
 await act('confirmDetour').click()
 const before=await capture('waypoint')
 assert.match(before.mode,/Auto/)
 await tap(.72,.68)
 const draft=await capture('preview')
 if(process.env.BASELINE)assert.notEqual(before.heading,draft.heading)
 else{
   const unchanged=state=>{
     for(const key of ['clock','mode','heading','speed','waypoint'])assert.equal(state[key],before[key],key)
   }
   unchanged(draft)
   assert.match(draft.panel,/W1/)
   assert.equal(draft.overflow,0)
   await p.keyboard.press('Escape')
   const back=await capture('cancel')
   unchanged(back)
   assert.equal(back.panel,'')
   await tap(.72,.68)
   await p.keyboard.press('Enter')
   const after=await capture('applied')
   assert.equal(after.panel,'')
   assert.match(after.mode,/Manual/)
   assert.notEqual(after.heading,before.heading)
   assert.equal(after.waypoint,'Add waypoint')
   assert.equal(after.speed,before.speed)
   assert.equal(after.clock,before.clock)
   assert.ok(draft.panel.includes(after.heading.padStart(3,'0')+'°'))
   await act('fold').click()
   await tap(.17,.31)
   const folded=await capture('folded')
   assert.match(folded.panel,/Proposed heading/)
   assert.equal(folded.overflow,0)
   await p.locator('#detourPreview [data-act=close]').click()
   assert.equal(await p.inputValue('#heading'),after.heading)
   await act('fold').click()
   await act('pause').click()
   await tap(.17,.31)
   assert.equal(await p.isVisible('#panel[open]'),false)
   assert.notEqual(await p.inputValue('#heading'),after.heading)
 }
 assert.deepEqual(data.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'heading.json'),JSON.stringify(data,null,2)+'\n')
}
