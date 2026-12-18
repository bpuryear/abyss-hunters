import test from 'node:test'
import assert from 'node:assert/strict'
import {placeLabels,groupMarkers,paintLabels} from './chart-labels.js'

const box=(x,y)=>({left:x-18,right:x+18,top:y-18,bottom:y+18})
const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top

test('coincident markers retain separate text boxes and fixed origins',()=>{
  const marks=[88,52,75,72,53,84].map(width=>Object.freeze({x:305,y:170,width}))
  const blocks=[box(305,170),box(243,170)]
  const placed=placeLabels(marks,blocks,600,400)
  assert.equal(placed.length,marks.length)
  for(const [i,p] of placed.entries()){
    assert.equal(p.item,marks[i])
    assert.ok(![...blocks,...placed.slice(0,i)].some(b=>overlaps(p,b)))
  }
})

test('a stationary caption keeps its slot until obstructed',()=>{
  const slot={}
  const place=(side,blocks=[])=>placeLabels([{x:340,y:200,width:86,slot,side}],blocks,700,440)[0]
  const first=place(1)
  assert.equal(place(-1).left,first.left)
  const obstacle=box(first.left+30,first.cy)
  const next=place(1,[obstacle])
  assert.ok(!overlaps(next,obstacle))
  assert.deepEqual(place(1),next)
})

test('long names at the right edge flip inside the chart without clipping',()=>{
  const [placed]=placeLabels([{x:590,y:201,width:110}],[],600,400)
  assert.ok(placed.right<590&&placed.left>=34)
  assert.equal(placed.right-placed.left,110)
  assert.deepEqual(placeLabels([{x:610,y:201,width:110}],[],600,400),[])
})

test('one-line vessel captions leave the full 24px click areas separate',()=>{
  const marks=[140,162].map(y=>({x:305,y,width:95,height:20,hit:{}}))
  const placed=placeLabels(marks,[],600,400)
  assert.equal(placed.length,2)
  const [a,b]=placed
  assert.ok(a.right<b.left||b.right<a.left||Math.abs(a.cy-b.cy)>=24)
})

test('two vessels at the same point keep one origin and independently clickable names',async t=>{
  const {chart}=await import('./chart.js')
  const {chartCanvas}=await import('./test-support/chart-canvas.js')
  const {startEncounter}=await import('./planner.js')
  const s=startEncounter(7,false,0,true,'ocean204-2','manual')
  const vessel=s.contacts.find(v=>v.name==='Petrel')
  const traffic=s.contacts.find(v=>v.role==='Traffic')
  traffic.x=vessel.x
  traffic.y=vessel.y
  const canvas=chartCanvas(t),c=canvas.getContext('2d')
  const labels=[],symbols=[],selected=[]
  const map=chart(canvas,()=>assert.fail('caption click issued a helm order'),id=>selected.push(id))
  map.adjust('reset',s)
  c.translate=(x,y)=>symbols.push([x,y])
  c.fillText=(text,x,y)=>{
    if(/^(PETREL|ROYAL VIKING STAR)/.test(text))labels.push({text,x,y})
  }
  for(const focus of [null,vessel,traffic,null]){
    labels.length=symbols.length=0
    map.draw(s,focus?.id??null,{points:[]})
    assert.equal(labels.length,2)
    assert.ok(symbols.some(([x,y],i)=>x>0&&y>0&&symbols.slice(i+1).some(([a,b])=>x===a&&y===b)))
    for(const {text,x,y} of labels){
      const contact=text.startsWith('PETREL')?vessel:traffic
      assert.equal(text.endsWith(' km'),contact===focus,text)
      for(const dx of [1,c.measureText(text).width-1]){
        const event={pointerId:1,offsetX:x+dx,offsetY:y-5}
        canvas.onpointerdown(event)
        canvas.onpointerup(event)
        assert.equal(selected.pop(),contact.id)
      }
    }
  }
})

test('a new caption moves off a retained vertical leader',()=>{
  const first={x:350,y:160,width:100,slot:{dx:-50,dy:120}}
  const next={x:180,y:220,width:180,slot:{dx:27,dy:0}}
  const placed=placeLabels([first,next],[box(350,160),box(180,220)],700,440)
  assert.equal(placed.length,2)
  const [a,b]=placed
  assert.equal(a.endX,350)
  assert.equal(a.endY,270)
  assert.ok(b.right<a.endX||b.left>a.endX||b.bottom<first.y||b.top>a.endY)
})

