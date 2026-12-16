// BUILD=../Abyss-Storm.html BEFORE=1 OUT=/tmp/puff-before node tools/shuttle-chart.mjs
// OUT=/tmp/puff-after node tools/shuttle-chart.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/shuttle-chart'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture='[103,5,3380,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2946622495]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,runs:[],errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Record what the player sees on the map. Do not consult convoy positions.
  await p.addInitScript(raw=>{
    localStorage.setItem('abyss.single.1',raw)
    const proto=CanvasRenderingContext2D.prototype
    const {setTransform,fillText}=proto
    window.labels=[]
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.labels=[]
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/^(CONVOY|PUFFIN|FJORD|BERGEN)\b/.test(text)){
        const m=this.measureText(text)
        const point=this.getTransform().transformPoint(new DOMPoint(x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2))
        window.labels.push({text,x:point.x,y:point.y})
      }
      return fillText.call(this,text,x,y,...args)
    }
  },fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const controls=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value))
  }))
  const start=await controls()
  assert.deepEqual(start,{clock:'56:20 / 120:00',paused:true,orders:[36,0,38]})
  const labels=await p.locator('#map').evaluate(el=>{
    const r=el.getBoundingClientRect()
    return window.labels.map(({text,x,y})=>{
      x=r.left+el.clientLeft+x*el.clientWidth/el.width
      y=r.top+el.clientTop+y*el.clientHeight/el.height
      return {text,x,y,hit:document.elementFromPoint(x,y)===el}
    })
  })
  const run={viewport,start,labels}
  report.runs.push(run)
  const capture=name=>p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:85})
  await capture('chart')
  console.log(viewport.width,labels)
  assert.equal(labels.some(l=>l.text==='CONVOY · 3'),before)
  assert.equal(labels.some(l=>/^PUFFIN\b/.test(l.text)),!before)
  const label=labels.find(l=>before?l.text==='CONVOY · 3':/^PUFFIN\b/.test(l.text))
  assert.ok(label.hit)
  await p.mouse.click(label.x,label.y)
  await p.waitForSelector('#convoySheet:visible')
  run.selected=await p.getAttribute('#convoySheet [data-inspect][aria-pressed=true]','data-inspect')
  run.details=await p.innerText('#memberReport')
  await capture('inspection')
  if(!before){
    assert.equal(run.selected,'G3')
    assert.match(run.details,/^Puffin · Tug/)
  }
  assert.deepEqual(await controls(),start)
  await p.click('#convoySheet [data-act=close]')
  assert.deepEqual(await controls(),start)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
