// #37 #397 #429. Resume critical water with the pump already running.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,saveWar} from '../captain-save.js'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'

const cases=[
  ['holding',75,'[117,7,251,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[103,"depth",38],[103,"speed",0],[246,"pump",null]],3075992328]'],
  ['falling',73,'[117,7,541,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[536,"pump",null]],1051557750]']
]
const out=process.env.OUT||'results/critical-water',url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}

async function play(browser,[trend,percent,journal],pointer){
  const {state,inputs}=decodeBattle(journal,'raider')
  const storage={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],state,inputs,null,storage).ok)
  const viewport=pointer?{width:1440,height:900}:{width:1920,height:1080}
  const scale=pointer?120:100
  const name=trend+(pointer?'-pointer':'-keys')
  const run={name,viewport,scale,time:state.time,save:hash(storage.raw)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})},{name:captainKey,value:storage.raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function click(selector){
    const {x,y,width,height}=await p.locator(selector+':visible').boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  async function sample(view){
    await p.clock.fastForward(100)
    await p.waitForSelector(view==='chart'?'#map:visible':'#game.exterior #sea:visible',{timeout:5000})
    const info=run[view]=await p.evaluate(()=>{
      function bounds(el){
        const visible=el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})
        const {left,top,right,bottom}=el.getBoundingClientRect()
        const fits=visible&&right>left&&bottom>top&&left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight
        return {left,top,right,bottom,fits}
      }
      const hint=document.querySelector('#hintText')
      return {text:hint.innerText,danger:hint.hasAttribute('data-danger'),hint:bounds(hint),helm:bounds(document.querySelector('#helm'))}
    })
    console.log(name,view,info.text)
    await p.screenshot({path:out+'/'+name+'-'+view+'.jpg',quality:89})
    assert.equal(await p.innerText('#clock'),clock(state.time))
    assert.ok(info.hint.fits&&info.helm.fits)
    assert.ok(info.hint.left>info.helm.right||info.hint.bottom<=info.helm.top)
    assert.equal(info.danger,!baseline)
    const water='Water '+percent+'% '+trend
    const message=baseline?(trend==='holding'?'Leak contained':water):'Critical · '+water
    assert.equal(info.text,message+(baseline?' · Pump max 4 kn':' · Pumps limit speed to 4 kn'))
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(pointer)await click('#continueCareer')
    else await p.locator('#continueCareer').press('Enter')
    await sample('chart')
    if(pointer)await click('[data-act=external]')
    else await p.keyboard.press('v')
    await sample('exterior')
  }finally{await p.close()}
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  report.browser=browser.version()
  for(const fixture of cases)for(const pointer of [false,true])await play(browser,fixture,pointer)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
