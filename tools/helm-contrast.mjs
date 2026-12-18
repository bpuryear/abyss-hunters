// #385 #395. Compare the actual scene behind the helm with the two text colors.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {fixture} from './prepared-order.mjs'

const out=process.env.OUT||'results/helm-contrast',url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
const html=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(html),browser:browser.version(),runs:[],errors:[],passed:false}

// Measure the backing, excluding glyph edges, the text shadow and the divider.
// Include the whole text zones so the minimum also covers changes in glyph width.
async function contrast(p){
  const el=p.locator('#helm .helmIdentity')
  const colors=await el.evaluate(node=>{
    const r=node.getBoundingClientRect(),name=node.querySelector('span').getBoundingClientRect()
    const style=getComputedStyle(node),cue=getComputedStyle(node,'::after')
    if(cue.visibility!=='visible'||cue.content!=='"Select a dial"')throw Error('Missing helm cue')
    return {mode:style.color,cue:cue.color,left:name.left-r.left,right:name.right-r.left,
      start:name.right-r.left+parseFloat(style.gap)+parseFloat(cue.paddingLeft)+parseFloat(cue.borderLeftWidth)}
  })
  const image=await p.screenshot({clip:await el.boundingBox(),style:
    '#helm .helmIdentity span,#helm .helmIdentity::after{visibility:hidden!important}'})
  return p.evaluate(async ({colors,src})=>{
    const img=new Image()
    img.src=src
    await img.decode()
    const c=document.createElement('canvas')
    c.width=img.width
    c.height=img.height
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    const data=ctx.getImageData(0,0,c.width,c.height).data
    function luminance([r,g,b]){
      const linear=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4
      return .2126*linear(r)+.7152*linear(g)+.0722*linear(b)
    }
    function measure(rgb,left,right){
      const ink=luminance(rgb.match(/\d+/g).map(Number))
      let min=Infinity,low=0,count=0
      for(let y=1;y<c.height-1;y++)for(let x=Math.ceil(left);x<Math.floor(right);x++){
        const i=4*(y*c.width+x),bg=luminance(data.subarray(i,i+3))
        const ratio=(Math.max(ink,bg)+.05)/(Math.min(ink,bg)+.05)
        min=Math.min(min,ratio)
        if(ratio<4.5)low++
        count++
      }
      if(!count)throw Error('Empty sample')
      return {rgb,min,low,count}
    }
    return {mode:measure(colors.mode,colors.left,colors.right),cue:measure(colors.cue,colors.start,c.width-1)}
  },{colors,src:'data:image/png;base64,'+image.toString('base64')})
}

async function run(width,height,scale,kind){
  const save=fixture(kind,12),name=kind+'-'+scale
  const row={width,height,scale,kind,journal:hash(save),frames:[]}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{
    origin:new URL(url).origin,localStorage:[{name:captainKey,value:save},{name:'options',value:JSON.stringify({scale,muted:true})}]
  }]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const use=selector=>width===1440?p.locator(selector).click():p.locator(selector).press('Enter')
  async function sample(stage){
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const boxes=[...document.querySelectorAll('#helm [data-helm-edit]')].map(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return [x,y,width,height,el.contains(document.elementFromPoint(x+width/2,y+height/2))]
      })
      return {boxes,mode:q('#helm .helmIdentity').innerText,clock:q('#clock').innerText,
        paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
    })
    assert.ok(state.paused&&state.clock==='03:23'&&state.boxes.length===3&&state.boxes.every(b=>b[4]))
    assert.match(state.mode,/Sable · Manual/i)
    if(row.frames.length)assert.deepEqual(state,row.frames[0].state)
    await p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:92})
    const ratios=await contrast(p)
    row.frames.push({stage,state,ratios})
    console.log(name,stage,ratios.mode.min,ratios.cue.min)
    if(!baseline)assert.ok(ratios.mode.min>=4.5&&ratios.cue.min>=4.5)
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await use('#continueCareer')
    await p.waitForSelector('#map:visible')
    await sample('chart')
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(200)
    assert.match(await p.innerText('#watch'),kind==='vls'?/VLS camera/i:/Torpedo camera/i)
    await sample('tracking')
    await use('#speedEdit')
    assert.equal(await p.getAttribute('#speedEdit','aria-expanded'),'true')
    await p.keyboard.press('Escape')
    assert.equal(await p.getAttribute('#speedEdit','aria-expanded'),'false')
    await p.keyboard.press('Home')
    await p.clock.fastForward(100)
    assert.match(await p.innerText('#watch'),/Your boat · Sable/i)
    await sample('home')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),save)
  }finally{await p.close()}
}
try{
  await run(1920,1080,150,'vls')
  await run(1440,900,120,'vls')
  await run(1920,1080,100,'heavy')
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
