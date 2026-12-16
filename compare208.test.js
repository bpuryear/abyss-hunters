import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {comparePassages,passageMarkup,portTerms} from './passage-review.js'

function launch(seed,mode='ocean207-2'){
  const s=startEncounter(seed,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  return s
}

function inspect(s){
  const before=structuredClone(s)
  const terms=portTerms(s)
  const routes=comparePassages(s)
  const html=passageMarkup(s,routes)
  const footer=html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)[1]
  assert.deepEqual(s,before)
  return {terms,routes,footer}
}

function waits(terms){
  const table=terms.match(/<table\b[^>]*class="waitComparison"[^>]*>([\s\S]*?)<\/table>/)
  assert.ok(table,'expected a port wait comparison')
  const body=table[1].match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/)[1]
  const rows=[...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
  assert.equal(rows.length,2)
  return Object.fromEntries(rows.map(([,line])=>{
    const name=line.match(/<th\b[^>]*>[^<]*(East|West)/)[1]
    const values=[...line.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)]
    return [name,values.map(([,cell])=>Number(cell.replace(/<[^>]*>/g,'').match(/\d+/)[0]))]
  }))
}

for(const [seed,east,west] of [[1,12,210],[7,210,12]]){
  for(const selected of ['East','West'])test('preview '+selected+' with current waits '+east+'/'+west+' and then switch after booking',()=>{
    const s=launch(seed)
    if(selected==='West')assert.ok(order(s,'selectExit'))
    const {footer,terms}=inspect(s)
    assert.ok(terms.includes("If you book "+selected))
    assert.deepEqual(waits(terms),{
      East:[east,selected==='East'?90:210],
      West:[west,selected==='West'?90:210]
    })
    assert.equal(footer.match(/<button\b[^>]*data-act="bookExit"/g)?.length,1)
    assert.ok(order(s,'bookExit'))
    assert.ok(order(s,'selectExit'))
    const locked=inspect(s)
    assert.doesNotMatch(locked.terms+locked.footer,/bookExit|waitComparison/)
    assert.ok(locked.footer.includes(selected+' exit booked'))
    assert.equal(locked.routes.current.required,210)
    assert.equal(locked.routes.alternate.required,90)
    assert.equal(s.battle.traffic.main.hold,selected==='East'?90:210)
    assert.equal(s.battle.traffic.alternate.hold,selected==='West'?90:210)
  })
}

test('unavailable or expired offers have no comparison table or booking action',()=>{
  const equal=launch(1987)
  const unavailable=inspect(equal)
  assert.doesNotMatch(unavailable.terms+unavailable.footer,/bookExit|waitComparison/)
  const s=launch(7)
  const cutoff=s.battle.convoy.pilotAt-300
  while(s.time<cutoff-1&&!s.result){step(s);respond(s)}
  assert.equal(s.time,cutoff-1)
  assert.match(inspect(s).footer,/data-act="bookExit"/)
  step(s)
  respond(s)
  const {terms,footer}=inspect(s)
  assert.doesNotMatch(terms+footer,/bookExit|waitComparison/)
})

test('a timed departure exposes the same offer while repairs are in progress',()=>{
  const s=launch(28,'ocean199-2')
  while(s.time<415&&!s.result){step(s);respond(s)}
  order(s,'repair')
  assert.equal(s.repairing,60)
  const before=structuredClone(s)
  assert.deepEqual(waits(portTerms(s)),{East:[210,90],West:[12,210]})
  assert.deepEqual(s,before)
})
