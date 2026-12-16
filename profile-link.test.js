import test from 'node:test'
import assert from 'node:assert/strict'
import {nearestTime,profileLink} from './profile-link.js'
import {startEncounter} from './planner.js'
import {order} from './sim.js'
import {depthAhead} from './depth-ahead.js'
import {liveForecast} from './live-forecast.js'

const points=[
  {t:0,x:-200,y:80},
  {t:20,x:-172,y:80},
  {t:90,x:-100,y:80},
  {t:110,x:-80,y:80},
  {t:130,x:-100,y:80}
]

test('pick a sample index, resolving equal distances and repeat visits to the earlier time',()=>{
  assert.equal(nearestTime(points,-90,80,.5),2)
  assert.equal(nearestTime(points,-89.99,80,.5),3)
  assert.equal(nearestTime(points,-100,80,.5),2)
  // A long segment passing through the pointer has no nearby sample.
  assert.equal(nearestTime(points,-136,80,.5),-1)
})

test('hit radius and own-boat exclusion use CSS pixels at the current chart scale',()=>{
  assert.equal(nearestTime(points,-100,94,.5),2)
  assert.equal(nearestTime(points,-100,94.01,.5),-1)
  assert.equal(nearestTime(points,-100,94,1),-1)
  assert.equal(nearestTime(points,-110,90,.5),-1)
  assert.equal(nearestTime(points,-200,80,.5),-1)
  assert.equal(nearestTime(points,-172.01,80,.5),-1)
  assert.equal(nearestTime(points,-172,80,.5),-1)
  assert.equal(nearestTime(points,-171.99,80,.5),1)
  assert.equal(nearestTime(points,-172,80,1),1)
})

test('invalid input cannot select a forecast time',()=>{
  for(const missing of [undefined,null,[],[points[0]]]){
    assert.equal(nearestTime(missing,-100,80,.5),-1)
  }
  for(const n of [NaN,Infinity,-Infinity]){
    assert.equal(nearestTime(points,n,80,.5),-1)
    assert.equal(nearestTime(points,-100,n,.5),-1)
    assert.equal(nearestTime(points,-100,80,n),-1)
  }
  for(const scale of [0,-1,undefined])assert.equal(nearestTime(points,-100,80,scale),-1)
})

test('Norway chart inspection picks exact seconds between five-second chart marks without issuing orders',()=>{
  const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
  order(s,'heading',85)
  const before=structuredClone(s)
  const samples=depthAhead(s),chart=liveForecast(s)
  const copy=structuredClone(samples)
  for(const t of [57,111,197,343]){
    const {x,y}=samples[t]
    assert.ok(!chart.points.some(point=>point.t===t))
    assert.equal(nearestTime(samples,x,y,.08),t)
  }
  assert.equal(nearestTime(samples,samples[5].x,samples[5].y,.08),-1)
  assert.deepEqual(samples,copy)
  assert.deepEqual(s,before)
})

test('world coordinates must be finite numbers even at the chart origin',()=>{
  const line=[{x:-50,y:-50,t:0},{x:0,y:0,t:1}]
  for(const invalid of [null,'0',false,undefined]){
    assert.equal(nearestTime(line,invalid,0,1),-1)
    assert.equal(nearestTime(line,0,invalid,1),-1)
  }
})

function overlay(){
  const canvas={offsetLeft:17,offsetTop:33,clientLeft:2,clientTop:1}
  const classes=new Set()
  const marker={hidden:true,style:{setProperty(key,value){this[key]=value}},classList:{
    toggle(name,on){if(on)classes.add(name);else classes.delete(name)}
  }}
  const view={X:x=>x+250,Y:y=>160-y,w:300,h:200,mini:false}
  return {canvas,classes,marker,view,link:profileLink(canvas,marker)}
}

test('chart hover selects the matching time, clears on leave and stops after closing',()=>{
  const {link,marker,view}=overlay()
  const visits=[]
  function inspect(i){
    visits.push(i)
    link.select(points,i<0?0:i,inspect)
  }
  assert.equal(link.active,false)
  link.select(points,0,inspect)
  link.frame(view)
  link.hover({x:-100,y:81},1)
  assert.equal(marker.textContent,'+1:30')
  link.hover({x:-80,y:80},1)
  assert.equal(marker.textContent,'+1:50')
  link.hover(null)
  assert.equal(marker.textContent,'')
  link.hover(points[0],1)
  link.select(null)
  assert.equal(link.active,false)
  assert.equal(marker.hidden,true)
  link.hover(points[2],1)
  assert.deepEqual(visits,[2,3,-1,-1])
})

