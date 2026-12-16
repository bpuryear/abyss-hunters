// BUILD=/tmp/keys-before.html OUT=/tmp/chart-keys-before node tools/chart-keys.mjs --baseline
// OUT=results/chart-keys node tools/chart-keys.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/chart-keys'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Observe Sable’s drawn 15 px ring and chart width legend. Positions are CSS pixels relative to the map, not backing pixels.',
  runs:[],errors:[],losses:[]}

// Observe the public chart drawing commands without reading the simulation.
function observe(){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,arc,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.chartInk={rings:[]}
    return setTransform.apply(this,args)
  }
  proto.arc=function(x,y,r,start,end,...args){
    if(this.canvas.id==='map'&&r===15&&end-start>=Math.PI*2){
      const t=this.getTransform().transformPoint({x,y})
      window.chartInk.rings.push([t.x,t.y])
    }
    return arc.call(this,x,y,r,start,end,...args)
  }
  proto.fillText=function(text,...args){
    if(this.canvas.id==='map'&&/^(?:[\d.]+) (?:km|m) wide$/.test(text))window.chartInk.width=text
    return fillText.call(this,text,...args)
  }
}

try{
  for(const [width,scale,dpr] of [[1280,100,1],[1152,120,2]]){
    const run={width,scale,dpr,stages:{}}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height:720},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe)
    const press=k=>p.keyboard.press(k)
    const check=(ok,msg)=>{if(!ok)report.losses.push(width+' '+msg)}
    const chart=()=>p.waitForSelector('#game.patrolShell:not(.exterior) #map:visible')
    async function read(name,snap=true,desk=false){
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run.stages[name]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),f=document.activeElement,style=getComputedStyle(f)
        const map=q('#map'),ink=window.chartInk
        const positions=ink.rings.map(([x,y])=>[x*map.clientWidth/map.width,y*map.clientHeight/map.height])
        return {focus:f.id||f.dataset.act||f.dataset.helmEdit||f.tagName,
          ring:f.matches(':focus-visible')&&(parseFloat(style.outlineWidth)>0||style.boxShadow!=='none'),
          width:ink.width,positions,center:[map.clientWidth/2,map.clientHeight/2],
          controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
            paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
            modal:!!q('dialog[open]'),desk:!q('#patrolDesk').hidden}}
      })
      if(snap)await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88,scale:'css'})
      assert.deepEqual(s.controls,{clock:'03:24',rate:'1',paused:true,orders:[36,0,38],modal:false,desk},name)
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
      if(name!=='exterior'){
        assert.equal(s.positions.length,1,name)
        assert.ok(s.width,name)
        check(s.focus==='map'&&s.ring,name+' map focus')
      }
      return s
    }
    const near=([x,y],[a,b])=>Math.hypot(x-a,y-b)<.5
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale',String(scale))
    await press('Escape')
    await p.click('[data-act=continueBattle]')
    await chart()
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    const start=await read('start')
    const [[x,y]]=start.positions
    await press('ArrowRight')
    const right=await read('right',false)
    check(near(right.positions[0],[x-80,y])&&right.width===start.width,'Right pan')
    await press('ArrowDown')
    const pan=await read('pan')
    check(near(pan.positions[0],[x-80,y-80])&&pan.width===start.width,'Down pan')
    await press('Shift+Equal')
    const zoom=await read('zoom')
    check(parseFloat(zoom.width)<parseFloat(start.width),'Plus zoom')
    if(!baseline){
      await press('k')
      await p.waitForSelector('#panel[open] #watchHistory')
      await press('/')
      await p.keyboard.type('v-k+')
      await press('ArrowLeft')
      assert.equal(await p.inputValue('#reportSearch'),'v-k+')
      await press('Escape')
      assert.equal(await p.inputValue('#reportSearch'),'')
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      const returned=await read('watchReturn',false)
      check(returned.width===zoom.width&&near(returned.positions[0],zoom.positions[0]),'Watch changed frame')
    }
    await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    const sea=await read('exterior')
    check(sea.focus==='chart'&&sea.ring,'Chart button focus')
    await press('v')
    await chart()
    const back=await read('back')
    check(back.width===zoom.width&&near(back.positions[0],zoom.positions[0]),'frame changed across V')
    await press('Minus')
    const minus=await read('minus',false)
    check(minus.width===start.width&&near(minus.positions[0],pan.positions[0]),'Minus did not reverse zoom')
    await press('Home')
    const home=await read('home')
    check(near(home.positions[0],home.center)&&home.width===start.width,'Home did not center Sable')
    if(!baseline){
      // The nonmodal desk stays open when Tab reaches the chart. Only
      // the focused element may consume arrows.
      await p.locator('#stationsToggle').press('Enter')
      await press('ArrowRight')
      await p.focus('[data-act=rate]:visible')
      await press('Tab')
      const deskStart=await read('deskStart',false,true)
      check(near(deskStart.positions[0],home.center),'station button moved chart')
      await press('ArrowRight')
      const moved=await read('deskPan',true,true)
      check(near(moved.positions[0],[home.center[0]-80,home.center[1]]),'focused map blocked by desk')
      await press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'stationsToggle')
    }
    console.log(width,scale,dpr,start.focus,pan.positions,zoom.width,report.losses.filter(x=>x.startsWith(String(width))))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
