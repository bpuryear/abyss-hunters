// BUILD=/tmp/range-before.html OUT=/tmp/range-old node tools/selected-range.mjs --baseline
// OUT=results/selected-range node tools/selected-range.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const names=['PETREL','KELDA','SKELD','TERN','ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN']
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/selected-range'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Visible public name ink rectangles including the outline allowance, projected into CSS pixels.',
  runs:[],losses:[],errors:[]}

function observe(names){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.captions=[]
    return setTransform.apply(this,args)
  }
  proto.fillText=function(text,x,y,...args){
    if(this.canvas.id==='map'){
      const name=names.find(n=>text===n||text.startsWith(n+' '))
      if(name){
        const m=this.measureText(text),pad=this.lineWidth/2,t=this.getTransform()
        const a=t.transformPoint({x:x-m.actualBoundingBoxLeft-pad,y:y-m.actualBoundingBoxAscent-pad})
        const b=t.transformPoint({x:x+m.actualBoundingBoxRight+pad,y:y+m.actualBoundingBoxDescent+pad})
        window.captions.push({name,text,left:a.x,top:a.y,right:b.x,bottom:b.y})
      }
    }
    return fillText.call(this,text,x,y,...args)
  }
}

try{
  for(const [width,height,scale,dpr] of [[1440,900,120,1],[1920,1080,100,2]]){
    const run={width,height,scale,dpr}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe,names)
    async function capture(stage,selected){
      await p.mouse.move(1,1)
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run[stage]=await p.evaluate(exterior=>{
        const q=sel=>document.querySelector(sel),map=q('#map'),rect=map.getBoundingClientRect()
        const labels=exterior?[]:window.captions.map(({name,text,left,right,top,bottom})=>{
          const x=rect.left+map.clientLeft+(left+right)/2*map.clientWidth/map.width
          const y=rect.top+map.clientTop+(top+bottom)/2*map.clientHeight/map.height
          return {name,text,x,y,hit:document.elementFromPoint(x,y)===map}
        })
        return {labels,ranges:labels.filter(l=>/\d+\.\d+ km\b/.test(l.text)).map(l=>l.name).sort(),
          controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
            paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
            modal:!!q('dialog[open]')}}
      },stage==='exterior')
      await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88,scale:'css'})
      assert.deepEqual(s.controls,{clock:'03:24',rate:'1',paused:true,orders:[36,0,38],modal:false},stage)
      if(stage==='exterior')return
      console.log(width,stage,s.ranges)
      assert.deepEqual(s.labels.map(l=>l.name).sort(),[...names].sort(),stage)
      if(selected?s.ranges.length!==1||s.ranges[0]!==selected:s.ranges.length>0)
        report.losses.push({width,stage,selected,ranges:s.ranges})
      return s.labels
    }
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale',String(scale))
    await p.keyboard.press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    let labels=await capture('start')
    for(const name of ['TERN','SKELD','KELDA','ROYAL VIKING STAR','PETREL']){
      const target=labels.find(l=>l.name===name)
      assert.ok(target.hit,name)
      await p.mouse.click(target.x,target.y)
      labels=await capture(name,name)
    }
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await capture('exterior')
    await p.keyboard.press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    const back=await capture('back','PETREL')
    assert.deepEqual(back.map(l=>l.text).sort(),labels.map(l=>l.text).sort())
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
