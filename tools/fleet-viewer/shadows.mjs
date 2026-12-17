// Isolate the contact patch at fixed times by toggling just its uniform.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  p.setDefaultTimeout(120000)
  await p.setContent(readFileSync(process.env.VIEWER_DIR?process.env.VIEWER_DIR+'/Viewer.html':new URL('Viewer.html',import.meta.url),'utf8'))
  await p.waitForSelector('#stage[data-loaded]')
  await p.evaluate(()=>document.querySelector('#pause').click())
  const result={}
  for(const ship of ['kortenaer','tromp','suffren','kaiser','nanuchka','piast','frosch','kondor','atle']){
    const i=await p.evaluate(ship=>{
      const i=fleet.findIndex(v=>v.model===ship)
      fleet[i].button.click()
      return i
    },ship)
    await p.waitForSelector('#stage[data-loaded="'+i+'"]')
    result[ship]=await p.evaluate(i=>{
      document.getElementById('detail').click()
      const canvas=document.querySelector('canvas')
      const {width,height}=canvas
      const ctx=new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true})
      const time=document.getElementById('time')
      const capture=on=>{
        fleet[i].mesh.userData.shadow.detail(on)
        time.dispatchEvent(new Event('input'))
        ctx.clearRect(0,0,width,height)
        ctx.drawImage(canvas,0,0)
        return ctx.getImageData(0,0,width,height).data
      }
      const samples=[0,3,6,9,12].map(t=>{
        time.value=t
        const before=capture(false),after=capture(true)
        let pixels=0,x=0,y=0,peak=0
        for(let j=0;j<before.length;j+=4){
          if(before[j+1]-after[j+1]<5)continue
          peak=Math.max(peak,before[j+1]-after[j+1])
          pixels++
          x+=j/4%width
          y+=Math.floor(j/4/width)
        }
        return {t,pixels,peak,center:pixels?[Math.round(x/pixels),Math.round(y/pixels)]:null}
      })
      return {width,height,samples}
    },i)
  }
  for(const [id,{samples}] of Object.entries(result)){
    const [start,out,far,back,end]=samples
    assert.ok(start.pixels>0&&out.pixels>0,id)
    assert.equal(start.pixels,end.pixels,id)
    assert.deepEqual(start.center,end.center,id)
    if(id==='nanuchka'){
      assert.ok(start.pixels>out.pixels,id)
      assert.equal(start.pixels,far.pixels,id)
      assert.equal(out.pixels,back.pixels,id)
      continue
    }
    if(id==='atle'){
      // The suspended crate moves out over the water and back.
      assert.notDeepEqual(start.center,out.center,id)
      assert.ok(far.pixels<out.pixels,JSON.stringify(samples))
      assert.deepEqual(out.center,back.center,id)
      continue
    }
    if(id==='piast'){
      // Lifting the bell reveals more of the deck below. Compare the
      // strongest visible darkening rather than the area it uncovers.
      assert.ok(start.peak>out.peak&&out.peak>far.peak,JSON.stringify(samples))
      assert.equal(out.peak,back.peak,id)
      assert.equal(start.peak,end.peak,id)
      continue
    }
    if(id==='kaiser'){
      assert.ok(start.pixels>far.pixels,id)
      continue
    }
    assert.notDeepEqual(start.center,out.center,id)
    if(['kortenaer','kondor','frosch'].includes(id))continue
    assert.ok(start.pixels>out.pixels&&out.pixels>far.pixels,id)
    assert.equal(out.pixels,back.pixels,id)
    assert.deepEqual(out.center,back.center,id)
  }
  console.log(JSON.stringify(result,null,2))
}finally{await browser.close()}
