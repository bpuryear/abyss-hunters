// node tools/fleet-viewer/power-cycle.mjs [output folder] [path to Viewer.html]
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import sites from '../../models/anchors.json' with {type:'json'}

const dir=process.argv[2]??'results/deck'
const viewer=process.argv[3]??new URL('Viewer.html',import.meta.url)
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:512,height:320},offline:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(120000)
  await p.setContent(readFileSync(viewer,'utf8'))
  await p.addStyleTag({content:'#stage{position:fixed!important;inset:0!important;width:512px!important;height:320px!important}'})
  await p.waitForSelector('#stage[data-loaded]')
  const ships=await p.evaluate(async()=>{
    await document.fonts.ready
    document.getElementById('pause').click()
    return fleet.filter(v=>v.kind==='ship').map(({model,name,year,nation,role})=>({model,name,year,nation,role}))
  })
  assert.deepEqual(ships.map(s=>s.model).sort(),Object.keys(sites).sort())
  for(const ship of ships){
    const id=ship.model
    const i=await p.evaluate(id=>{
      const i=fleet.findIndex(v=>v.model===id)
      fleet[i].button.click()
      return i
    },id)
    await p.waitForSelector('#stage[data-loaded="'+i+'"]')
    for(const mode of ['lamp','mount']){
      const visible=await p.locator('#'+mode).isVisible()
      assert.equal(visible,!!sites[id][mode],id+' '+mode)
      if(!visible)continue
      const frames=await p.evaluate(mode=>{
        const btn=id=>document.getElementById(id)
        btn(mode).click()
        const images={}
        const time=btn('time'),out=document.createElement('canvas')
        out.width=512
        out.height=320
        const c=out.getContext('2d')
        for(const [tag,t,night] of [['day',2,false],['night',5,true],['dim',5,true],['off',5,true],['back',5,true]]){
          if(document.body.classList.contains('dusk')!==night)btn('dusk').click()
          if(['dim','off','back'].includes(tag))btn('power').click()
          time.value=t
          time.dispatchEvent(new Event('input'))
          c.fillStyle=night?'#101e31':'#385065'
          c.fillRect(0,0,512,320)
          c.drawImage(document.querySelector('canvas'),0,0,512,320)
          images[tag]=out.toDataURL('image/webp',.83)
        }
        return images
      },mode)
      assert.ok(frames.back===frames.night,id+' '+mode+' changed after power returned')
      assert.equal(new Set([frames.night,frames.dim,frames.off]).size,3,id+' '+mode+' missing power change')
      assert.deepEqual(errors,[])
      delete frames.back
      ship[mode]=frames
      for(const [tag,frame] of Object.entries(frames)){
        writeFileSync(dir+'/'+id+'-'+mode+'-'+tag+'.webp',Buffer.from(frame.split(',')[1],'base64'))
      }
      console.log(id,mode)
    }
  }
  const template=readFileSync(new URL('deck.html',import.meta.url),'utf8')
  writeFileSync(dir+'/Deck.html',template.replace('/*DATA*/',()=>JSON.stringify(ships).replaceAll('<','\\u003c')))
}finally{await browser.close()}
