// Build a self-contained audition of the measured output, without gain normalization.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const dir='docs/evidence/core87/audio/'
const {rows}=JSON.parse(await readFile(dir+'audio.json','utf8'))
const sources={}
for(const row of rows){
  for(const version of ['baseline','candidate']){
    const id=version+'-'+row.speed
    const data=await readFile(dir+id+'.wav')
    assert.equal(row[version].hash,createHash('sha256').update(data).digest('hex'))
    sources[id]='data:audio/wav;base64,'+data.toString('base64')
  }
}
const html=`<!doctype html><meta charset="utf-8"><title>Project Abyss · Motor and water</title>
<style>
body{margin:12vh auto;max-width:720px;padding:0 24px;background:#101d22;color:#e7edec;font:17px/1.5 system-ui}
header{font:14px monospace;color:#9ec9bf;letter-spacing:.14em;border-bottom:1px solid #59706c;padding-bottom:14px}
h1{font:36px Georgia,serif;margin-bottom:10px}p{color:#bacdc8}
section{display:flex;gap:6px;margin-top:16px}
button{font:inherit;color:inherit;background:#294047;border:1px solid #506762;cursor:pointer;padding:10px;flex:1}
button[aria-pressed=true]{background:#e6c489;color:#142728}
audio{width:100%;margin:22px auto 10px}output{font:16px monospace;color:#b1e7d8}
</style>
<header>PROJECT ABYSS &nbsp; / &nbsp; SOUND STUDY &nbsp; 87</header>
<h1>Motor and water at 38 metres</h1>
<p>Play a six-second sample, then switch versions or change speed. The position carries over so you can compare the same moment in each recording.</p>
<section aria-label="Version"><button data-version="baseline">0.86 · Original</button><button data-version="candidate">0.87 · Revised</button></section>
<section aria-label="Speed">${rows.map(r=>'<button data-speed="'+r.speed+'">'+(r.speed?r.speed+' kn':'Stopped')+'</button>').join('')}</section>
<audio controls loop></audio>
<output aria-live="polite"></output>
<p>The sea conditions, volume and noise sequence are fixed. Listen for a rhythm in the motor and water as speed increases. The stopped pair is a control.</p>
<script>
const clips=${JSON.stringify(sources)}
const player=document.querySelector('audio')
let version='candidate',speed='16'
function choose(button){
  const time=player.currentTime
  const play=!player.paused
  if(button?.dataset.version)version=button.dataset.version
  if(button?.dataset.speed)speed=button.dataset.speed
  document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.version===version||b.dataset.speed===speed))
  player.src=clips[version+'-'+speed]
  player.currentTime=time
  if(play)player.play().catch(()=>{})
  document.querySelector('output').textContent=(version==='candidate'?'Revised':'Original')+' · '+speed+' kn'
}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b))
choose()
</script>`
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const p=await browser.newPage()
 await p.setContent(html)
 await p.evaluate(()=>document.querySelector('audio').play())
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>.25)
 for(const speed of [0,8,16,24]){
   await p.click('[data-speed="'+speed+'"]')
   for(const version of ['baseline','candidate']){
     await p.click('[data-version="'+version+'"]')
     await p.waitForFunction(()=>{const a=document.querySelector('audio');return a.readyState>=3&&!a.paused&&a.duration===6&&a.currentTime>.2})
     assert.match(await p.innerText('output'),new RegExp(speed+' kn'))
   }
 }
 await writeFile(process.argv[2]||'../Abyss-0.87.0-audio.html',html)
 console.log('PASS')
}finally{await browser.close()}