test('a new caption can use the gap above a wide panel on its first frame',()=>{
  const panel={left:140,right:600,top:120,bottom:400}
  const item={x:380,y:300,width:128,slot:{},hit:{}}
  const [placed]=placeLabels([item],[panel],600,400)
  assert.ok(placed.bottom<panel.top)
  assert.equal(placeLabels([item],[panel],600,400)[0].cy,placed.cy)
})

test('a long name can stay on its own side when its normal gap misses the margin',()=>{
  for(const side of [-1,1]){
    const x=side<0?282:760-6-248,y=236
    const item={x,y,side,width:227,slot:{},hit:{}}
    const occupied=side<0?{left:x+20,right:760}:{left:0,right:x-20}
    const blocks=[box(x,y),{...occupied,top:0,bottom:460}]
    const [placed]=placeLabels([item],blocks,760,460)
    assert.ok(placed)
    assert.equal(side<0?placed.left:placed.right,side<0?34:754)
    assert.ok(side<0?placed.right<x:placed.left>x)
    assert.ok(blocks.every(b=>!overlaps(placed,b)))
    assert.deepEqual(placeLabels([item],blocks,760,460),[placed])
  }
})

test('a connected cluster shares one count and keeps the selected reading and each marker',()=>{
  const mark=(id,x,priority=4)=>({x,y:170,priority,hit:{id,x,y:170},lines:[[id,'mono']]})
  const a=mark('Selected',120,2),b=mark('Near',132),c=mark('Far',144)
  const separate=mark('Separate',158)
  const convoy=mark('Convoy',121)
  convoy.hit.grouped=true
  const hidden=mark('Off chart',-1),edge=mark('Edge',3)
  const notes=groupMarkers([a,c,b,separate,convoy,hidden,edge],600,400,'sans')
  assert.deepEqual(notes,[a,separate,convoy,hidden,edge])
  assert.deepEqual(a.lines,[['3 names','sans'],['Selected','mono']])
  assert.deepEqual(a.hit.ids,['Selected','Near','Far'])
  for(const n of [a,b,c]){
    assert.equal(n.hit.ids,a.hit.ids)
    assert.equal(n.x,n.hit.x)
    assert.equal(n.y,n.hit.y)
  }
  for(const n of [separate,convoy,hidden,edge])assert.equal(n.hit.ids,undefined)
})

test('a moving pair groups only during overlap and retains both original click locations',async t=>{
  const {chart}=await import('./chart.js')
  const {chartCanvas}=await import('./test-support/chart-canvas.js')
  const {startEncounter}=await import('./planner.js')
  const s=startEncounter(7,false,0,true,'ocean204-2','manual')
  const vessel=s.contacts.find(v=>v.name==='Petrel')
  const traffic=s.contacts.find(v=>v.role==='Traffic')
  const canvas=chartCanvas(t)
  canvas.closest=()=>true
  const calls=[]
  const map=chart(canvas,()=>assert.fail('group click steered'),(...args)=>calls.push(args))
  map.adjust('reset',s)
  const scale=(canvas.clientHeight-100)/26000
  for(const dx of [-40,-11,0,11,40]){
    traffic.x=vessel.x+dx/scale
    traffic.y=vessel.y
    map.draw(s,vessel.id,{points:[]})
    const overlap=Math.abs(dx)<14
    assert.equal(map.groups().length,overlap?1:0)
    for(const v of [vessel,traffic]){
      const e={pointerId:8,offsetX:canvas.clientWidth/2+v.x*scale,offsetY:canvas.clientHeight/2-(v.y-3000)*scale}
      canvas.onpointerdown(e)
      canvas.onpointerup(e)
      const [id,,,ids]=calls.pop()
      if(overlap)assert.deepEqual(ids,[vessel.id,traffic.id])
      else assert.equal(id,v.id)
    }
  }
})

test('avoid a visible crossing but ignore the gap under a symbol',()=>{
  function place(x,start=12,slot){
    const marks=[{x:300,y:180,vertical:80,width:46},{x,y:220,gap:51,width:46,start,slot}]
    return placeLabels(marks,[],620,460)[1]
  }
  assert.equal(place(289).left,340)
  assert.equal(place(288).right,237) // touching the first visible pixel
  assert.equal(place(287).right,236)
  assert.equal(place(287,14).left,338)
  const slot={}
  for(const x of [289,288,287,288,289]){
    place(x,12,slot)
    assert.deepEqual(slot,{dx:51,dy:0})
  }
})

