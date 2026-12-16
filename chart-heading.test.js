import test from 'node:test'
import assert from 'node:assert/strict'
import {chartCanvas} from './test-support/chart-canvas.js'
import {chart} from './chart.js'
import {startCareerPatrol} from './captain-patrol.js'
import {forecast,order} from './sim.js'
import {previewHeading} from './detour-preview.js'

for(const [mission,seed,heading,caption] of [
  ['survey',8,21,'LINDEN · SURVEY · 06:20 UTC'],
  ['recovery',10,328,'RECORDER · PICKUP · 06:18 UTC'],
  ['onward',7,0,'LARK · PICKUP · 06:15 UTC']
])test('Heading review isolates both tracks and retains '+caption,t=>{
  const s=startCareerPatrol(mission,false,seed,mission==='survey')
  const canvas=chartCanvas(t)
  canvas.clientWidth=1440
  canvas.clientHeight=900
  const ctx=canvas.getContext('2d'),map=chart(canvas)
  map.adjust('reset',s)
  function draw(draft){
    const labels=[],tracks=[],stack=[]
    let dash='',count=0
    ctx.save=()=>stack.push(dash)
    ctx.restore=()=>{dash=stack.pop()}
    ctx.setLineDash=d=>{dash=d.join(',')}
    ctx.beginPath=()=>{count=0}
    ctx.lineTo=()=>count++
    ctx.stroke=()=>{
      if(ctx.strokeStyle==='#ffce77'||ctx.strokeStyle==='#b8eeed')
        tracks.push({ink:ctx.strokeStyle,dash,count})
    }
    ctx.fillText=label=>labels.push(label)
    map.draw(s,null,forecast(s),null,draft)
    assert.ok(labels.includes(caption),labels.join(' | '))
    const guide=tracks.some(p=>p.dash==='7,5'&&p.count===1)
    assert.equal(guide,!draft,'Dashed link to destination')
    if(draft){
      assert.ok(tracks.some(p=>p.ink==='#b8eeed'&&p.dash==='1,5'&&p.count>1),'Dotted current forecast')
      assert.ok(tracks.some(p=>p.ink==='#ffce77'&&!p.dash&&p.count>1),'Solid proposal')
    }
  }
  draw()
  draw(previewHeading(s,heading))
  draw()
  draw(previewHeading(s,120))
  order(s,'heading',120)
  draw()
})
