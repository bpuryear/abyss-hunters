import {chromium} from 'playwright-core'
import {cpus,release,platform} from 'node:os'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:process.env.SOFTWARE?['--enable-unsafe-swiftshader']:[]})
try{
  const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
  await p.click('[data-act=start]')
  console.log(JSON.stringify({browser:browser.version(),cpu:cpus()[0].model,os:platform()+release(),software:!!process.env.SOFTWARE}))
  for(const view of ['chart','external']){
    await p.click('[data-act='+view+']')
    if(view==='external')await p.waitForSelector('#sea:visible',{timeout:65000})
    const sample=await p.evaluate(async seconds=>{
      const dt=[],start=performance.now()
      let last=start
      do{
        await new Promise(requestAnimationFrame)
        const now=performance.now()
        dt.push(now-last);last=now
      }while(last-start<seconds*1000)
      dt.sort((a,b)=>a-b)
      return {frames:dt.length,durationMs:last-start,fps:1000*dt.length/(last-start),p50:dt[Math.floor(dt.length*.5)],p95:dt[Math.floor(dt.length*.95)],p99:dt[Math.floor(dt.length*.99)],worst:dt.at(-1),heap:performance.memory?.usedJSHeapSize}
    },Number(process.env.SECONDS_PER_VIEW||60))
    console.log(JSON.stringify({view,...sample}))
  }
}finally{await browser.close()}
