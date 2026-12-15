// node tools/legacy51.mjs from a Git checkout (Node 22.15+ or 24).
// Load each pinned simulation directly from Git without changing the checkout.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import * as modules from 'node:module'
import {fileURLToPath} from 'node:url'
import {decodeBattle,encodeBattle} from '../single-check.js'

const base=new URL('../',import.meta.url)
const cwd=fileURLToPath(base)
const revisions=[
  ['0.58','6926ecb5e950f222c9587d114d29a5724ad75c38'],
  ['0.57','a13d20a6c26fcc4590cc7b96e89e8e087fe3da8d'],
  ['0.56','7ec0d2c9f9c3f4f2936ad06d47d25a457e20b41d'],
  ['0.49','19aef71a39ab51e0b1729b34f938af985dd5d69f'],
  ['0.48','c32692b849381ba6ad20cfee574acd07bf80f61b'],
  ['0.41','c99594fad2584d8efa020fd3892812ae42ae7ee3']
]
let passed=0,skipped=0
for(const [version,rev] of revisions){
  const check=spawnSync('git',['cat-file','-e',rev+'^{commit}'],{cwd})
  if(check.error)throw check.error
  if(check.status!==0){
    console.log('SKIP',version,rev,'Git revision unavailable')
    skipped++
    continue
  }
  assert.ok(modules.registerHooks,'Historical imports require Node 22.15+ or 24')
  // Distinct URLs keep each revision's modules separate from current code
  // and from the other historical versions, including circular imports.
  const suffix='?legacy='+rev
  const hooks=modules.registerHooks({
    resolve(specifier,context,next){
      const result=next(specifier,context)
      if(context.parentURL?.endsWith(suffix)&&result.url.startsWith(base.href))
        result.url+=suffix
      return result
    },
    load(url,context,next){
      if(!url.startsWith(base.href)||!url.endsWith(suffix))return next(url,context)
      const path=url.slice(base.href.length,-suffix.length)
      const source=execFileSync('git',['show',rev+':'+path],{cwd})
      return {format:'module',source,shortCircuit:true}
    }
  })
  try{
    const {startEncounter}=await import('../planner.js'+suffix)
    const old=await import('../single-check.js'+suffix)
    const {order,step}=await import('../sim.js'+suffix)
    if(version==='0.58'){
      const crossing=startEncounter(118,true,0,true,'crossing')
      for(const time of [525,526,880]){
        while(crossing.time<time&&!crossing.result)step(crossing)
        assert.equal(crossing.time,time)
        const raw=old.encodeBattle(crossing,[[0,'crossing',1]])
        const {state,inputs}=decodeBattle(raw)
        assert.equal(encodeBattle(state,inputs),raw)
        console.log('PASS historical crossing',version,time)
        passed++
      }
    }
    if(version==='0.56'||version==='0.57'){
      const sailing=startEncounter(1987,false,0,true,'ocean')
      for(const time of [131,132,333]){
        while(sailing.time<time&&!sailing.result)step(sailing)
        assert.equal(sailing.time,time)
        const raw=old.encodeBattle(sailing,[[0,'ocean',0]])
        const {state,inputs}=decodeBattle(raw)
        assert.equal(encodeBattle(state,inputs),raw)
        const rows=state.battle.convoy.history.G2
        assert.deepEqual(rows.map(row=>row.time),[0,132,333].filter(t=>t<=time))
        console.log('PASS historical convoy',version,time,rows.at(-1).job)
        passed++
      }
    }
    for(const mode of ['ocean','offshore']){
      const s=startEncounter(1987,false,0,true,mode)
      const inputs=[[0,mode,0],[0,'card',1],[0,'fire',null]]
      order(s,'card',1)
      order(s,'fire')
      const {span,windows}=s.battle.wake.run
      for(const time of [1,3*span]){
        while(s.time<time){
          assert.ok(!s.result)
          step(s)
        }
        const raw=old.encodeBattle(s,inputs)
        const restored=decodeBattle(raw)
        assert.ok(restored,'Historical save rejected')
        assert.equal(encodeBattle(restored.state,restored.inputs),raw)
        const wake=restored.state.battle.wake
        assert.deepEqual(wake.lastPattern,time===1?undefined:{span,windows})
        assert.equal(wake.last,s.battle.wake.last)
        if(time===1)assert.deepEqual(wake.run.windows,windows)
        else assert.equal(wake.run,null)
        console.log('PASS',version,mode,time+'s')
        passed++
      }
    }
  }finally{
    hooks.deregister()
  }
}
console.log({passed,skippedRevisions:skipped})
