// BUILD=dist/Abyss.html OUT=results/incoming-frames node tools/incoming-frames.mjs
// Add --film for two silent, clock-stepped High sequences (requires FFmpeg).
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const film=process.argv.includes('--film')
async function record(p,choice,advance){
  async function* frames(){
    for(let i=0;i<120;i++){
      await advance(31000+Math.round(i*1000/24))
      yield await p.screenshot({type:'jpeg',quality:92})
    }
  }
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24',
    '-vcodec','mjpeg','-i','pipe:0','-vf','scale=960:600:flags=lanczos','-pix_fmt','yuv420p',
    '-c:v','libx264','-threads','2','-crf','17','-movflags','+faststart',OUT+'/'+choice+'.mp4'],
    {stdio:['pipe','ignore','inherit']})
  const done=new Promise((resolve,reject)=>{
    encoder.on('error',reject)
    encoder.on('close',code=>code===0?resolve():reject(Error('ffmpeg exit '+code)))
  })
  await Promise.all([pipeline(frames(),encoder.stdin),done])
}

const {BUILD='dist/Abyss.html',OUT='results/incoming-frames'}=process.env
const file=await readFile(BUILD),body=BUILD.endsWith('.gz')?gunzipSync(file):file
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const origin='http://localhost',url=origin+'/play'
await mkdir(OUT,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  for(const quality of ['high','economy'])for(const choice of ['pass','hit']){
    if(film&&quality==='economy')continue
    const options={scale:120,muted:true,reduceMotion:true,quality}
    const p=await browser.newPage({offline:true,viewport:{width:1440,height:900},
      storageState:{cookies:[],origins:[{origin,localStorage:[
        {name:captainKey,value:raw},{name:'options',value:JSON.stringify(options)}
      ]}]}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    const press=selector=>p.locator(selector+':visible').press('Enter')
    await press('#continueCareer')
    const view=p.locator('[data-act=viewIncoming]')
    const evade=p.locator('#crewCall [data-act=evade]')
    const camera=await view.boundingBox(),decision=await evade.boundingBox()
    assert.ok(camera&&decision)
    await press('[data-act=viewIncoming]')
    await p.waitForSelector('#game.exterior #sea:visible')
    assert.equal(await view.isVisible(),false)
    assert.match(await p.innerText('#watch'),/Your boat · Sable/i)
    assert.deepEqual(await evade.boundingBox(),decision)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'cameraToggle')
    const oldPoint=await p.evaluate(({x,y,width,height})=>
      document.elementFromPoint(x+width/2,y+height/2)?.closest('button')?.dataset.act,camera)
    assert.notEqual(oldPoint,'evade')
    console.log('View Sable retired',quality,choice,decision)
    await p.keyboard.press('Home')
    assert.equal(await p.innerText('#clock'),'02:27')
    if(choice==='pass')await press('#crewCall [data-act=evade]')
    await press('[data-act=pause]')
    let now=27000
    async function advance(target){
      while(now<target){
        const dt=Math.min(1000,target-now)
        await p.clock.fastForward(dt)
        now+=dt
      }
      assert.equal(await p.innerText('#clock'),'02:'+Math.floor(target/1000))
    }
    if(film)await record(p,choice,advance)
    else for(const target of [32000,33900,34200,35000]){
      await advance(target)
      const name=quality+'-'+choice+'-'+target
      console.log(name,await p.innerText('#crewCall'))
      await p.screenshot({path:OUT+'/'+name+'.jpg',quality:90})
    }
    assert.match(await p.innerText('#crewCall'),choice==='pass'?/Torpedo missed/:/Torpedo hit/)
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{await browser.close()}
