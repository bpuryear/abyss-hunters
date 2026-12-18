import test from 'node:test'
import assert from 'node:assert/strict'
import {chart} from './chart.js'
import {startEncounter} from './planner.js'
import {chartCanvas} from './test-support/chart-canvas.js'

for(const [view,disclosure] of [
  ['patrol','SYMBOLS ENLARGED'],
  ['hulls','HULL SCALE'],
  ['pair','SYMBOLS ENLARGED'],
  ['inset','ENLARGED']
]){
  test('Open ocean '+view+' ruler discloses symbol scale and matches plotted distance',t=>{
    const canvas=chartCanvas(t),c=canvas.getContext('2d')
    const s=startEncounter(1987,false,0,true,'ocean')
    let plotted
    const map=chart(canvas,p=>plotted=p,null,()=>true)
    map.adjust('reset',s)
    const inset=view==='inset'
    if(inset){
      map.setInset(true)
      canvas.clientWidth=333
      canvas.clientHeight=268
    }else if(view!=='patrol')map.adjust(view,s)

    const h=canvas.clientHeight
    const left=inset?12:22,baseline=h-(inset?8:48)
    let label,right,start,span
    c.fillText=(text,x,y)=>{
      if(text.endsWith(' wide'))span=text
      if(x===left&&y===baseline-(inset?6:21))label=text
    }
    c.strokeRect=(x,y,width,height)=>{
      if(!inset&&x===left&&y===baseline-5&&height===5)right=x+width
    }
    c.moveTo=(x,y)=>{start={x,y}}
    c.lineTo=(x,y)=>{
      if(inset&&start?.x===left&&start.y===baseline&&y===baseline&&x>left)right=x
    }
    map.draw(s,null,{points:[]},'G2')

    // Read both ends back through chart input, independently of its zoom math.
    function point(offsetX){
      const e={offsetX,offsetY:baseline,pointerId:1}
      plotted=null
      canvas.onpointerdown(e)
      canvas.onpointerup(e)
      assert.ok(plotted)
      return plotted
    }
    assert.ok(right>left&&right<=canvas.clientWidth,'missing or clipped ruler')
    const a=point(left),b=point(right)
    const distance=Math.hypot(b.x-a.x,b.y-a.y)
    const match=label?.match(/^([\d.]+) (km|m)\b/)
    assert.ok(match,'expected a distance at the ruler')
    const metres=Number(match[1])*(match[2]==='km'?1000:1)
    assert.ok(Math.abs(distance-metres)<1e-6,`${label} spans ${distance} m`)
    if(!inset){
      const width=distance*canvas.clientWidth/(right-left)
      const metric=span.match(/^([\d.]+) (km|m) wide$/)
      assert.ok(metric)
      const factor=metric[2]==='km'?1000:1
      assert.ok(Math.abs(width-Number(metric[1])*factor)<=(factor===1?.5:50))
    }
    assert.ok(label.includes(disclosure),`expected ${disclosure} in ${label}`)
  })
}

test('patrol grid keeps the scale clear at several helm heights without erasing the ticks',async t=>{
  const {startCareerPatrol}=await import('./captain-patrol.js')
  const s=startCareerPatrol('wolf')
  const canvas=chartCanvas(t),c=canvas.getContext('2d')
  Object.assign(canvas,{clientWidth:1440,clientHeight:862,closest:()=>true})
  const helm={left:16,right:405,top:675,bottom:862,panel:'helm'}
  const map=chart(canvas,null,null,undefined,undefined,null,null,null,null,()=>[helm])
  map.adjust('reset',s)
  const ticks=[],labels=[]
  let legend
  c.fillRect=(x,y,w,h)=>{if(x===14&&w===211)legend=[y,y+h]}
  c.fillText=(text,x,y)=>{if(x===14&&/^-?\d+$/.test(text))labels.push(y)}
  c.lineTo=(x,y)=>{if(x===10)ticks.push(y)}
  let original
  for(const top of [675,620,566]){
    helm.top=top
    ticks.length=labels.length=0
    map.draw(s,null,{points:[]})
    assert.ok(labels.length>1&&ticks.length>labels.length)
    assert.ok(legend[1]<=top-10) // Nearby contacts can lift the scale farther.
    for(const y of labels)assert.ok(y+9<legend[0]||y-17>legend[1])
    original??=ticks.slice()
    assert.deepEqual(ticks,original)
  }
})
