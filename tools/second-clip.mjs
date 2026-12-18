// Run after second-hunt.mjs --film. Only hold the three paused decisions.
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/second-film'
const report=JSON.parse(await readFile(out+'/report.json','utf8'))
assert.ok(report.passed)
const [row]=report.runs
assert.equal(row.alert.time,'02:10')
assert.equal(row.second.time,'02:12')
const frames=[]
async function add(stage,count=1){
  const jpg=await readFile(out+'/'+row.id+'-'+stage+'.jpg')
  for(let i=0;i<count;i++)frames.push(jpg)
}
await add('alert',20)
for(let i=1;i<=20;i++)await add('frame'+String(i).padStart(2,'0'))
await add('second',20)
await add('evading',20)
execFileSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','10','-vcodec','mjpeg','-i','-','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',out+'/impact.mp4'],{input:Buffer.concat(frames)})