test('marker follows current canvas borders, pan and inset without layout reads on scrub',()=>{
  const {canvas,link,marker,classes,view}=overlay()
  const samples=points.map((p,i)=>({...p,grounded:i===2}))
  link.select(samples,2)
  assert.equal(marker.hidden,true)
  link.frame(view)
  assert.equal(marker.hidden,false)
  assert.equal(marker.style.transform,'translate(169px,114px)')
  assert.ok(classes.has('risk'))
  canvas.offsetLeft=50
  canvas.offsetTop=8
  link.select(samples,3)
  assert.equal(marker.style.transform,'translate(189px,114px)')
  assert.ok(!classes.has('risk'))
  link.frame({...view,X:x=>x+200,Y:y=>180-y,mini:true})
  assert.equal(marker.style.transform,'translate(172px,109px)')
  assert.equal(marker.textContent,'+1:50')
  assert.ok(classes.has('below'))
  link.frame(view)
  assert.equal(marker.textContent,'+1:50')
  link.select(samples,0)
  assert.ok(classes.has('near'))
  assert.equal(marker.textContent,'')
  link.select(samples,2)
  assert.ok(!classes.has('near'))
})

test('offscreen picks stay hidden and draft frames suspend both directions',()=>{
  const {link,marker,view}=overlay()
  const visits=[]
  link.select(points,2,i=>visits.push(i))
  for(const outside of [{X:()=>-1},{X:()=>301},{Y:()=>-1},{Y:()=>201}]){
    link.frame({...view,...outside})
    assert.equal(marker.hidden,true)
  }
  link.frame(view)
  assert.equal(marker.hidden,false)
  // A measurement can begin without a pointerleave. End the preview immediately.
  link.hover(points[3],1)
  link.frame(null)
  assert.deepEqual(visits,[3,-1])
  assert.equal(marker.hidden,true)
  link.hover(points[3],1)
  assert.deepEqual(visits,[3,-1,-1])
  link.frame(view)
  assert.equal(marker.hidden,false)
  link.hover(points[3],1)
  assert.deepEqual(visits,[3,-1,-1,3])
})

test('a near timestamp needs room for the own-boat name and leader',()=>{
  const {link,marker,view,classes}=overlay()
  const points=[{t:0,x:0,y:0},{t:60,x:2,y:6}]
  link.select(points,1)
  link.frame(view)
  assert.ok(classes.has('near'))
  assert.equal(marker.hidden,false)
  assert.equal(marker.textContent,'')
  link.frame({...view,w:380})
  assert.equal(marker.textContent,'+1:00')
})

test('live warning keeps a clear center while inspection stays at a fixed offset',()=>{
  const {link,marker,view,classes}=overlay()
  link.select(points,2)
  link.frame({...view,warning:points[2]})
  assert.ok(classes.has('aroundWarning'))
  assert.equal(marker.style['--warningX'],'14px')
  assert.equal(marker.style['--warningY'],'14px')
  link.frame({...view,warning:{x:-92,y:90}})
  assert.equal(marker.style['--warningX'],'22px')
  assert.equal(marker.style['--warningY'],'4px')
  assert.ok(classes.has('below'))
  assert.equal(marker.style.transform,'translate(169px,114px)')
  assert.equal(marker.textContent,'+1:30')
  link.select(points,1)
  assert.ok(!classes.has('aroundWarning'))
  link.select(points,2)
  link.frame(view)
  assert.ok(!classes.has('below'))
  assert.ok(!classes.has('aroundWarning'))
})
test('the chart ends at the last surviving profile sample even between five-second marks',()=>{
  for(const seed of [1,2,1987]){
    const s=startEncounter(seed,false,0,true,'ocean207-2','manual')
    order(s,'depth',220)
    const samples=depthAhead(s)
    const {t,x,y}=samples.at(-1)
    assert.ok(t<360)
    const path=liveForecast(s).points
    assert.deepEqual(path.at(-1),{t,x,y})
    assert.ok(path.at(-2).t<t)
  }
})

test('a surface storm marks the chart ring and clears on a safe sample',()=>{
  const {link,view,classes}=overlay()
  const samples=[points[0],{...points[1],storm:true},points[2]]
  link.select(samples,1)
  link.frame(view)
  assert.ok(classes.has('risk'))
  link.select(samples,2)
  assert.ok(!classes.has('risk'))
})

test('the wider ring fits the inset and its leader never crosses a nearby warning',()=>{
  const {link,marker,view}=overlay()
  link.select(points,2)
  link.frame({...view,w:160,warning:points[2]})
  assert.ok(marker.hidden)
  const near=[points[0],{t:2,x:-194,y:80}]
  link.select(near,1)
  link.frame({...view,warning:{x:-182,y:80}})
  assert.equal(marker.hidden,false)
  assert.equal(marker.textContent,'')
})

test('only a nearby warning at a different second qualifies the cursor time',()=>{
  const {link,marker,view}=overlay()
  link.select(points,2)
  for(const [warning,expected] of [
    [points[2],'+1:30'],[points[4],'Cursor +1:30'],[points[1],'+1:30'],[null,'+1:30']
  ]){
    link.frame({...view,warning})
    assert.equal(marker.textContent,expected)
  }
  link.frame({...view,w:230,warning:points[4]})
  assert.ok(!marker.hidden)
  assert.equal(marker.textContent,'')
})
