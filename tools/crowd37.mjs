// Run at project root: node tools/crowd37.mjs > /tmp/crowd.json
// Count positive-area intersections in CSS pixels. Exclude the chart furniture
// (grid, compass, ruler), halos, leaders and hazard/return zone boundaries.
// This measures canvas ink boxes, not individual glyph pixels or legibility.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const server=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'})
await server.listen()
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>document.fonts.size>=4)
  const summary=await page.evaluate(async offshore=>{
    const {chart}=await import('/chart.js')
    const {startEncounter}=await import('/planner.js')
    const {step,order}=await import('/sim.js')
    for(const font of ['500 14px "IBM Plex Mono"','600 14px "Libre Franklin"','400 14px "Libre Baskerville"']){
      if(!(await document.fonts.load(font)).length)throw Error('Font unavailable: '+font)
    }
    const canvas=document.body.appendChild(document.createElement('canvas'))
    canvas.style.cssText='position:fixed;left:0;top:0'
    const ctx=canvas.getContext('2d'),map=chart(canvas,()=>{},()=>{})
    let labels,markers,width,height
    const fill=ctx.fillText.bind(ctx),arc=ctx.arc.bind(ctx)
    ctx.fillText=(t,x,y,...rest)=>{
      fill(t,x,y,...rest)
      if(t==='N'||/^[-\d.]+(?: [km]+)?$/.test(t))return
      const {x:a,y:b}=ctx.getTransform().transformPoint({x,y})
      const m=ctx.measureText(t)
      const l=Math.max(0,a-m.actualBoundingBoxLeft),r=Math.min(width,a+m.actualBoundingBoxRight)
      const top=Math.max(0,b-m.actualBoundingBoxAscent),bottom=Math.min(height,b+m.actualBoundingBoxDescent)
      if(l<r&&top<bottom)labels.push({t,l,r,top,bottom,clipped:l===0||r===width||top===0||bottom===height})
    }
    ctx.arc=(x,y,r,...args)=>{
      arc(x,y,r,...args)
      // Use drawn centers, including displaced Transit, not the world position.
      if(![5,12,13,15].includes(r))return
      const p=ctx.getTransform().transformPoint({x,y})
      if(p.x>=0&&p.x<width&&p.y>=0&&p.y<height)markers.push({x:p.x,y:p.y,r})
    }
    const seeds=[1987,97,197,92,1,42,101,256],times=[0,45,75,110,150,190,215]
    const totals={},rows=[]
    for(const size of [[980,512],[600,400]])for(const zoom of offshore==='ocean'?[-2,-1,0]:[-2,0,1]){
      ;[width,height]=size
      canvas.style.width=width+'px';canvas.style.height=height+'px'
      for(const seed of seeds){
        const s=startEncounter(seed,false,0,true,offshore)
        map.adjust('reset',s)
        for(let i=0;i<Math.abs(zoom);i++)map.adjust(zoom>0?'in':'out',s)
        for(const time of times){
          while(!s.result&&s.time<time)step(s)
          if(s.result)throw Error('Sample after end: '+seed+' '+time)
          if(time===110)order(s,'waypoint',[300,900])
          labels=[];markers=[]
          map.draw(s,s.battle.selected)
          let textPairs=0,markerPairs=0
          for(const [i,a] of labels.entries()){
            for(const b of labels.slice(i+1))
              if(a.l<b.r&&b.l<a.r&&a.top<b.bottom&&b.top<a.bottom)textPairs++
            for(const {x,y,r} of markers)
              if(Math.hypot(Math.max(a.l-x,x-a.r,0),Math.max(a.top-y,y-a.bottom,0))<r)markerPairs++
          }
          const names=['SABLE',...s.contacts.map(v=>v.name.toUpperCase())]
          const metrics={frames:1,groups:labels.filter(l=>l.t==='CONVOY · 3').length,labels:labels.length,clipped:labels.filter(l=>l.clipped).length,
            names:names.filter(n=>labels.some(l=>l.t.startsWith(n))).length,markers:markers.length,
            textPairs,markerPairs,crowded:Number(textPairs+markerPairs>0)}
          rows.push({width,zoom,seed,time,...metrics})
          for(const group of ['overall',width+'px zoom '+zoom]){
            const total=totals[group]??={}
            for(const [k,v] of Object.entries(metrics))total[k]=(total[k]??0)+v
          }
        }
      }
    }
    rows.sort((a,b)=>(b.textPairs+b.markerPairs)-(a.textPairs+a.markerPairs))
    return {seeds,times,totals,worst:rows.slice(0,5)}
  },process.env.OCEAN?'ocean':!process.env.BASELINE)
  assert.deepEqual(errors,[])
  assert.ok(summary.totals.overall.markers>=summary.totals.overall.frames*4,'Check chart marker geometry')
  if(!process.env.BASELINE){
    const {frames,names,textPairs,markerPairs,clipped}=summary.totals.overall
    assert.equal(names,6*frames,'A vessel name disappeared')
    assert.equal(textPairs+markerPairs+clipped,0,'Overlapping or clipped labels')
  }
  console.log(JSON.stringify({chromium:browser.version(),...summary},null,2))
  if(process.env.OCEAN)assert.equal(summary.totals.overall.groups,summary.totals.overall.frames)
}finally{
  await browser?.close()
  await server.close()
}
