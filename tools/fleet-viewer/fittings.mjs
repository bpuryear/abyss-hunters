// Capture all native close-ups at the same time for side-by-side inspection.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import sites from '../../models/anchors.json' with {type:'json'}

const dir=process.argv[2]??'results/fittings'
mkdirSync(dir,{recursive:true})
const html=readFileSync(new URL('Viewer.html',import.meta.url),'utf8')
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:700},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(90000)
 await p.setContent(html)
 await p.addStyleTag({content:'#stage{position:fixed!important;top:0!important;left:0!important;width:480px!important;height:300px!important}'})
 await p.waitForSelector('#stage[data-loaded]')
 const targets=process.argv.length>3?process.argv.slice(3):Object.keys(sites)
 await p.evaluate(()=>document.getElementById('pause').click())
 for(const id of targets){
  const i=await p.evaluate(id=>{const i=fleet.findIndex(v=>v.model===id);fleet[i].button.click();return i},id)
  await p.waitForSelector('#stage[data-loaded="'+i+'"]')
  const frames=await p.evaluate(()=>{
    const out={}
    const time=document.querySelector('#time')
    for(const view of ['lamp','mount']){
      const btn=document.getElementById(view)
      if(btn.hidden)continue
      btn.click()
      time.value=4.5
      time.dispatchEvent(new Event('input'))
      const c=document.createElement('canvas')
      c.width=480;c.height=300
      const ctx=c.getContext('2d')
      ctx.fillStyle='#364e62';ctx.fillRect(0,0,480,300)
      ctx.drawImage(document.querySelector('canvas'),0,0,480,300)
      out[view]=c.toDataURL('image/jpeg',.95)
    }
    return out
  })
  assert.deepEqual(Object.keys(frames),sites[id].mount?['lamp','mount']:['lamp'],id)
  assert.deepEqual(errors,[])
  for(const [name,f] of Object.entries(frames))writeFileSync(dir+'/'+id+'-'+name+'.jpg',Buffer.from(f.split(',')[1],'base64'))
  console.log(id)
 }
}finally{await b.close()}
