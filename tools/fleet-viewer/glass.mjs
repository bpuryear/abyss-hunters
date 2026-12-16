// node tools/fleet-viewer/glass.mjs results/glass [path/to/Viewer.html]
// Count near-white pixels before JPEG encoding at identical poses.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=process.argv[2]??'results/glass'
mkdirSync(dir,{recursive:true})
const viewer=process.argv[3]??new URL('Viewer.html',import.meta.url)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:800,height:500},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(120000)
  await page.setContent(readFileSync(viewer,'utf8'))
  await page.addStyleTag({content:'#stage{position:fixed!important;inset:0!important;width:800px!important;height:500px!important}'})
  await page.waitForSelector('#stage[data-loaded]')
  await page.evaluate(()=>document.querySelector('#pause').click())
  for(const id of ['cavour','fletcher','bremen','tromp','restigouche','enterprise']){
    const i=await page.evaluate(id=>{
      const row=fleet.findIndex(v=>v.model===id)
      fleet[row].button.click()
      return row
    },id)
    await page.waitForSelector('#stage[data-loaded="'+i+'"]')
    const mode=['restigouche','enterprise'].includes(id)?'mount':'lamp'
    const shots=await page.evaluate(mode=>{
      const btn=id=>document.getElementById(id)
      btn(mode).click()
      const time=btn('time'),images={}
      const frame=document.createElement('canvas')
      frame.width=800
      frame.height=500
      const c=frame.getContext('2d',{willReadFrequently:true})
      for(const [tag,t,night] of [['day',2,false],['night',5,true],['dim',5,true],['off',5,true]]){
        if(document.body.classList.contains('dusk')!==night)btn('dusk').click()
        if(tag==='dim'||tag==='off')btn('power').click()
        time.value=t
        time.dispatchEvent(new Event('input'))
        c.fillStyle=night?'#101e31':'#385065'
        c.fillRect(0,0,800,500)
        c.drawImage(document.querySelector('canvas'),0,0,800,500)
        const pixels=c.getImageData(0,0,800,500).data
        let whites=0
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i]>=250&&pixels[i+1]>=250&&pixels[i+2]>=250)whites++
        }
        images[tag]={whites,url:frame.toDataURL('image/jpeg',.96)}
      }
      btn('power').click()
      return images
    },mode)
    assert.deepEqual(errors,[])
    const record={id,mode}
    for(const [tag,{whites,url}] of Object.entries(shots)){
      writeFileSync(dir+'/'+id+'-'+mode+'-'+tag+'.jpg',Buffer.from(url.split(',')[1],'base64'))
      record[tag]=whites
    }
    console.log(JSON.stringify(record))
  }
}finally{await browser.close()}
