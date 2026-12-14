// node tools/coastal41.mjs > docs/evidence/core41/coastal41.json
// Requires Git history through the 0.38 release and tar. No working tree writes.
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../', import.meta.url))
const revision='3e42a08bc6926bd91083e96b21dfa32b8f924b06'
const old=mkdtempSync(join(tmpdir(),'abyss-038-'))
process.on('exit',()=>rmSync(old,{recursive:true,force:true}))
const archive=execFileSync('git',['archive',revision,'--','*.js','package.json'],{cwd:root,maxBuffer:1<<25})
execFileSync('tar',['-x','-C',old],{input:archive})
async function load(dir){
 const a={}
 for(const file of ['planner','single-check','sim','combat-watch','resonance'])Object.assign(a,await import(pathToFileURL(resolve(dir,file+'.js'))))
 return a
}
const legacy=await load(old),now=await load(root)
const checkpoints=new Set([0,3,9,17,18,74,75,82,100,106,122,158,159,174])
const stats={version:revision.slice(0,7),seeds:[1987,97,197,92,0,4294967295],checkpoints:0,continued:0,legacyRoutes:0}
const hash=createHash('sha256')
for(const seed of stats.seeds)for(let code=0;code<6;code++){
 const s=legacy.startEncounter(seed,!!(code%2),Math.floor(code/2),true,true)
 const journal=[[0,'offshore',code],[0,'watch','patch']]
 legacy.assignWatch(s,'patch')
 const input=(key,value=null)=>{assert.ok(legacy.order(s,key,value));journal.push([s.time,key,value])}
 input('card',1);input('fire')
 for(let t=0;t<=174&&!s.result;t++){
   if(t===s.battle.lastOwn+1&&s.battle.lastOwn>=0&&s.battle.support.active<0&&s.battle.support.progress[1]===0)input('support',1)
   const p=legacy.pulse(s)
   if(p?.open&&!p.played&&p.index<2)input('beat')
   if(checkpoints.has(t)){
     const raw=legacy.encodeBattle(s,journal)
     hash.update(raw)
     const base=legacy.decodeBattle(raw),read=now.decodeBattle(raw)
     assert.ok(read)
     assert.equal(read.state.deadline,330)
     assert.equal(read.state.battle.convoy,undefined)
     assert.equal(read.state.battle.bluewater,undefined)
     for(const key of ['state','inputs','review','course','previousPose'])assert.deepEqual(read[key],base[key])
     assert.equal(now.encodeBattle(read.state,read.inputs),raw)
     stats.checkpoints++
     for(let i=0;i<40&&!base.state.result;i++){
       legacy.step(base.state);legacy.respond(base.state)
       now.step(read.state);now.respond(read.state)
     }
     assert.deepEqual(read.state,base.state)
     stats.continued++
   }
   legacy.step(s);legacy.respond(s)
 }
 stats.legacyRoutes++
}
const ocean=now.startEncounter(1987,false,0,true,'ocean')
const token=[[0,'ocean',0]]
for(let t=0;t<262;t++)now.step(ocean)
const raw=now.encodeBattle(ocean,token)
const restored=now.decodeBattle(raw)
assert.deepEqual(restored.state,ocean)
assert.equal(ocean.deadline,1320)
assert.equal(legacy.decodeBattle(raw),null)
console.log(JSON.stringify({...stats,journalHash:hash.digest('hex'),ocean:{time:ocean.time,deadline:ocean.deadline,jobs:ocean.battle.convoy.members.map(v=>v.job),legacyRejected:true}},null,2))
