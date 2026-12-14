import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {fleets,regions}=await import(resolve('regions.js'))
const out=process.env.OUT||'results/gallery38'
await mkdir(out,{recursive:true})
const file=await readFile(process.env.BUILD||'dist/Abyss.html')
console.log(createHash('sha256').update(file).digest('hex'))
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
 p.setDefaultTimeout(15000)
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.route('**/*',q=>q.request().url()==='http://localhost/play'?q.fulfill({body:file,contentType:'text/html'}):q.abort())
 await p.goto('http://localhost/play')
 await p.click('[data-act=periods]')
 for(const [i,group] of fleets.entries()){
  await p.click('[data-region="'+i+'"]')
  for(const [j,u] of group.entries()){
    if(u.kind==='site')continue
    await p.click('[data-slot="'+j+'"]')
    await p.click('[data-act=inspectHull]')
    await p.locator('.study-mark:text("m ×")').waitFor()
    const stage=p.locator('.vessel-study')
    await stage.locator('button:text("Compare")[aria-pressed=false]').click()
    const clicks=Math.max(1,Math.floor(Math.log(330*.84/u.length)/Math.log(1.2)))
    if(u.length<240)await stage.locator('[aria-label="Zoom in"]').evaluate((el,n)=>{for(let k=0;k<n;k++)el.click()},clicks)
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
    const name=regions[i].year+'-'+j
    await stage.screenshot({path:resolve(out,name+'.png')})
    console.log(name,u.name,await p.innerText('.study-scale'))
    if(u.length>=240)await stage.locator('button:text("Reset")').click()
  }
 }
}finally{await b.close()}
