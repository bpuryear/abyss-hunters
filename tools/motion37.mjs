// From a repository root with npm ci and Chromium. No server needed.
// node tools/motion37.mjs
// ROOT=/tmp/checkout-at-09b2553 node tools/motion37.mjs
// ROOT selects the code under test. Both runs use this installation's fonts
// and dependencies. One draw per game second measures placement, not FPS.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
const require=createRequire(resolve('package.json'))
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const root=resolve(process.env.ROOT||'.')
const source=buildSync({
  stdin:{resolveDir:root,contents:`
    export {chart} from './chart.js'
    export {forecast,sortie,step,order} from './sim.js'
    export {newTheatre} from './breakwater.js'
    export {prepareCrossing} from './crossing.js'
  `},
  nodePaths:[resolve('node_modules')],bundle:true,write:false,format:'iife',globalName:'game'
}).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const viewport={width:900,height:550}
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  await page.setContent('<body style="margin:0"><canvas style="width:900px;height:550px"></canvas></body>')
  for(const [family,weight] of [['IBM Plex Mono',500],['Libre Franklin',600],['Libre Baskerville',400]]){
    const name=family.toLowerCase().replaceAll(' ','-')
    const data=readFileSync('node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+weight+'-normal.woff2','base64')
    await page.addStyleTag({content:`@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`})
  }
  await page.addScriptTag({content:source})
  const runs=await page.evaluate(async()=>{
    await Promise.all([...document.fonts].map(f=>f.load()))
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
    const labels=[],fill=ctx.fillText.bind(ctx)
    ctx.fillText=(text,x,y,...rest)=>{
      const p=ctx.getTransform().transformPoint({x,y})
      const width=ctx.measureText(text).width
      const left=p.x-width*(ctx.textAlign==='right'?1:ctx.textAlign==='center'?.5:0)
      labels.push({text,x:left,right:left+width,y:p.y})
      fill(text,x,y,...rest)
    }
    function run(waypoint){
      const s=game.prepareCrossing(game.sortie(game.newTheatre(1987,2),0))
      const map=game.chart(canvas)
      map.adjust('reset',s)
      game.order(s,'waypoint',waypoint)
      const result={waypoint,frames:0,active:0,afterHandoff:0,missing:0,etaExpected:0,etaShown:0,overlap:0,
        moves:0,jumpsOver30:0,maxJump:0,changes:[]}
      let last
      for(let i=0;i<130;i++){
        if(s.time!==i||s.result)throw Error('Fixture changed at tick '+i)
        labels.length=0
        const projection=game.forecast(s)
        map.draw(s,'C04',projection)
        const mark=labels.find(l=>l.text.startsWith('W1'))
        result.frames++
        if(!s.battle.waypoint){
          if(mark)throw Error('Stale W1 after handoff at '+i)
          result.afterHandoff++;game.step(s);continue
        }
        result.active++
        if(Number.isFinite(projection.waypointArrival))result.etaExpected++
        if(!mark)result.missing++
        else{
          if(mark.text.includes('+'))result.etaShown++
          // Conservative nominal text boxes, ignoring strokes and leader lines.
          if(labels.some(l=>l!==mark&&Math.abs(l.y-mark.y)<14&&l.x<mark.right&&l.right>mark.x))result.overlap++
        }
        const now=mark?[Math.round(mark.x),Math.round(mark.y),mark.text.includes('+')?'eta':'short']:null
        if(String(last)!==String(now))result.changes.push([i,now])
        // Count only adjacent visible frames. Reappearance is not a measured jump.
        if(last&&now){
          const jump=Math.hypot(now[0]-last[0],now[1]-last[1])
          if(jump>0)result.moves++
          if(jump>30)result.jumpsOver30++
          result.maxJump=Math.max(result.maxJump,Math.round(jump))
        }
        last=now
        game.step(s)
      }
      return result
    }
    return [[0,1100],[-500,900]].map(run)
  })
  console.log(JSON.stringify({version:JSON.parse(readFileSync(resolve(root,'package.json'))).version,
    chromium:browser.version(),viewport,seed:1987,runs},null,2))
  for(const r of runs){
    assert.equal(r.frames,130)
    assert.ok(r.etaExpected>0,'fixture must include a predicted arrival')
    if(!process.env.ROOT){
      assert.ok(r.maxJump<=30,'W1 moved more than 30 CSS pixels')
      assert.equal(r.missing,0,'W1 disappeared')
      assert.equal(r.etaShown,r.etaExpected,'W1 time missing')
      assert.equal(r.overlap,0,'W1 overlaps a caption')
    }
  }
}finally{await browser.close()}
