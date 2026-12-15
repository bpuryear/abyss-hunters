// Identical native-pixel windows keep camera scale and UI context comparable.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {groupModel} from '../../group-models.js'
import {crossingModel} from '../../models/crossing.js'
import {execFileSync} from 'node:child_process'

const dir='results/crossing/'
const [old,trial]=['before','final'].map(d=>{
  const log=JSON.parse(readFileSync(dir+d+'/play.json'))
  assert.equal(log.samples.length,18)
  assert.deepEqual(log.errors,[])
  return log
})
for(const key of ['scenario','seed','route','viewport','browser'])assert.deepEqual(trial[key],old[key])
assert.notEqual(trial.sha256,old.sha256,'identical before and final builds')
// The 1440 × 900 follow view places the member list over the sea.
// Its button corners can vary slightly between Chromium runs.
assert.deepEqual(old.viewport,{width:1440,height:900})
const memberPanel={left:1146,right:1424,top:62,bottom:325}
const stats=[]
function image(folder,sample){
  const data=readFileSync(dir+folder+'/'+sample.file)
  assert.equal(createHash('sha256').update(data).digest('hex'),sample.sha256)
  return data
}
function rgba(input){
  return execFileSync('ffmpeg',['-loglevel','error','-threads','1','-i','pipe:0','-threads','1',
    '-pix_fmt','rgba','-f','rawvideo','pipe:1'],{input,maxBuffer:6e6})
}
function delta(x,y){
  assert.equal(x.length,y.length)
  let diff=0,peak=0,outsidePanel=0
  for(let i=0;i<x.length;i+=4){
    const max=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))
    if(!max)continue
    diff++
    const col=i/4%old.viewport.width,row=Math.floor(i/4/old.viewport.width)
    if(col<memberPanel.left||col>memberPanel.right||row<memberPanel.top||row>memberPanel.bottom)outsidePanel++
    peak=Math.max(max,peak)
  }
  return {pixels:diff,peak,outsidePanel}
}
for(const [i,frame] of old.samples.entries()){
  const {sha256:baselineHash,...expected}=frame
  const {sha256,...meta}=trial.samples[i]
  assert.deepEqual(meta,expected)
  const before=image('before',frame),after=image('final',trial.samples[i])
  const change=sha256===baselineHash?{pixels:0,peak:0,outsidePanel:0}:delta(rgba(before),rgba(after))
  if(frame.quality==='balanced')assert.ok(change.outsidePanel>10000,frame.file+' lacks visible model change')
  else {
    assert.equal(change.outsidePanel,0,frame.file+' unexpected Economy change outside the member list')
    assert.ok(change.pixels<100,frame.file+' unexpected Economy change')
  }
  stats.push({file:frame.file,clock:frame.clock,watch:frame.watch,change,identical:sha256===baselineHash})
}
const costs={}
for(const [kind,name] of [['liner','Fjord'],['bergen','Bergen'],['tug','Puffin']]){
  costs[name]=[groupModel,crossingModel].map(make=>{
    const root=make(kind),g=root.children[0].geometry
    assert.equal(root.children.length,1)
    assert.equal(g.groups.length,0)
    const bytes=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,g.index.array.byteLength)
    root.userData.setRiggingDetail?.(1)
    return {triangles:g.index.count/3,solid:Math.min(g.index.count,g.drawRange.count)/3,bytes}
  })
}
const {scenario,seed,route,browser:version,viewport}=old
const report={scenario,seed,route,browser:version,viewport,memberPanel,builds:{before:old.sha256,final:trial.sha256},stats,costs}
writeFileSync(dir+'proof.json',JSON.stringify(report,null,2)+'\n')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const page=await browser.newPage({viewport:{width:2112,height:1240}})
  const rows=Object.keys(costs).map(ship=>{
    const frames=[old,trial].map((report,i)=>{
      const frame=report.samples.find(f=>f.ship===ship&&f.view==='beam'&&f.quality==='balanced')
      const png=image(i?'final':'before',frame)
      return '<figure><img src="data:image/png;base64,'+png.toString('base64')+'"></figure>'
    })
    return '<section><header><b>'+ship+'</b><span>'+costs[ship].map(c=>c.triangles.toLocaleString('en-US')).join(' → ')+' TRIANGLES</span></header><main>'+frames.join('')+'</main></section>'
  })
  await page.setContent(`<style>
  *{margin:0}body{padding:44px 56px;background:#07151c;color:#e8eef2;font:22px system-ui}
  header,main,footer{display:flex;justify-content:space-between;align-items:baseline}
  h1{font:56px Georgia,serif}small,span,footer{color:#94b0bd;font:18px monospace;letter-spacing:2px}
  small{color:#ffc779;font-size:22px}section{margin-top:20px}b{font:28px Georgia,serif}
  figure{width:992px;height:303px;overflow:hidden;position:relative}
  img{position:absolute;top:-156px;left:-18px}main{margin-top:8px}
  footer{margin-top:26px;border-top:1px solid #42555b;padding-top:15px}
  </style><header><h1>Convoy crossing &nbsp; / &nbsp; 1987</h1><small>PROJECT ABYSS &nbsp; · &nbsp; BEFORE &nbsp; / &nbsp; REVISED</small></header>
  ${rows.join('')}<footer><div>${route.toUpperCase()} &nbsp; · &nbsp; ${seed} &nbsp; / &nbsp; BALANCED &nbsp; / &nbsp; 00:00</div><div>GAMEPLAY &nbsp; · &nbsp; NATIVE PIXEL CROPS</div></footer>`)
  await page.screenshot({path:dir+'Convoy.jpg',quality:96,fullPage:true})
}finally{await browser.close()}
