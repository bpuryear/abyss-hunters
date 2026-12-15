// Run from the repository root after npm run build and npm run offline.
import {createRequire} from 'node:module'
import {resolve,sep} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/fallback94')
const dist=resolve(process.env.DIST||'dist')
await mkdir(out,{recursive:true})
const results=[]
for(const mode of ['missing-chunk','no-webgl']){
  const offline=mode==='no-webgl'
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:offline?['--disable-webgl']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  const data={mode,chromium:browser.version(),errors:[],blocked:[],steps:[]}
  results.push(data)
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720}})
    p.setDefaultTimeout(30000)
    p.on('pageerror',e=>data.errors.push(e.message))
    await p.route('**/*',r=>{
      const url=new URL(r.request().url()),path=resolve(dist,'.'+url.pathname)
      if(url.origin!=='http://localhost'||!path.startsWith(dist+sep)){
        data.errors.push(url.href)
        return r.abort()
      }
      if(!offline&&/^\/assets\/interior-[^/]+\.js$/.test(url.pathname)){
        data.blocked.push(url.pathname)
        return r.abort('failed')
      }
      return r.fulfill({path})
    })
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.addInitScript(()=>localStorage.setItem('abyss.single.1','[2,0,354,[[0,"ocean",0]],1112299309]'))
    await p.goto('http://localhost/'+(offline?'Abyss.html':'index.html'))
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.clock.pauseAt(new Date(+start+60000))
    async function click(action){
      const el=p.locator('[data-act='+action+']:visible').last()
      const r=await el.boundingBox()
      assert.ok(r&&await el.isEnabled(),action)
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    }
    await click('continueBattle')
    await p.keyboard.press('Shift+d')
    await p.clock.fastForward(50)
    await p.locator('#damageSheet[data-ready=true] .cutawayScene svg').waitFor({state:'attached'})
    assert.equal(data.blocked.length,offline?0:1)
    const sheet=p.locator('#damageSheet')
    async function verify(deck,time){
      const names=await sheet.locator('.cutawayScene svg text').allTextContents()
      const stamp=await sheet.locator('.sheetLine strong').innerText()
      data.steps.push({deck,stamp,names})
      assert.equal(await sheet.getAttribute('data-deck'),deck)
      assert.deepEqual(names.slice(0,3).map(s=>s.replace(/ !$/,'')),deck==='support'?['Workshop','Quarters','Stores']:['Drive','Helm','Trim'])
      assert.ok(stamp.includes(time),stamp)
      assert.equal(await sheet.locator('[data-deck='+deck+']').getAttribute('aria-pressed'),'true')
    }
    await verify('support','05:54')
    await p.keyboard.press('d')
    await verify('main','05:54')
    await p.keyboard.press('d')
    await click('sheetClock')
    for(let i=0;i<6;i++)await p.clock.fastForward(200)
    await click('sheetClock')
    assert.equal(await sheet.getAttribute('data-live'),'false')
    await p.clock.fastForward(1500)
    await verify('support','05:55')
    assert.equal(data.steps.at(-1).names[0],'Workshop !')
    await p.screenshot({timeout:90000,path:out+'/'+mode+'.png'})
    assert.deepEqual(data.errors,[])
    console.log('PASS',mode)
  }catch(e){
    console.error(mode,e.message)
    data.failure=e.message
    process.exitCode=1
  }finally{
    await browser.close()
    await writeFile(out+'/report.json',JSON.stringify(results,null,2))
  }
}
