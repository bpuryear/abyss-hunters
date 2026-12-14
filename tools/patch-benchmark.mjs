// Single battle, main lane by default. Evaluate each offer before the next simulation tick.
import {sortie,step,order,forecast} from '../sim.js'
import {newTheatre} from '../breakwater.js'
import {prepareCrossing} from '../crossing.js'
import {patchOffer} from '../patch.js'
import assert from 'node:assert/strict'

const first=Number(process.env.START??1)
const alternate=process.env.LANE==='alternate'
const delay=Number(process.env.DELAY??0)
const policies=['none','always','earlier']
function run(seed,policy){
  const s=prepareCrossing(sortie(newTheatre(seed,2),0))
  const startKits=s.repairs
  let firstDamage,patches=0,restored=0,rejected=0

  while(!s.result){
    if(s.time===delay)order(s,alternate?'divert':'guide')
    if(!s.battle.secured)order(s,'fire')
    if(policy!=='none'&&patchOffer(s)){
      let accept=policy==='always',restore=false
      if(policy==='earlier'){
        const plain=forecast(s).arrival??Infinity
        const changed=forecast(s,true).arrival??Infinity
        accept=changed<plain
        restore=accept&&plain===Infinity
      }
      if(accept){
        if(order(s,'patch')){patches++;restored+=+restore}
        else rejected++
      }
    }
    step(s)
    firstDamage??=s.battle.own.latest
  }
  return {won:s.result==='win',time:s.time,firstDamage:firstDamage??'none',kits:startKits-s.repairs,patches,restored,rejected}
}
const rows=[]
for(let seed=first;seed<first+128;seed++){
  const row={seed}
  for(const policy of policies)row[policy]=run(seed,policy)
  for(const policy of policies)assert.equal(row[policy].firstDamage,row.none.firstDamage)
  rows.push(row)
}
function summarize(group,damage,policy,baseline='none'){
  const sum=fn=>group.reduce((n,row)=>n+Number(fn(row[policy],row[baseline])),0)
  return {damage,policy,baseline,n:group.length,wins:sum(p=>p.won),
    gains:sum((p,b)=>p.won&&!b.won),regressions:sum((p,b)=>!p.won&&b.won),
    kits:sum(p=>p.kits),accepted:sum(p=>p.patches),rejected:sum(p=>p.rejected),
    rescuedETA:sum(p=>p.restored),fasterBothWon:sum((p,b)=>p.won&&b.won&&p.time<b.time)}
}
console.log(alternate?'Alternate lane':'Main lane','helm delay',delay,'Seeds',first,'through',first+127,'inclusive. First damage from the unmodified run. Kits consumed across all runs.')
const table=[]
for(const damage of ['all',...new Set(rows.map(r=>r.none.firstDamage))]){
  const group=rows.filter(r=>damage==='all'||r.none.firstDamage===damage)
  for(const p of policies)table.push(summarize(group,damage,p))
  table.push(summarize(group,damage,'earlier','always'))
}
console.table(table)
for(const p of policies.slice(1))console.log(p,'regression seeds vs none',rows.filter(r=>r.none.won&&!r[p].won).map(r=>r.seed))
