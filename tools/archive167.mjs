// Synthetic capacity test of the actual report panel. Run separately from patrol QA.
import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
const dir='docs/evidence/core167/archive'
await mkdir(dir,{recursive:true})
const bundle=await build({entryPoints:['report-desk166.js'],bundle:true,write:false,outdir:'unused',format:'iife',globalName:'desk'})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await b.newPage({viewport:{width:1152,height:720}})
  await p.setContent('<dialog id="panel"><h2>Contact log</h2><section id="reportDesk"></section></dialog>')
  await p.addStyleTag({content:'*{box-sizing:border-box}:root{--display:sans-serif;--mono:monospace}'})
  for(const file of bundle.outputFiles){
    if(file.path.endsWith('.css'))await p.addStyleTag({content:file.text})
    else await p.addScriptTag({content:file.text})
  }
  const result=await p.evaluate(()=>{
    const reports166=Array.from({length:64},(_,i)=>({
      id:'K',name:'Kelda',time:12*(64-i),x:50*i,y:100*i,station:['Sonar','Radar'][i%2]
    }))
    const state={time:800,battle:{reports166,seen164:{}},contacts:[]}
    const before=JSON.stringify(state)
    const panel=document.querySelector('#panel')
    panel.showModal()
    desk.mountReports(document.querySelector('#reportDesk'),state)
    const time=panel.querySelector('input'),history=panel.querySelector('#reportHistory')
    const frames=[]
    let clipped=0
    for(let i=0;i<64;i++){
      frames.push(history.childElementCount)
      const r=panel.getBoundingClientRect()
      if(r.width>innerWidth||r.height>innerHeight||panel.scrollWidth>panel.clientWidth||panel.scrollHeight>panel.clientHeight)clipped++
      panel.querySelector('#olderReport').click()
    }
    const earliest=time.value
    panel.querySelector('#latestReport').click()
    return {earliest,restored:time.value,frames,clipped,unchanged:before===JSON.stringify(state)}
  })
  await writeFile(dir+'/report.json',JSON.stringify(result,null,2))
  assert.equal(result.earliest,'12')
  assert.equal(result.restored,'800')
  assert.deepEqual(result.frames,Array.from({length:64},(_,i)=>64-i))
  assert.equal(result.clipped,0)
  assert.ok(result.unchanged)
}finally{await b.close()}
