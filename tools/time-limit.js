import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile} from 'node:fs/promises'

await mkdir('results',{recursive:true})
const body=await readFile('dist/Abyss.html')
console.log('Abyss.html',createHash('sha256').update(body).digest('hex'))
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
p.setDefaultTimeout(60000)
p.on('pageerror',e=>errors.push(e.message))
const url='http://localhost/play'
const click=a=>p.locator('[data-act="'+a+'"]:visible').last().click()
const paused='[data-act=pause].active'
const run=async time=>{
 await p.click('[data-rate="32"]')
 await click('pause')
 await p.waitForSelector(paused+',dialog[open]')
 const actual=await p.innerText('#clock')
 console.log(actual,await p.innerText('#hint'))
 if(time)assert(actual.startsWith(time),actual+' expected '+time)
}
try{
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
 await p.goto(url)
 await click('single')
 await p.waitForSelector('#sea:visible')
 await click('pause')
 await p.waitForSelector(paused)
 await click('chart')
 await click('course')
 await run('01:15')
 await p.keyboard.press('j')
 assert.match(await p.innerText('#crewTask'),/30s/)
 await run('01:45')
 await run('02:39')
 await click('repair')
 await run('03:39')
 await click('course')
 await run('04:03')
 await run('05:27')
 await run()
 await p.waitForSelector('dialog[open]')
 console.log(await p.innerText('#panel'))
 await p.screenshot({path:'results/timeout27.png'})
 assert.match(await p.innerText('#panel'),/Time expired/i)
 assert.match(await p.innerText('#reason'),/incomplete/)
 assert.match(await p.innerText('#reviewLog'),/Repair complete/)
 await p.locator('#reviewTime').press('Home')
 assert.match(await p.innerText('#reviewLog'),/Patch complete/)
 assert.deepEqual(errors,[])
}catch(err){
 console.error(errors,await p.innerText('body').then(x=>x.slice(0,1150)))
 await p.screenshot({path:'results/timeout27-failure.png'})
 throw err
}finally{await browser.close()}
