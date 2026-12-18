// OUT=results/crossing-labels node tools/crossing-labels.mjs
// OUT=results/desktop-labels node tools/crossing-labels.mjs --desktop
// Synthetic CSS-pixel stress test, not a game replay or player study.
// Chart.js uses fixed 14px canvas text. Larger sizes here simulate scaling
// that text in isolation, without changing zoom, reservations or markers.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const drift=process.argv.includes('--drift')
const desktop=process.argv.includes('--desktop')
const out=process.env.OUT||(desktop?'results/desktop-labels':'results/crossing-labels')
await mkdir(out,{recursive:true})
const source=await readFile(process.env.SOURCE||'chart-labels.js')
const font=await readFile('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')
const viewports=desktop?[{width:1440,height:900},{width:1920,height:1080}]:[{width:760,height:460}]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage({viewport:viewports[0]})
  await p.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/labels.js')return route.fulfill({body:source,contentType:'text/javascript'})
    if(path==='/mono.woff2')return route.fulfill({body:font,contentType:'font/woff2'})
    return route.fulfill({contentType:'text/html',body:'<style>@font-face{font-family:"IBM Plex Mono";font-weight:500;src:url(/mono.woff2)}body{margin:0}</style><canvas></canvas>'})
  })
  await p.goto('http://localhost/')
  const report={description:'Synthetic fixed zoom. Frames 0–60, selected vessel crosses the second at frame 30. Five message rectangles accumulate at frames 10–50. Control has none. No gameplay or human input.',
    westStar:drift?'Moves from (282,236) to (302,246) over 60 intervals in CSS pixels':'Fixed at (282,236)',
    leaderMethod:'Unordered pairs of trimmed leader centerlines per frame. Includes endpoint touches and collinear overlap. Nonintersecting gaps under 1 CSS px counted separately. Ignores stroke thickness.',
    browser:browser.version(),sha256:createHash('sha256').update(source).digest('hex'),runs:[]}
  if(desktop){
    report.description='Synthetic fixed zoom. Eight labels, selected KITE 7 crosses GREY TERN at frame 30 of 0–60. Five opaque message rectangles throughout. Coordinates relative to a centered 760 × 460 reference area. Only canvas font size scales.'
    report.viewports=viewports
  }else report.viewport=viewports[0]
  const scales=desktop?[1,1.2,1.5]:[1,1.25,1.5]
  const messageModes=desktop?[true]:[false,true]
  for(const viewport of viewports)for(const messages of messageModes)for(const scale of scales){
    if(desktop&&scale===scales[0])await p.setViewportSize(viewport)
    const run=await p.evaluate(async({scale,messages,drift,desktop})=>{
      const {paintLabels}=await import('/labels.js')
      const canvas=document.querySelector('canvas')
      const w=canvas.width=innerWidth,h=canvas.height=innerHeight
      const c=canvas.getContext('2d')
      const font='500 '+14*scale+'px "IBM Plex Mono",monospace'
      const faces=await document.fonts.load(font,'KITE')
      if(!faces.length)throw Error('IBM Plex Mono unavailable')
      const names=['KITE 7','GREY TERN','ELDER','NORTH SOUND','WEST STAR','JUNIPER','MARSH LIGHT','SKYLARK']
      const summary={clip:[],nearPairs:0,excursions:0,geometry:[],endTravel:0,endJump:0,rerouted:0,extraLength:0,maxExtra:0,travel:0,moves:0,leaderFrames:0,crossings:{},worstLength:0,scale,messages,font,widths:{},missing:0,selectedMissing:0,markerMoves:0,
        leaderPairs:0,leaderPairFrames:0,westStarPairs:0,leaderPairCounts:{},
        overlaps:0,inkOverlaps:0,hitOverlaps:0,sideFlips:0,selectedFlips:0,slotJumps:0,worstMissing:0,frames:[]}
      if(desktop)Object.assign(summary,{viewport:{width:w,height:h},outOfBounds:0})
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
      // Record the painted line once, ignoring the thicker outline.
      const segments=[]
      let a,b
      for(const method of ['moveTo','lineTo','stroke']){
        const draw=c[method].bind(c)
        c[method]=(...args)=>{
          if(method==='moveTo')a=args
          if(method==='lineTo')b=args
          if(method==='stroke'&&c.lineWidth<=1.5)segments.push({a,b})
          return draw(...args)
        }
      }
      function distance([x,y],{a:[u,v],b:[s,t]}){
        const dx=s-u,dy=t-v
        const f=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
        return Math.hypot(x-u-f*dx,y-v-f*dy)
      }
      const ends=new Map(),priorEnds=new Map()
      const slots=names.map(()=>({}))
      let previous=new Map()
      for(let frame=0;frame<=60;frame++){
        const d=(frame-30)*4
        const marks=[[380+d,220+d/2],[380-d,220+d/2],[305,168],[451,167],[282,236],[474,240],[329,295],[433,296]]
        if(drift)marks[4]=[282+frame/3,236+frame/6]
        // Translate the whole cluster to preserve the original local crowding.
        const ox=desktop?w/2-380:0,oy=desktop?h/2-230:0
        if(desktop)for(const mark of marks){mark[0]+=ox;mark[1]+=oy}
        const blocks=marks.map(([x,y],i)=>({marker:i?{x,y}:undefined,left:x-19,right:x+19,top:y-19,bottom:y+19}))
        const count=desktop?5:messages?Math.floor(frame/10):0
        for(let i=0;i<Math.min(5,count);i++)blocks.push({left:526+ox,right:752+ox,top:68+i*38+oy,bottom:102+i*38+oy,opaque:true})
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
        segments.length=0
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
          if(desktop&&[box,drawn,clickable].some(b=>!(b.left>=0&&b.right<=w&&b.top>=0&&b.bottom<=h))){
            summary.outOfBounds++
            row.outOfBounds??=[]
            row.outOfBounds.push(name)
          }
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
        summary.geometry.push([marks,labels,hits])
        const leaders=[]
        for(const [i,box] of labels.entries()){
          const id=ink[i].id,[mx,my]=marks[id]
          const direct=Math.hypot(Math.max(box.left,Math.min(box.right,mx))-mx,
            Math.max(box.top,Math.min(box.bottom,my))-my)-15
          if(direct<=2)continue
          const {a,b}=segments[leaders.length]
          const [x,y]=a,dx=b[0]-x,dy=b[1]-y,length=Math.hypot(dx,dy)
          const offset=Math.hypot(x-mx,y-my)-12
          if(offset<-.01||offset>2.01||Math.abs((x-mx)*dy-(y-my)*dx)>.01)throw Error('Unexpected leader origin')
          const last=ends.get(id)
          if(last){
            const jump=Math.hypot(b[0]-last[0],b[1]-last[1])
            const prior=priorEnds.get(id)
            if(prior&&jump>=50&&Math.hypot(last[0]-prior[0],last[1]-prior[1])>=50&&
              Math.hypot(b[0]-prior[0],b[1]-prior[1])<=10)summary.excursions++
            priorEnds.set(id,last)
            summary.endTravel+=jump
            summary.endJump=Math.max(summary.endJump,jump)
          }
          ends.set(id,b)
          // Compare the same routed lengths as before the paint-only trim.
          // The new painter keeps 85% or removes six px at the caption.
          const trimmed=offset>.01
          const original=trimmed?Math.min(length+offset+6,(length+offset)/.85):length

          if(trimmed&&Math.abs(offset-Math.min(2,original*.1))>.01)throw Error('Unexpected marker gap')
          if(Math.abs(original-direct)>.01){
            summary.rerouted++
            summary.extraLength+=original-direct
            summary.maxExtra=Math.max(summary.maxExtra,original-direct)
            row.routes??=[]
            row.routes.push({name:names[id],a,b,extra:original-direct})
          }
          const leader={id,a,b}
          for(const previous of leaders){
            const pair=[names[previous.id],names[id]].sort()
            const gap=intersects(previous,leader)?0:Math.min(distance(a,previous),distance(b,previous),
              distance(previous.a,leader),distance(previous.b,leader))
            if(pair[0]==='GREY TERN'&&pair[1]==='MARSH LIGHT'){
              row.marshGap=gap
              if(frame>=45&&scale===1.25&&messages)row.trace={previous,leader}
            }
            if(gap>0){
              if(gap<1){
                summary.nearPairs++
                row.near??=[]
                row.near.push({pair,gap})
              }
              continue
            }
            row.leaderPairs.push(pair)
            const key=pair.join(' × ')
            summary.leaderPairCounts[key]=(summary.leaderPairCounts[key]||0)+1
            if(pair.includes('WEST STAR'))summary.westStarPairs++
          }
          leaders.push(leader)
          for(const b of ink){
            if(b.id===id)continue
            let inside=0
            for(let t=0;t<length;t+=.25){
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
        if(segments.length!==leaders.length)throw Error('Leader count changed')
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
        if(frame>=45&&messages&&scale===1.25)summary.clip.push({frame,marks,png:canvas.toDataURL()})
        if(frame===57&&messages&&scale===1.25)summary.late=canvas.toDataURL()
        if(!desktop&&frame===58&&messages&&scale===1.5)summary.west=canvas.toDataURL()
        if(frame===30)summary.crossing=canvas.toDataURL()
      }
      return summary
    },{scale,messages,drift,desktop})
    if(desktop)assert.deepEqual(run.viewport,viewport)
    const {crossing,late,west,clip,frames,widths,geometry,...totals}=run
    if(clip.length)await writeFile(out+'/clip.json',JSON.stringify({sha256:report.sha256,drift,clip}))
    totals.geometryHash=createHash('sha256').update(JSON.stringify(geometry)).digest('hex')
    if(west)await writeFile(out+'/west.png',Buffer.from(west.split(',')[1],'base64'))
    if(late)await writeFile(out+'/messages-125-late.png',Buffer.from(late.split(',')[1],'base64'))
    await writeFile(out+'/'+(desktop?viewport.width+'x'+viewport.height+'-':'')+(messages?'messages':'control')+'-'+scale*100+'.png',Buffer.from(crossing.split(',')[1],'base64'))
    report.runs.push({...totals,widths,frames})
    console.log(totals)
  }
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  if(desktop){
    for(const run of report.runs){
      assert.equal(run.outOfBounds,0)
      assert.equal(run.selectedMissing,0)
      for(const key of ["missing","overlaps","inkOverlaps","hitOverlaps","markerMoves"])assert.equal(run[key],0,key)
    }
  }else if(!process.argv.includes('--baseline')){
    const reference=drift?'leader-edges/moving-before.json':'chart-caption-hits/report.json'
    const previous=JSON.parse(await readFile('docs/evidence/'+reference,'utf8'))
    const comparison=JSON.parse(await readFile('docs/evidence/leader-pairs/comparison.json','utf8'))
    const limits=comparison.after[drift?'drift':'fixed'].runs
    const current=JSON.parse(await readFile('docs/evidence/west-star/metrics.json','utf8')).new.runs
    assert.ok(report.runs.reduce((sum,r)=>sum+r.nearPairs,0)<=(drift?10:16),'subpixel pairs increased')
    for(const run of report.runs){
      const old=previous.runs.find(r=>r.scale===run.scale&&r.messages===run.messages)
      assert.equal(run.leaderFrames,0)
      assert.equal(run.westStarPairs,0)
      assert.equal(run.excursions,0)
      const main=current.find(r=>r.drift===drift&&r.messages===run.messages&&r.scale===run.scale)
      assert.equal(run.geometryHash,main.geometryHash)
      for(const key of ['leaderPairs','endTravel','slotJumps'])assert.ok(run[key]<=main[key]+1e-6,key)
      if(run.messages&&run.scale===1.25)assert.ok(run.frames[57].marshGap>=2)
      assert.ok(run.maxExtra<=125)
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
