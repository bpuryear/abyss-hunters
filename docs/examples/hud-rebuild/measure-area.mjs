// Inspect existing public UI in a built, local standalone game. No simulation changes.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const out=process.env.OUT||'results/patrol-text'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {runs}=JSON.parse(await readFile('docs/evidence/core203/play/report.json','utf8'))
const longPatrol=JSON.parse(await readFile('docs/evidence/core204/play/report.json','utf8')).runs[0]
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const results=[]
await mkdir(out,{recursive:true})
try{
  for(const [name,save] of [['quiet','[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'],['regional',runs[0].raw],['busy',runs[1].saved],['expired',longPatrol.saved]]){
    const p=await browser.newPage({viewport})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),save)
    await p.goto('http://localhost/play')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    const clock=await p.innerText('#clock')
    const shell=await p.locator('#game.patrolShell').count()>0
    const toggle='chartFolded'
    for(const view of shell?['chart','exterior']:['chart','exterior',toggle]){
      if(view==='exterior')await p.keyboard.press('v')
      if(view===toggle){await p.keyboard.press('v');await p.keyboard.press('o')}
      await p.waitForSelector(view==='exterior'?'#sea:visible':'#map:visible')
      await p.mouse.move(1,1)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.waitForTimeout(450)
      assert.equal(await p.innerText('#clock'),clock)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      const measure=await p.evaluate(()=>{
        // Include read-only messages that normally let pointer events pass through.
        const rule=document.createElement('style')
        rule.textContent='#game, #game * {pointer-events:auto!important}'
        document.head.append(rule)
        const regions={}
        const walker=document.createTreeWalker(document.querySelector('#game'),NodeFilter.SHOW_TEXT)
        for(let n=walker.nextNode();n;n=walker.nextNode()){
          const el=n.parentElement
          if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
          const area=el.closest('#game > *')?.id||'aside'
          const range=document.createRange()
          for(const match of n.data.matchAll(/\S+/g)){
            if(!/[a-z]/i.test(match[0]))continue
            range.setStart(n,match.index)
            range.setEnd(n,match.index+match[0].length)
            const r=range.getBoundingClientRect()
            if(!r.width||!r.height)continue
            // Count a token when the element under its center belongs to it.
            const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
            if(hit&&(el.contains(hit)||hit.contains(el)||hit.matches('[data-helm-edit]')&&hit.parentElement.contains(el))) (regions[area]??=[]).push(match[0])
          }
        }
        const {width,height}=document.querySelector('#stage').getBoundingClientRect()

        let canvas=0,count=0,buttons=0;const hits={}
        const target=document.querySelector('#sea').hidden?'map':'sea'
        for(let y=4;y<innerHeight;y+=8)for(let x=4;x<innerWidth;x+=8){
          const hit=document.elementFromPoint(x,y),name=hit.id||hit.tagName
          count++
          if(name===target)canvas++
          hits[name]=(hits[name]||0)+1
        }
        for(const el of document.querySelectorAll('#game button,#game input,#game select,#game [role="button"]')){
          const r=el.getBoundingClientRect()
          if(el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&r.width&&r.height&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth)buttons++
        }
        rule.remove()
        return {width,height,regions,canvas,target,count,buttons,hits}
      })
      assert.equal(await p.isVisible('aside'),!shell&&view==='chart')
      const counts=Object.fromEntries(Object.entries(measure.regions).map(([k,v])=>[k,v.length]))
      const total=Object.values(counts).reduce((a,b)=>a+b,0)
      assert.ok(total>0)
      console.log(name,view,total,counts,measure.buttons,measure.target,measure.canvas/measure.count)
      results.push({name,view,clock,counts,total,...measure})
      await p.screenshot({path:out+'/'+name+'-'+view+'.jpg',quality:85})
    }
    assert.deepEqual(errors,[])
    await p.close()
  }
  await writeFile(out+'/counts.json',JSON.stringify({viewport,results},null,2)+'\n')
}finally{await browser.close()}
