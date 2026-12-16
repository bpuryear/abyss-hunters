// OUT=results/crossing-labels node tools/crossing-labels.mjs
// Synthetic CSS-pixel stress test, not a game replay or player study.
// Chart.js uses fixed 14px canvas text. Larger sizes here simulate scaling
// that text in isolation, without changing zoom, reservations or markers.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const drift=process.argv.includes('--drift')
const out=process.env.OUT||'results/crossing-labels'
await mkdir(out,{recursive:true})
const source=await readFile(process.env.SOURCE||'chart-labels.js')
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
    westStar:drift?'Moves from (282,236) to (302,246) over 60 intervals in CSS pixels':'Fixed at (282,236)',
    leaderMethod:'Unordered pairs of trimmed leader centerlines per frame. Includes endpoint touches and collinear overlap. Ignores stroke thickness.',
    viewport,browser:browser.version(),sha256:createHash('sha256').update(source).digest('hex'),runs:[]}
  for(const messages of [false,true])for(const scale of [1,1.25,1.5]){
    const run=await p.evaluate(async({scale,messages,drift})=>{
      const {paintLabels}=await import('/labels.js')
      const canvas=document.querySelector('canvas')
      const w=canvas.width=innerWidth,h=canvas.height=innerHeight
      const c=canvas.getContext('2d')
      const font='500 '+14*scale+'px "IBM Plex Mono",monospace'
      const faces=await document.fonts.load(font,'KITE')
      if(!faces.length)throw Error('IBM Plex Mono unavailable')
      const names=['KITE 7','GREY TERN','ELDER','NORTH SOUND','WEST STAR','JUNIPER','MARSH LIGHT','SKYLARK']
      const summary={travel:0,moves:0,leaderFrames:0,crossings:{},worstLength:0,scale,messages,font,widths:{},missing:0,selectedMissing:0,markerMoves:0,
        leaderPairs:0,leaderPairFrames:0,westStarPairs:0,leaderPairCounts:{},
        overlaps:0,inkOverlaps:0,hitOverlaps:0,sideFlips:0,selectedFlips:0,slotJumps:0,worstMissing:0,frames:[]}
      const overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
      const side=([x,y],[u,v],[a,b])=>{
        const area=(u-x)*(b-y)-(v-y)*(a-x)
        return Math.abs(area)<1e-8?0:Math.sign(area)
      }
      function intersects({a,b},{a:c,b:d}){
        for(const i of [0,1]){
          if(Math.max(a[i],b[i])<Math.min(c[i],d[i])||Math.max(c[i],d[i])<Math.min(a[i],b[i]))return false
        }
        return side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0
      }
      const slots=names.map(()=>({}))
      let previous=new Map()
      for(let frame=0;frame<=60;frame++){
        const d=(frame-30)*4
        const marks=[[380+d,220+d/2],[380-d,220+d/2],[305,168],[451,167],[282,236],[474,240],[329,295],[433,296]]
        if(drift)marks[4]=[282+frame/3,236+frame/6]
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
        const row={frame,missing:[],flips:[],jumps:[],leaderPairs:[],overlaps:0,inkOverlaps:0,hitOverlaps:0}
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
          labels.push(box);ink.push({...drawn,id});hits.push(clickable)
          const dx=(left+right)/2-x,dy=cy-y,last=previous.get(id)
          if(last){
            if(Math.sign(dx)!==Math.sign(last.dx)){
              row.flips.push(name)
              if(!id)summary.selectedFlips++
            }
            const shift=Math.hypot(dx-last.dx,dy-last.dy)
            summary.travel+=shift
            if(shift>.01)summary.moves++
            if(shift>=20)row.jumps.push(name)
          }
          current.set(id,{dx,dy})
        }
        // Measure each visible segment independently of the placement score.
        // The single-line painter starts 12 px from the marker and stops 3 px short.
        const leaders=[]
        for(const [i,box] of labels.entries()){
          const id=ink[i].id,[x,y]=marks[id]
          const dx=Math.max(box.left,Math.min(box.right,x))-x
          const dy=Math.max(box.top,Math.min(box.bottom,y))-y
          const length=Math.hypot(dx,dy)
          if(length<=17)continue
          const point=t=>[x+t*dx/length,y+t*dy/length]
          const leader={id,a:point(12),b:point(length-3)}
          for(const previous of leaders){
            if(!intersects(previous,leader))continue
            const pair=[names[previous.id],names[id]].sort()
            row.leaderPairs.push(pair)
            const key=pair.join(' × ')
            summary.leaderPairCounts[key]=(summary.leaderPairCounts[key]||0)+1
            if(pair.includes('WEST STAR'))summary.westStarPairs++
          }
          leaders.push(leader)
          for(const b of ink){
            if(b.id===id)continue
            let inside=0
            for(let t=12;t<length-3;t+=.25){
              const u=x+t*dx/length,v=y+t*dy/length
              if(u>b.left&&u<b.right&&v>b.top&&v<b.bottom)inside+=.25
            }
            if(!inside)continue
            const pair=names[id]+' → '+names[b.id]
            summary.crossings[pair]=(summary.crossings[pair]||0)+1
            summary.worstLength=Math.max(summary.worstLength,inside)
            row.crossings??=[]
            row.crossings.push([pair,inside])
          }
        }
        if(row.crossings)summary.leaderFrames++
        summary.leaderPairs+=row.leaderPairs.length
        if(row.leaderPairs.length)summary.leaderPairFrames++
        previous=current
        summary.missing+=row.missing.length
        summary.worstMissing=Math.max(summary.worstMissing,row.missing.length)
        summary.sideFlips+=row.flips.length
        summary.slotJumps+=row.jumps.length
        for(const key of ['overlaps','inkOverlaps','hitOverlaps'])summary[key]+=row[key]
        summary.frames.push(row)
        if(frame===57&&messages&&scale===1.25)summary.late=canvas.toDataURL()
        if(frame===30)summary.crossing=canvas.toDataURL()
      }
      return summary
    },{scale,messages,drift})
    const {crossing,late,frames,widths,...totals}=run
    if(late)await writeFile(out+'/messages-125-late.png',Buffer.from(late.split(',')[1],'base64'))
    await writeFile(out+'/'+(messages?'messages':'control')+'-'+scale*100+'.png',Buffer.from(crossing.split(',')[1],'base64'))
    report.runs.push({...totals,widths,frames})
    console.log(totals)
  }
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  if(!process.argv.includes('--baseline')){
    const reference=drift?'leader-edges/moving-before.json':'chart-caption-hits/report.json'
    const previous=JSON.parse(await readFile('docs/evidence/'+reference,'utf8'))
    const comparison=JSON.parse(await readFile('docs/evidence/leader-pairs/comparison.json','utf8'))
    const limits=comparison.after[drift?'drift':'fixed'].runs
    for(const run of report.runs){
      const old=previous.runs.find(r=>r.scale===run.scale&&r.messages===run.messages)
      assert.equal(run.leaderFrames,0)
      const limit=limits.find(r=>r.scale===run.scale&&r.messages===run.messages)
      // Repeated small shifts never reach the 20px jump counter.
      for(const key of ['leaderPairs','westStarPairs','moves','sideFlips','slotJumps'])
        assert.ok(run[key]<=limit[key],key+' increased at '+run.scale+' messages='+run.messages)
      assert.ok(run.travel<=limit.travel+1,'total caption travel increased')
      if(drift){
        assert.ok(run.leaderPairs<=old.leaderPairs&&run.westStarPairs<=old.westStarPairs)
        assert.ok(!run.frames.some(f=>f.flips.includes('WEST STAR')))
      }else assert.ok(run.westStarPairs<=1,'West Star leader repeatedly crosses another leader')
      assert.equal(run.leaderPairCounts['MARSH LIGHT × WEST STAR']??0,0)
      assert.ok(run.sideFlips<=old.sideFlips&&run.slotJumps<=old.slotJumps)
    }
  }
  assert.ok(report.runs.every(run=>!run.markerMoves&&!run.overlaps&&!run.inkOverlaps&&!run.hitOverlaps&&!run.missing&&!run.selectedFlips))
}finally{await browser.close()}
