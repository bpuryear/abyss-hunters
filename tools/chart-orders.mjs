// BUILD=/tmp/chart-before.html OUT=/tmp/drawers-before node tools/chart-orders.mjs --baseline
// OUT=results/chart-orders node tools/chart-orders.mjs
import {record} from '../single-check.js'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar} from '../captain-save.js'
const out=process.env.OUT||'results/chart-orders'
await mkdir(out,{recursive:true})
const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const result={baseline,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const state=startCareerPatrol('raider')
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
const journal=[[0,'ocean207-2',0,'manual']]
function issue(at,key,value){
  while(state.time<at){step(state);respond(state)}
  if(key==='select')state.battle.selected=value
  else assert.equal(order(state,key,value),true)
  record(journal,state,key,value)
}
issue(0,'survey','Sonar')
issue(167,'chooseRound','heavy')
issue(167,'select','C05')
issue(169,'updateContact','C05')
issue(181,'prepare','heavy')
issue(188,'select','P8')
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],state,journal,null,storage).ok)
const url='http://localhost/watch'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
      {name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:storage.value}
    ]}]}})
    p.setDefaultTimeout(45000)
    p.on('pageerror',e=>result.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    // Observe the last chart frame, in CSS pixels at deviceScaleFactor 1.
    await p.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype
      const {fillText,setTransform}=proto
      proto.setTransform=function(...args){
        if(this.canvas.id==='map')window.labels=[]
        return setTransform.apply(this,args)
      }
      proto.fillText=function(text,x,y,...args){
        if(this.canvas.id==='map'&&/^(KELDA|SABLE)|km wide$/.test(text)){
          const m=this.measureText(text)
          window.labels.push({text,x,y,left:x-m.actualBoundingBoxLeft,right:x+m.actualBoundingBoxRight,
            top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent})
        }
        return fillText.call(this,text,x,y,...args)
      }
    })
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const use=selector=>p.locator(selector+':visible').press('Enter')
    const run={width,height,scale}
    result.runs.push(run)
    await use('#continueCareer')
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    if(!process.env.RESTORED){
      if(!baseline&&width===1440)await p.getByRole('button',{name:'Center chart on Sable'}).click()
      else await use('#centerSable')
    }
    await use('#ownWeapons')
    if(!await p.isVisible('#patrolDesk'))await use('#contactToggle')
    run.inspection={
      page:await p.getAttribute('#patrolDesk','data-page'),
      selected:await p.getAttribute('#unitList [aria-pressed=true]','data-unit'),
      target:await p.innerText('#weaponTarget'),
      note:await p.innerText('#tubeNote')
    }
    assert.deepEqual(run.inspection,{page:'Contacts',selected:'P8',target:baseline?'Order · Kelda':'Target · Kelda',note:'Heavy · Paused with game'+(baseline?'':' · Manual launch')})
    async function capture(key){
      for(const panel of ['#patrolDesk','#weaponDrawer'])assert.equal(await p.isVisible(panel),key==='open')
      await p.clock.fastForward(100)
      run[key]=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        const map=q('#map'),bounds=map.getBoundingClientRect()
        const kelda=window.labels.find(l=>l.text.startsWith('KELDA'))
        if(kelda){
          const hits=[]
          for(const x of [kelda.left,(kelda.left+kelda.right)/2,kelda.right])
            for(const y of [kelda.top,(kelda.top+kelda.bottom)/2,kelda.bottom]){
              const e=document.elementFromPoint(bounds.left+x,bounds.top+y)
              hits.push(e?.id||e?.tagName)
            }
          kelda.hits=[...new Set(hits)]
          kelda.clear=hits.every(id=>id==='map')
        }
        return {kelda,chartWidth:window.labels.find(l=>l.text.endsWith('km wide'))?.text,
          sable:window.labels.find(l=>l.text.startsWith('SABLE')),
          clock:q('#clock').innerText,helm:['heading','speed','depth'].map(k=>q('#'+k).value),
          prep:q('#ownWeapons small').innerText,paused:!!q('[data-act=pause].active')}
      })
      if(!baseline){
        const label=p.locator('#helm .helmIdentity span')
        run[key].mode=await label.innerText()
        assert.match(run[key].mode,/^Sable · Manual$/i)
        const mode=await label.boundingBox(),center=await p.locator('#centerSable').boundingBox()
        assert.ok(mode&&center&&mode.x+mode.width<center.x)
        await p.locator('#centerSable').click({trial:true})
      }
      run[key].helmBounds=await p.locator('#helm').boundingBox()
      console.log(width,key,run[key].kelda)
      await p.screenshot({path:out+'/'+width+'-'+key+'.jpg',quality:92})
    }
    await capture('open')
    await use('#deskClose')
    await use('#closeWeapons')
    await capture('closed')
    await p.close()
  }
  await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n')
  assert.deepEqual(result.errors,[])
  for(const {width,open,closed} of result.runs){
    assert.equal(open.clock,'03:08')
    assert.equal(open.paused,true)
    assert.equal(open.prep,'Prep 17 s')
    assert.ok(open.sable&&open.helmBounds&&open.chartWidth)
    assert.deepEqual(open.helm,['36','9','38'])
    for(const field of ['sable','chartWidth','clock','paused','helm','helmBounds','prep'])
      assert.deepEqual(open[field],closed[field],width+' '+field)
    assert.equal(closed.kelda?.clear,true,width+' closed KELDA')
    assert.equal(open.kelda?.clear,!baseline,width+' open KELDA')
  }
}finally{await browser.close()}
