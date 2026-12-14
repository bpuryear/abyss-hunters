// node tools/ocean-legacy42.mjs > docs/evidence/core42/ocean-legacy.json
// Requires tar and Git history through 0.41. Generate real v1 journals in a
// temporary directory. Compare voyage state separately from revised log text.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const revision='c99594fad2584d8efa020fd3892812ae42ae7ee3'
const old=mkdtempSync(join(tmpdir(),'abyss-041-'))
process.on('exit',()=>rmSync(old,{recursive:true,force:true}))
const archive=execFileSync('git',['archive',revision,'--','*.js','package.json'],{cwd:root,maxBuffer:1<<25})
execFileSync('tar',['-x','-C',old],{input:archive})
async function load(dir){
  const game={}
  for(const file of ['planner','single-check','sim','combat-watch'])
    Object.assign(game,await import(pathToFileURL(join(dir,file+'.js'))))
  return game
}
const legacy=await load(old),current=await load(root)
const seeds=[1987,55,8,97,92,4294967295]
const stats={revision,seeds,v1Restored:0,v1Continued:0,v1ResavedAfterAdvance:0,v2Restored:0,wins:0,losses:0,changedPassages:0}
function voyage(s){
  const {time,deadline,x,y,heading,depth,speed,goal,hazards,contacts,result,reason,hull,repairs}=s
  const {traffic,plan,own,convoy,secured,sweep}=s.battle
  return {time,deadline,x,y,heading,depth,speed,goal,hazards,contacts,result,reason,hull,repairs,
    traffic,plan,own,convoy,secured,sweep}
}
function advance(game,s){game.step(s);game.respond(s)}

for(const seed of seeds)for(const outer of [false,true]){
  const code=(seed%3)*2+Number(outer)
  const start=game=>game.startEncounter(seed,outer,Math.floor(code/2),true,'ocean')
  const s=start(legacy),fresh=start(current)
  const inputs=[[0,'ocean',code]]
  const modern=current.encodeBattle(fresh,inputs)
  assert.equal(JSON.parse(modern)[0],2)
  assert.ok(!fresh.battle.legacyOcean)
  assert.deepEqual(current.decodeBattle(modern).state,fresh)
  assert.equal(legacy.decodeBattle(modern),null)
  stats.v2Restored++
  if(s.goal.x!==fresh.goal.x||s.goal.y!==fresh.goal.y)stats.changedPassages++

  function command(key){
    legacy.order(s,key)
    inputs.push([s.time,key,null])
  }
  if(!outer)command('guide')
  // Exercise both a completed objective and a voyage with it left open.
  if(seed!==55)command('fire')
  const {delay,service}=s.battle.convoy
  const checkpoints=new Set([0,delay,delay+service,700])
  let continued
  while(!s.result){
    if(s.time===36&&seed!==55)command('fire')
    if(s.time===s.battle.lastOwn&&s.repairs)command('patch')
    if(checkpoints.has(s.time)){
      const raw=legacy.encodeBattle(s,inputs)
      assert.equal(JSON.parse(raw)[0],1)
      const restored=current.decodeBattle(raw)
      assert.ok(restored,'Failed v1 restore at '+seed+' / '+s.time)
      assert.equal(restored.state.battle.legacyOcean,true)
      assert.deepEqual(voyage(restored.state),voyage(s))
      assert.equal(current.encodeBattle(restored.state,restored.inputs),raw)
      const notices=restored.state.log.filter(line=>line.startsWith('Bergen reports'))
      assert.equal(notices.length,Number(s.time>=delay)+Number(s.time>=delay+service))
      stats.v1Restored++
      if(s.time===700)continued=restored.state
    }
    advance(legacy,s)
    if(continued){
      advance(current,continued)
      assert.equal(continued.result,s.result)
      if(s.time===701){
        assert.equal(current.encodeBattle(continued,inputs),legacy.encodeBattle(s,inputs))
        stats.v1ResavedAfterAdvance++
      }
    }
  }
  assert.ok(continued)
  assert.deepEqual(voyage(continued),voyage(s))
  stats.v1Continued++
  if(s.result==='win')stats.wins++
  else stats.losses++
}
assert.equal(stats.v1Restored,seeds.length*8)
assert.ok(stats.wins&&stats.losses)
assert.ok(stats.changedPassages>0,'No distinct geometry was sampled')
console.log(JSON.stringify(stats,null,2))
