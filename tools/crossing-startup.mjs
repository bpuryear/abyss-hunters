// BEFORE=previous.html BUILD=dist/Abyss.html OUT=results/crossing-startup node tools/crossing-startup.mjs
// Fresh browser per drill. Compare loopback delivery with the optional --routed Playwright transfer.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/crossing-startup'
const builds={before:process.env.BEFORE,after:process.env.BUILD||'dist/Abyss.html'}
assert.ok(builds.before,'Set BEFORE to a pre-integration offline build')
const routed=process.argv.includes('--routed')
const report={routed,viewport:{width:1440,height:900},platform:process.platform,arch:process.arch,quality:'high',builds:{},runs:[]}
await mkdir(out,{recursive:true})
for(const [key,file] of Object.entries(builds)){
  const body=await readFile(file)
  report.builds[key]={bytes:body.length,sha256:createHash('sha256').update(body).digest('hex')}
}
const executablePath=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'/usr/bin/chromium')
const args=process.platform==='darwin'?[]:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']
const journal={Calm:'[51,4,0,[[0,"offshore",0]],446207065]',Gale:'[51,2,0,[[0,"offshore",0]],4131550971]'}
async function resume(key,weather){
  const browser=await chromium.launch({executablePath,args,headless:process.platform!=='darwin'})
  let server
  try{
    report.browser=browser.version()
    const page=await browser.newPage({viewport:report.viewport,offline:routed})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const session=await page.context().newCDPSession(page)
    await page.addInitScript(raw=>{
      localStorage.setItem('abyss.single.1',raw)
      localStorage.setItem('options',JSON.stringify({quality:'high'}))
    },journal[weather])
    const body=await readFile(builds[key])
    let url='http://localhost/play'
    if(routed)await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    else{
      server=createServer((req,res)=>{
        if(req.url!=='/play')return res.writeHead(404).end()
        res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(body)
      })
      await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
      url='http://127.0.0.1:'+server.address().port+'/play'
    }
    const start=performance.now()
    await page.goto(url)
    await page.locator('[data-act=continueBattle]').press('Enter')
    await page.waitForSelector('#game.patrolShell #map:visible')
    const speed=page.locator('#speed')
    await page.locator('#speedEdit').press('Enter')
    const initial=Number(await speed.inputValue())
    await page.keyboard.press('ArrowRight')
    const changed=Number(await speed.inputValue())
    const helmMs=Math.round(performance.now()-start)
    assert.equal(changed,initial+1)
    await page.keyboard.press('ArrowLeft')
    assert.equal(Number(await speed.inputValue()),initial)
    assert.equal(await page.innerText('#clock'),'00:00')
    assert.deepEqual(errors,[])
    const {usedSize:usedJSHeapBytes}=await session.send('Runtime.getHeapUsage')
    const responseEndMs=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].responseEnd)
    await session.send('HeapProfiler.collectGarbage')
    const {usedSize:retainedJSHeapBytes}=await session.send('Runtime.getHeapUsage')
    const run={key,weather,helmMs,responseEndMs,usedJSHeapBytes,retainedJSHeapBytes}
    console.log(run)
    report.runs.push(run)
    await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  }finally{server?.close();await browser.close()}
}
for(const [i,key] of ['before','after','after','before'].entries()){
  for(const weather of i%2?['Gale','Calm']:['Calm','Gale'])await resume(key,weather)
}
