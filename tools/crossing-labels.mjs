// OUT=results/crossing-labels node tools/crossing-labels.mjs
// Synthetic CSS-pixel stress test, not a game replay or player study.
// Chart.js uses fixed 14px canvas text. Larger sizes here simulate scaling
// that text in isolation, without changing zoom, reservations or markers.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/crossing-labels'
await mkdir(out,{recursive:true})
const source=await readFile('chart-labels.js')
const font=await readFile('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')
const viewport={width:760,height:460}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage({viewport})
  await p.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/labels.js')return route.fulfill({body:source,contentType:'text/javascript'})
    if(path==='/mono.woff2')return route.fulfill({body:font,contentType:'font/woff2'})
    return route.fulfill({contentType:'text/html',body:'<style>@font-face{font-family:"IBM Plex Mono";font-weight:500;src:url(/mono.woff2)}body{margin:0}</style><canvas></canvas>'})
  })
  await p.goto('http://localhost/')
  const report={description:'Synthetic fixed zoom. Frames 0–60, selected vessel crosses the second at frame 30. Five message rectangles accumulate at frames 10–50. Control has none. No gameplay or human input.',
    viewport,browser:browser.version(),sha256:createHash('sha256').update(source).digest('hex'),runs:[]}
  for(const messages of [false,true])for(const scale of [1,1.25,1.5]){
    const run=await p.evaluate(async({scale,messages})=>{
      const {paintLabels}=await import('/labels.js')
      const canvas=document.querySelector('canvas')
      const w=canvas.width=innerWidth,h=canvas.height=innerHeight
      const c=canvas.getContext('2d')
      const font='500 '+14*scale+'px "IBM Plex Mono",monospace'
      const faces=await document.fonts.load(font,'KITE')
      if(!faces.length)throw Error('IBM Plex Mono unavailable')
      const names=['KITE 7','GREY TERN','ELDER','NORTH SOUND','WEST STAR','JUNIPER','MARSH LIGHT','SKYLARK']
      const summary={scale,messages,font,widths:{},missing:0,selectedMissing:0,markerMoves:0,
        overlaps:0,inkOverlaps:0,hitOverlaps:0,sideFlips:0,selectedFlips:0,slotJumps:0,worstMissing:0,frames:[]}
      const overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
      const slots=names.map(()=>({}))
      let previous=new Map()
      for(let frame=0;frame<=60;frame++){
        const d=(frame-30)*4
        const marks=[[380+d,220+d/2],[380-d,220+d/2],[305,168],[451,167],[282,236],[474,240],[329,295],[433,296]]
        const blocks=marks.map(([x,y])=>({left:x-19,right:x+19,top:y-19,bottom:y+19}))
        const count=messages?Math.floor(frame/10):0
        for(let i=0;i<Math.min(5,count);i++)blocks.push({left:526,right:752,top:68+i*38,bottom:102+i*38,opaque:true})
        const items=marks.map(([x,y],id)=>({id,x,y,slot:slots[id],hit:{x,y},side:x<w/2?-1:1,
          lines:[[names[id]+' · 2.0 km',font]],color:id?'#99d9d1':'#f9ce76'}))
        c.fillStyle='#17292e'
        c.fillRect(0,0,w,h)
        c.fillStyle='#47545d'
        for(const r of blocks.slice(8))c.fillRect(r.left,r.top,r.right-r.left,r.bottom-r.top)
        for(const item of items){
          c.fillStyle=item.color
          c.beginPath();c.arc(item.x,item.y,item.id?4:8,0,2*Math.PI);c.fill()
        }
        // As on the main chart, each contact keeps its slot at fixed zoom.
        paintLabels(c,items,blocks,w,h)
        const row={frame,missing:[],flips:[],jumps:[],overlaps:0,inkOverlaps:0,hitOverlaps:0}
        const current=new Map(),labels=[],ink=[],hits=[]
        c.font=font
        for(const {x,y,hit,id,lines,width,height} of items){
          const name=names[id]
          summary.widths[name]=width
          if(x!==marks[id][0]||y!==marks[id][1]||hit.x!==x||hit.y!==y)summary.markerMoves++
          if(hit.l==null){
            row.missing.push(name)
            if(!id)summary.selectedMissing++
            continue
          }
          const {l:left,r:right,ly:cy,hitHeight}=hit
          const box={left,right,top:cy-height/2,bottom:cy+height/2}
          const clickable={left,right,top:cy-hitHeight,bottom:cy+hitHeight}
          const m=c.measureText(lines[0][0]),baseline=box.top+15
          // Actual text bounding rectangle plus the 4px outline in paintLabels.
          const drawn={left:left-m.actualBoundingBoxLeft-2,right:left+m.actualBoundingBoxRight+2,
            top:baseline-m.actualBoundingBoxAscent-2,bottom:baseline+m.actualBoundingBoxDescent+2}
          row.overlaps+=[...blocks,...labels].filter(b=>overlap(box,b)).length
          row.inkOverlaps+=[...blocks,...ink].filter(b=>overlap(drawn,b)).length
          row.hitOverlaps+=hits.filter(b=>overlap(clickable,b)).length
          labels.push(box);ink.push(drawn);hits.push(clickable)
          const dx=(left+right)/2-x,dy=cy-y,last=previous.get(id)
          if(last){
            if(Math.sign(dx)!==Math.sign(last.dx)){
              row.flips.push(name)
              if(!id)summary.selectedFlips++
            }
            if(Math.hypot(dx-last.dx,dy-last.dy)>=20)row.jumps.push(name)
          }
          current.set(id,{dx,dy})
        }
        previous=current
        summary.missing+=row.missing.length
        summary.worstMissing=Math.max(summary.worstMissing,row.missing.length)
        summary.sideFlips+=row.flips.length
        summary.slotJumps+=row.jumps.length
        for(const key of ['overlaps','inkOverlaps','hitOverlaps'])summary[key]+=row[key]
        summary.frames.push(row)
        if(frame===30)summary.crossing=canvas.toDataURL()
      }
      return summary
    },{scale,messages})
    const {crossing,frames,widths,...totals}=run
    await writeFile(out+'/'+(messages?'messages':'control')+'-'+scale*100+'.png',Buffer.from(crossing.split(',')[1],'base64'))
    report.runs.push({...totals,widths,frames})
    console.log(totals)
  }
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  assert.ok(report.runs.every(run=>!run.markerMoves&&!run.overlaps&&!run.inkOverlaps&&!run.hitOverlaps&&!run.missing&&!run.selectedFlips))
}finally{await browser.close()}
