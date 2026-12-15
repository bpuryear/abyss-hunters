// Run at project root. BUILD=../Abyss-0.31.0.html OUT=/tmp/before32 node tools/layout32.mjs
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/layout32')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const click=a=>p.locator('[data-act="'+a+'"]:visible').last().click()
  await p.goto(url)
  await click('single')
  await p.waitForSelector('#sea:visible')
  await click('pause')
  await click('chart')
  for(let i=0;i<8&&!(await p.innerText('#clock')).startsWith('01:15');i++){
    await click('nextEvent')
    await p.waitForSelector('[data-act=pause].active')
  }
  await p.waitForSelector('#crewCall:visible')
  if(process.env.COMPACT){
    await p.keyboard.press('h')
    assert.equal(await p.getAttribute('[data-act=helmSize]','aria-expanded'),'false')
  }
  const results=[]
  for(const scale of [100,120,90,110]){
    if(scale!==100){
      await click('menu')
      await click('settings')
      await p.selectOption('#scale',String(scale))
      await click('close')
    }
    for(const [width,height] of [[1280,720],[1366,768],[1920,1080]]){
      await p.setViewportSize({width,height})
      await p.evaluate(async()=>{
        await document.fonts.ready
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))
      })
      assert.match(await p.innerText('#clock'),/^01:15/)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.ok(await p.isHidden('#sea')&&await p.isVisible('#map'))
      const name='breach-'+width+'x'+height+'-'+scale
      await p.screenshot({path:resolve(out,name+'.png')})
      const metrics=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        const id=e=>e.id||e.dataset.act||e.dataset.rate||e.getAttribute('aria-label')||e.className||e.innerText||e.tagName
        const box=e=>e.getBoundingClientRect()
        function row(selector,children){
          const root=q(selector),bounds=box(root),issues=[],shown=[]
          if(!bounds.width||!bounds.height)issues.push('missing')
          if(bounds.left<-.5||bounds.right>innerWidth+.5||bounds.top<-.5||bounds.bottom>innerHeight+.5)issues.push('outside viewport')
          for(const el of root.querySelectorAll(children)){
            const b=box(el)
            if(!b.width||!b.height||getComputedStyle(el).visibility==='hidden')continue
            if(b.left<bounds.left-.5||b.right>bounds.right+.5||b.top<bounds.top-.5||b.bottom>bounds.bottom+.5)issues.push(id(el)+' outside '+selector)
            if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)issues.push(id(el)+' text overflow '+(el.scrollWidth-el.clientWidth)+'x'+(el.scrollHeight-el.clientHeight))
            for(const other of shown){
              const a=box(other)
              if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5)issues.push(id(el)+' overlaps '+id(other))
            }
            shown.push(el)
          }
          const x=root.scrollWidth-root.clientWidth,y=root.scrollHeight-root.clientHeight
          if(x>1||y>1)issues.push('overflow '+x+' x '+y)
          return issues
        }
        function clippedText(selector){
          const el=q(selector)
          if(!el||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')return []
          // Inline spans have no clientWidth. Measure each rendered line,
          // including wrapped text, against the panel and its clipping ancestors.
          const range=document.createRange()
          range.selectNodeContents(el)
          const lines=Array.from(range.getClientRects()).filter(r=>r.width&&r.height)
          const problems=[]
          function check(name,left,top,right,bottom){
            for(const [i,line] of lines.entries()){
              const dx=Math.max(0,left-line.left,line.right-right)
              const dy=Math.max(0,top-line.top,line.bottom-bottom)
              if(dx>1||dy>1)problems.push(selector+' "'+el.innerText+'" line '+(i+1)+
                ' outside '+name+' by '+dx.toFixed(1)+'px horizontal, '+dy.toFixed(1)+'px vertical')
            }
          }
          let panel=true
          for(let node=el;node;node=node.parentElement){
            const style=getComputedStyle(node)
            if(style.display==='inline'||style.display==='contents')continue
            const x=panel||style.overflowX!=='visible',y=style.overflowY!=='visible'
            panel=false
            if(!x&&!y)continue
            const rect=box(node),left=rect.left+node.clientLeft,top=rect.top+node.clientTop
            check(id(node),x?left:-Infinity,y?top:-Infinity,
              x?left+node.clientWidth:Infinity,y?top+node.clientHeight:Infinity)
          }
          check('viewport',0,0,innerWidth,innerHeight)
          return problems
        }
        const diagram=q('#cutaway svg')||q('#cutaway')
        const b=box(diagram)
        let top=0,bottom=innerHeight,left=0,right=innerWidth
        for(let e=diagram.parentElement;e;e=e.parentElement){
          const style=getComputedStyle(e),r=box(e)
          if(style.overflowY!=='visible'){top=Math.max(top,r.top+e.clientTop);bottom=Math.min(bottom,r.top+e.clientTop+e.clientHeight)}
          if(style.overflowX!=='visible'){left=Math.max(left,r.left+e.clientLeft);right=Math.min(right,r.left+e.clientLeft+e.clientWidth)}
        }
        const h=Math.max(0,Math.min(bottom,b.bottom)-Math.max(top,b.top))
        const w=Math.max(0,Math.min(right,b.right)-Math.max(left,b.left))
        const aside=q('aside')
        return {
          font:parseFloat(getComputedStyle(document.documentElement).fontSize),
          diagram:{height:Math.round(b.height),visible:Math.round(h),pct:b.height*b.width?Math.round(100*h*w/b.height/b.width):0,
            belowFold:Math.max(0,Math.ceil(b.bottom-bottom)),asideScroll:aside.scrollHeight-aside.clientHeight},
          header:row('#top','button,#clock,#weather,.nameplate'),
          crew:row('#crewCall',':scope > *'),
          watch:row('#watchLine',':scope > *'),
          helm:row('#helm','button,input,#helmMode,.actual,.dial-head > span:first-child,.ordered,#bilge,.thermal > span'),
          text:['#hullState','#faults','#bilge span','#crewETA'].flatMap(clippedText),
          pageOverflow:[q('#game').scrollWidth-innerWidth,q('#game').scrollHeight-innerHeight]
        }
      })
      assert.ok(Math.abs(metrics.font-16*scale/100)<.1)
      console.log(name,JSON.stringify(metrics))
      results.push({name,...metrics})
    }
  }
  await writeFile(resolve(out,'metrics.json'),JSON.stringify(results,null,2)+'\n')
  assert.deepEqual(errors,[])
  if(!process.env.BASELINE)for(const item of results){
    assert.equal(item.diagram.pct,100,item.name)
    assert.deepEqual(item.pageOverflow,[0,0],item.name)
    for(const key of ['header','crew','watch','helm','text'])assert.deepEqual(item[key],[],item.name+' '+key+': '+item[key].join(' | '))
  }
}finally{await browser.close()}