test('a crossing can use the top edge while a panel or heading tick blocks that route',()=>{
  function draw(heading,obstacle){
    const lines=[],items=[
      {x:268,y:276,slot:{dx:27,dy:96}},
      {x:301,y:246,slot:{dx:-254,dy:72}}
    ]
    for(const item of items)Object.assign(item,{hit:{},lines:[['name','14px monospace']]})
    const blocks=items.map(({x,y})=>({...box(x,y),marker:{x,y,heading}}))
    if(obstacle)blocks.push(obstacle)
    const c={save(){},restore(){},strokeText(){},fillText(){},beginPath(){},stroke(){},moveTo(){},
      measureText:()=>({width:227}),lineTo(x,y){lines.push([x,y])}}
    paintLabels(c,items,blocks,760,460)
    assert.deepEqual(items.map(i=>[i.hit.l,i.hit.ly]),[[295,372],[47,318]])
    return lines[1]
  }
  const clear=draw()
  // Extend the six-pixel paint gap to recover the original top-edge anchor.
  const length=Math.hypot(clear[0]-301,clear[1]-246)
  assert.ok(clear[0]<200&&Math.abs(clear[1]+6*(clear[1]-246)/length-304)<1e-6)
  const blocked=draw(undefined,{left:230,top:230,right:250,bottom:300,opaque:true})
  assert.ok(blocked[0]>274)
  assert.deepEqual(draw(0),blocked)
})

test('a public wreck stays identifiable beside the selected escort in a group',()=>{
  for(const selected of ['Kelda','Tern',null]){
    const mark=(id,x,priority=4)=>({x,y:240,priority:selected===id?2:priority,hit:{id,x,y:240},lines:[[id,'mono']]})
    const wreck={...mark('Kelda',406,5),namedWreck:true,color:'#acaba2',lines:[['KELDA · WRECK','small']]}
    const notes=[mark('Tern',400),wreck,mark('Traffic',410)].sort((a,b)=>a.priority-b.priority)
    const [group]=groupMarkers(notes,1440,900,'sans')
    assert.deepEqual(group.lines.map(l=>l[0]),selected==='Tern'?['3 names','Tern','KELDA · WRECK']:['3 names','KELDA · WRECK'])
    assert.equal(group.lines.at(-1)[2],'#acaba2')
    assert.deepEqual([...group.hit.ids].sort(),['Kelda','Tern','Traffic'])
    for(const n of notes)assert.equal(n.hit.ids,group.hit.ids)
  }
})

test('only the inspected row gets the selection backing in a crowded wreck group',()=>{
  for(const inspected of ['TERN','KELDA · WRECK',null]){
    const ink='#f3ebd3',fills=[],rows=[]
    const c={save(){},restore(){},strokeText(){},strokeRect(){},beginPath(){},stroke(){},moveTo(){},lineTo(){},
      measureText:t=>({width:t.length*8}),
      fillText(text,x,y){rows.push({text,x,y,color:this.fillStyle})},
      fillRect(x,y,w,h){if(this.fillStyle===ink)fills.push({x,y,w,h})}}
    const notes=['TERN','KELDA · WRECK'].map((text,i)=>({
      x:500+i*4,y:320,priority:text===inspected?2:i?5:4,
      lines:[[text,'mono']],hit:{id:String(i)},color:'#acaba2',
      namedWreck:!!i,highlight:text===inspected?ink:null
    })).sort((a,b)=>a.priority-b.priority)
    const items=groupMarkers(notes,1440,900,'sans')
    paintLabels(c,items,[],1440,900)
    assert.equal(rows[0].text,'2 names')
    assert.equal(rows.filter(r=>r.text==='KELDA · WRECK').length,1)
    assert.equal(fills.length,inspected?1:0)
    assert.deepEqual(rows.filter(r=>r.color==='#091923').map(r=>r.text),inspected?[inspected]:[])
    if(inspected){
      const r=rows.find(r=>r.text===inspected),{l,r:right,ly,hitHeight}=items[0].hit
      assert.ok(fills[0].x>=l&&fills[0].x+fills[0].w<=right)
      assert.ok(fills[0].y>=ly-hitHeight&&fills[0].y+fills[0].h<=ly+hitHeight)
      assert.ok(fills[0].y<r.y&&fills[0].y>rows[0].y)
    }
  }
})
