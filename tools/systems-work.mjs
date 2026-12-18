// Compare live crew orders and an unanswered offer from the same paused career.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'/tmp/systems-work'+(baseline?'-prior':'')
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const raw=(await readFile('docs/evidence/crew-handoff/before.json','utf8')).trim()
const large=process.argv.includes('--large')
const viewport=large?{width:1920,height:1080}:{width:1440,height:900},scale=large?150:120
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}
async function run(action,duration){
  const stages={}
  report.runs.push({action,stages})
  const p=await browser.newPage({viewport,offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const use=async sel=>{
    const el=p.locator(sel+':visible')
    if(large)await el.press('Enter')
    else await el.click()
    await tick(50)
  }
  const act=id=>use('[data-act='+id+']')
  async function capture(stage,elapsed=0){
    const row=stages[stage]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      const visible=sel=>q(sel)?.checkVisibility()?q(sel).innerText:''
      const button=q('#ownSystems'),bounds=button.getBoundingClientRect()
      const hit=r=>[r.left+2,r.right-2].every(x=>[r.top+2,r.bottom-2].every(y=>button.contains(document.elementFromPoint(x,y))))
      return {clock:visible('#clock'),paused:!!q('[data-act=pause].active'),text:button.getAttribute('aria-description'),icon:q('#ownSystems svg').checkVisibility(),
        bounds:bounds.toJSON(),hit:hit(bounds),crew:visible('#crewCall'),
        hint:visible('#hintText'),help:q('#crewETA').title,next:visible('#nextChange')}
    })
    console.log(action,stage,row.clock,row.text,row.hit,row.hint)
    assert.equal(row.clock,new Date((143+elapsed)*1000).toISOString().slice(14,19))
    assert.equal(row.paused,!elapsed)
    assert.ok(row.hit)
    assert.ok(row.icon)
    if(stage==='offer'){
      assert.match(row.crew,/Decide in 1s/)
      assert.match(row.help,/Projected circle entry/)
    }
    if(elapsed<2)assert.equal(row.next,'Sonar report in '+(2-elapsed)+' s')
    if(elapsed===1||elapsed===2){
      assert.match(row.crew,/Helicopter hunting/)
      if(action==='timeout')assert.match(row.crew,/patch timed out · Kit kept/)
    }
    if(baseline)assert.equal(row.text,null)
    else if(stage==='offer'||action==='timeout')assert.equal(row.text,'Sable · Leaking')
    else if(elapsed===duration)assert.equal(row.text,action==='patch'?'Sable · Draining':null)
    else{
      const task='Drive '+action+' · '+(duration-elapsed)+' s'
      assert.ok(row.text.endsWith(task),row.text)
      if(action==='repair')assert.ok(row.hint.includes('Engines locked · '+task),row.hint)
      else{
        if(elapsed===1||elapsed===2){
          assert.ok(row.crew.includes('Sable · '+task))
          assert.match(row.help,/Time left on Sable’s emergency patch/)
        }
        assert.ok(row.crew.includes(task)||row.crew.includes(task.replace(' s','s')),row.crew)
        assert.match(row.hint,/Patch max 4 kn/)
        assert.doesNotMatch(row.hint,/\d+ s\b/)
      }
    }
    await p.screenshot({path:out+'/'+action+'-'+stage+'.jpg',quality:90})
  }
  await use('#continueCareer')
  await capture('offer')
  if(action==='repair'){
    await use('#ownSystems')
    await act('supportDeck')
    await use('[data-support="0"]')
    await p.keyboard.press('Escape')
    if(!await p.isVisible('#deskBody'))await use('#ownSystems')
    await act('repair')
    if(await p.isVisible('#deskClose'))await use('#deskClose')
  }else if(action==='patch')await act(action)
  if(action!=='timeout')await capture('assigned')
  for(let i=1;i<=duration;i++){
    if(await p.isVisible('[data-act=pause].active'))await act('pause')
    await tick(1000)
    if(i<=2||i===duration||i===duration-1)await capture(i,i)
  }
  await p.close()
}
try{
  for(const [action,duration] of [['repair',60],['patch',30],['timeout',2]])await run(action,duration)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
