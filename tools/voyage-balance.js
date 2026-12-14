// Same day-one starts and 16 kn main-route controller as drive-balance.js.
// Jump across the transit to isolate campaign consequences from UI timing.
import {sortie,order,step} from '../sim.js'
import {newTheatre,nextDay} from '../breakwater.js'
import {voyageInfo} from '../voyage.js'
import {savePatrol,loadPatrol} from '../save.js'
import {isDeepStrictEqual} from 'node:util'
import assert from 'node:assert/strict'

function checkpoint(s,row){
  const data=new Map()
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
  row.samples++
  if(!savePatrol(s,store)||!isDeepStrictEqual(loadPatrol(store).state,s)){
    if(!row.errors)console.error('Save mismatch',row.route,row.refit,s.battle.c.region,s.battle.c.seed,s.battle.index,s.time)
    row.errors++
  }
}

function play(seed,region,row){
  let c=newTheatre(seed,region)
  for(const job of [0,2,1]){
    if(row.route!=='legacy'){
      c.voyage={job,route:row.route==='mixed'?(job===1?'direct':'tender'):row.route,elapsed:0}
      c.voyage.elapsed=voyageInfo(c,c.voyage).arrival
      assert.ok(Number.isFinite(c.voyage.elapsed)&&c.voyage.elapsed>0)
    }
    const s=sortie(c,job)
    order(s,'speed',16)
    order(s,'guide')
    while(!s.result){
      if(!s.battle.secured)order(s,'fire')
      if(s.time===0||s.time===75||s.battle.plan.seconds===5)checkpoint(s,row)
      step(s)
    }
    row.sorties++
    if(s.result==='win')row.completed++
    else if(s.time>=s.deadline)row.expired++
    c=nextDay(c,s)
    assert.ok(!c.voyage,'Voyage must clear on return')
    // As in drive-balance, stop at the first failed assignment.
    if(s.result!=='win'||c.result)break
    if(row.refit==='fixed'||c.ammo<2){
      row.refits++
      c=nextDay(c,null)
      if(c.result)break
    }
  }
  return c.result==='win'
}

const start=Number(process.env.START??301)
const rows=[]
for(const refit of ['low stores','fixed']){
  const baseline=[]
  for(const route of ['legacy','direct','tender','mixed']){
    const row={refit,route,wins:0,gains:0,regressions:0,sorties:0,completed:0,expired:0,refits:0,samples:0,errors:0}
    let pair=0
    for(let region=0;region<4;region++)for(let seed=start;seed<start+24;seed++){
      const won=play(seed,region,row)
      if(route==='legacy')baseline.push(won)
      row.wins+=+won
      row.gains+=+(won&&!baseline[pair])
      row.regressions+=+(!won&&baseline[pair])
      pair++
    }
    rows.push(row)
  }
}
console.log('96 campaigns per row, seeds',start,'through',start+23,'across four regions. Paired changes versus legacy within refit policy.')
console.table(rows)
if(rows.some(r=>r.errors))process.exitCode=1
