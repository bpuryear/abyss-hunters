// Deterministic render of complete swim cycles. Offline capture has no frame-rate implication.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const dir='results/pelagic/',url='http://localhost/film?review&still'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const fps=24,seconds=4,frames=fps*seconds
const p=await browser.newPage({viewport:{width:1280,height:720}})
const faults=[]
p.on('pageerror',e=>faults.push(e.message))
p.on('console',m=>{if(m.type()==='error')faults.push(m.text())})
const encoder=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','pipe:0',
  '-an','-threads','2','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',dir+'Atlantic-survey.mp4'],{stdio:['pipe','ignore','inherit']})
const ended=once(encoder,'close')
try{
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:dir+'Survey.html',contentType:'text/html'}):r.abort())
 await p.goto(url)
 await p.waitForSelector('body[data-ready]',{state:'attached',timeout:60000})
 for(let index=0;index<4;index++){
   for(let frame=0;frame<frames;frame++){
     const data=await p.evaluate(([index,frame,frames,fps])=>{
       const u=.5-.5*Math.cos(Math.PI*frame/(frames-1))
       const yaw=[-1.06,-.57,-1.5,-1.27][index]-[.47,.54,-.61,.27][index]*u
       const pitch=[-.16,.07,-.13,-.105][index]+[.11,-.2,.15,.09][index]*u
       survey(index,frame/fps+.2,yaw,pitch,1.04)
       return document.getElementById('sea').toDataURL('image/jpeg',.96).split(',')[1]
     },[index,frame,frames,fps])
     if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain')
   }
   console.log(index+1,'of 4 filmed')
 }
 assert.deepEqual(faults,[])
}finally{
 encoder.stdin.end()
 await browser.close()
}
assert.equal((await ended)[0],0)
