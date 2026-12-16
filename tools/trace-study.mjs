// node tools/trace-study.mjs old-fixed old-drift new-fixed new-drift > results/trace.html
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dirs=process.argv.slice(2)
assert.equal(dirs.length,4,'Supply fixed then drift output directories for each build')
const clips=await Promise.all(dirs.map(async(dir,i)=>{
  const data=JSON.parse(await readFile(dir+'/clip.json','utf8'))
  assert.equal(data.drift,!!(i%2))
  assert.deepEqual(data.clip.map(f=>f.frame),Array.from({length:16},(_,j)=>45+j))
  return data
}))
assert.equal(clips[0].sha256,clips[1].sha256)
assert.equal(clips[2].sha256,clips[3].sha256)
assert.notEqual(clips[0].sha256,clips[2].sha256)
for(let i=0;i<2;i++)assert.deepEqual(clips[i].clip.map(f=>f.marks),clips[i+2].clip.map(f=>f.marks))

// Runs locally. No results are sent anywhere or displayed before the last trial.
async function study(clips){
  const q=id=>document.getElementById(id),start=q('start'),canvas=q('chart'),ctx=canvas.getContext('2d')
  const results=[],order=crypto.getRandomValues(new Uint8Array(1))[0]%2?[2,0]:[0,2]
  const trials=order.flatMap(build=>[0,1].flatMap(i=>[6,1].map(target=>({index:build+i,target}))))
  await Promise.all(clips.flatMap(({clip})=>clip.map(async f=>{
    const img=new Image()
    img.src=f.png
    await img.decode()
    f.img=img
  })))
  let frame,trial,started,first,still,point,active=false,answered=false
  function ready(){
    ctx.clearRect(0,0,760,460)
    trial=trials[results.length]
    q('step').textContent=(results.length+1)+' / '+trials.length
    q('name').textContent=trial.target===6?'Marsh Light':'Grey Tern'
    start.disabled=false
  }
  function sample(e){
    const r=canvas.getBoundingClientRect()
    const x=(e.clientX-r.left)*760/r.width,y=(e.clientY-r.top)*460/r.height
    const distances=frame.marks.map(([a,b])=>Math.hypot(x-a,y-b))
    const distance=Math.min(...distances)
    const dot=distance<=12?distances.indexOf(distance):null
    return {x,y,frame:frame.frame,ms:Math.round(performance.now()-started),dot,error:dot!==trial.target}
  }
  function draw(i){
    frame=clips[trial.index].clip[i]
    ctx.drawImage(frame.img,0,0)
    if(frame.frame===57){
      started=performance.now()
      active=true
      q('cue').textContent='Point to the dot, hold briefly, then click.'
    }
    if(i<15)setTimeout(()=>draw(i+1),200)
    else if(answered)setTimeout(advance,200)
  }
  start.onclick=()=>{
    start.disabled=true
    first=point=null
    answered=false
    q('cue').textContent='Follow the name. Wait for the prompt.'
    draw(0)
  }
  canvas.onpointerleave=()=>{clearTimeout(still);point=null}
  canvas.onpointermove=e=>{
    if(!active||first)return
    const p=sample(e)
    if(point&&Math.hypot(p.x-point.x,p.y-point.y)<=3)return
    clearTimeout(still)
    point=p
    still=setTimeout(()=>{first=p},150)
  }
  canvas.onpointerdown=e=>{
    if(!active||e.button!==0)return
    clearTimeout(still)
    active=false
    const click=sample(e),{sha256,drift}=clips[trial.index]
    results.push({sha256,drift,target:q('name').textContent,first:first||click,held:!!first,click})
    answered=true
    if(frame.frame===60)advance()
  }
  function advance(){
    q('cue').textContent=''
    if(results.length<trials.length)return ready()
    q('name').textContent='Complete'
    start.hidden=true
    const link=q('save')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(results,null,2)],{type:'application/json'}))
    link.hidden=false
  }
  ready()
}
console.log(`<!doctype html><meta charset="utf-8"><title>Chart reading study</title>
<style>body{font:17px system-ui;background:#091923;color:#fff5e5;width:760px;margin:18px auto}
header{display:flex;align-items:center;gap:20px}button,a{margin-left:auto;background:#92e9cf;color:#091923;padding:10px 20px;font:inherit;border:0}
button:disabled{opacity:.4}canvas{background:#17292e;cursor:crosshair}#cue{min-height:24px;color:#ffcf88}</style>
<header><span id="step"></span><strong id="name">Loading charts…</strong>
<button id="start" disabled>Start clip</button><a hidden id="save" download="chart-traces.json">Save results</a></header>
<p>Watch the named vessel. When prompted, point to its dot, hold briefly and click once. Keep the pointer outside the chart until prompted.</p>
<canvas id="chart" width="760" height="460"></canvas><p id="cue"></p>
<script>(${study})(${JSON.stringify(clips).replaceAll('<','\\u003c')})</script>`)
