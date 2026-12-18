import {comparePassages,passageMarkup} from './passage-review.js'
import {warHint} from './captain-flow.js'
import {weaponTrack} from './weapon-track.js'
import {battleAdvice,briefingObjective} from './launch-panel.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain} from './captain-save.js'
import {battleObjective,remainingPatrolTargets,weaponBrief} from './captain-watch.js'
import {watchView} from './watch-view.js'
import {warInventory} from './war-patrol.js'
import {step,order} from './sim.js'
import {respond} from './combat-watch.js'
import {startCareerPatrol} from './captain-patrol.js'

for(const [file,expected] of [
  ['live-brief/second-withdraw',/Hold fire until port/],
  ['live-brief/second-clear',/All listed targets confirmed sunk/],
  ['live-brief/second-loss',/Petrel · Torpedoes only/],
  ['reid-yard/173',/Helicopter still hunting/],
  ['reid-yard/pump-returning',/Hold fire until port/],
  ['faslane-stand-down/empty-active',/No enemy vessels are listed/]
])test('public briefing after Continue · '+file,()=>{
  const raw=readFileSync(new URL('./docs/evidence/'+file+'.json',import.meta.url),'utf8')
  const s=loadCaptain({getItem:()=>raw}).replay.state
  const before=structuredClone(s)
  const lines=weaponBrief(s)
  assert.deepEqual(lines,weaponBrief(watchView(s)))
  assert.match(lines.join(' '),expected)
  assert.doesNotMatch(lines.join(' '),/VLS can damage Kelda/)
  assert.deepEqual(s,before)
})

test('late withdrawal warns only while the depth charges are incoming',()=>{
  const s=startCareerPatrol('raider')
  function until(t){while(s.time<t){step(s);respond(s)}}
  order(s,'survey','Sonar')
  until(12)
  s.battle.selected='C05'
  assert.ok(order(s,'prepare','single'))
  until(16)
  assert.ok(order(s,'fire'))
  until(52)
  const due=s.battle.response.due
  until(due-1)
  assert.ok(order(s,'breakOff'))
  assert.match(weaponBrief(s)[0],/Depth charges still incoming/)
  assert.match(warInventory(s.battle),/Heavy upgrade retained/)
  until(due)
  assert.deepEqual(weaponBrief(s),['Sable · Hold fire until port.'])
})

test('legacy single-target orders and depleted stores give no unusable advice',()=>{
  const s=startCareerPatrol('wolf')
  const b=s.battle
  assert.match(weaponBrief(s).join(' '),/VLS can damage Kelda/)
  b.vlsSpent=true
  assert.match(weaponBrief(s).join(' '),/VLS spent/)
  b.vlsSpent=false
  b.career.legacyStores=true
  assert.deepEqual(remainingPatrolTargets(s),['C04'])
  b.ammo=0
  assert.match(weaponBrief(s)[0],/No compatible rounds/)
})

function savedBattle(file){
  const raw=readFileSync(new URL('./docs/evidence/'+file+'.json',import.meta.url),'utf8')
  return loadCaptain({getItem:()=>raw}).replay.state
}
const routes=s=>passageMarkup(s,comparePassages(s))

test('exit orders leave the incoming decision live until Sable actually evades',()=>{
  const s=savedBattle('incoming-watch/continue-before')
  assert.doesNotMatch(routes(s),/routeDanger|trigger Evade/)
  const close=savedBattle('incoming-watch/close')
  for(const choice of ['selectExit','bookExit']){
    const state=structuredClone(close)
    assert.ok(order(state,choice))
    assert.match(routes(state),/Incoming torpedo · 7 s left/)
    while(state.time<153){step(state);respond(state)}
    assert.match(routes(state),/Incoming torpedo · 1 s left/)
    assert.ok(order(state,'evade'))
    assert.doesNotMatch(routes(state),/routeDanger/)
    step(state);respond(state)
    assert.equal(state.battle.incoming.phase,'miss')
  }
})

test('changing exit leaves the escort countdown live until Break off',()=>{
  const s=savedBattle('escort-choice/withdraw-before')
  assert.ok(order(s,'selectExit'))
  assert.match(routes(s),/Depth charges · 3s\. Exit orders do not trigger Break off/)
  assert.ok(order(s,'breakOff'))
  assert.doesNotMatch(routes(s),/routeDanger/)
})

const titlePreview=state=>warHint({career:{name:'Reid'},replay:{state}})
function briefing(s){
  const {alert,lines}=battleAdvice(s)
  return [alert?.title,alert?.detail,...lines].join(' ')
}

for(const file of ['escort-choice/early-before','watch-hunt/before']){
  test('Break off distinguishes a prepared round from a launched one · '+file,()=>{
    const s=savedBattle(file)
    assert.ok(order(s,'prepare','single'))
    assert.equal(battleAdvice(s).alert.action,'breakOff')
    assert.match(battleAdvice(s).alert.prompt,/Cancels preparation.*Round kept/)
    assert.match(briefing(s),/cancels preparation/i)
    for(let i=0;i<4;i++){step(s);respond(s)}
    assert.ok(order(s,'fire'))
    const before=structuredClone(s)
    assert.match(briefing(s),/weapons? (in flight )?continue/i)
    assert.doesNotMatch(briefing(s),/cancels preparation|prepare a round/i)
    assert.deepEqual(s,before)
    assert.ok(order(s,'breakOff'))
    assert.match(briefing(s),/Hold fire until port/)
    assert.ok(s.battle.pending)
    assert.equal(battleAdvice(s).alert?.action,undefined)
    assert.match(briefing(s),/Your torpedo · Kelda · Report in 36 s/)
  })
}

test('helicopter intent waits for Fleet, then replaces the launch hold as the decision',()=>{
  const s=savedBattle('flight-watch/before')
  assert.doesNotMatch(briefing(s),/helicopter/i)
  step(s);respond(s)
  assert.match(briefing(s),/Helicopter overhead.*Intent unknown/)
  assert.doesNotMatch(briefing(s),/hunt|Break off/i)
  while(s.time<144){step(s);respond(s)}
  // Construct the overlap with a surviving launch restriction.
  s.battle.incoming={phase:'miss',at:142,resume:155}
  const {alert,lines}=battleAdvice(s)
  assert.match(alert.title,/Helicopter hunting/)
  assert.match(lines.join(' '),/missed Sable.*11s left/)
  s.battle.incoming={phase:'confirmed',confirmed:140}
  assert.match(battleAdvice(s).alert.title,/Incoming torpedo/)
})

test('patch decision precedes a hunt without concealing the helicopter',()=>{
  const s=startCareerPatrol('raider')
  function until(t){while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  s.battle.selected='C05'
  assert.ok(order(s,'prepare','single'))
  // Delay launch so one second of the repair window overlaps Fleet's report.
  until(37)
  assert.ok(order(s,'fire'))
  until(134)
  assert.ok(order(s,'survey','Sonar'))
  until(144)
  const {alert,lines}=battleAdvice(s)
  assert.match(alert.title,/Drive patch/)
  assert.equal(alert.reviewBreach,true)
  assert.match(alert.detail,/1 kit · Patch takes 30s · 4 kn limit · pumps off/)
  assert.equal(alert.action,undefined)
  assert.match(lines.join(' '),/Helicopter hunting.*patch decision first/)
  assert.doesNotMatch(briefing(s),/Break off/)
  assert.equal(lines.filter(line=>line==='Sonar report in 2 s').length,1)
  assert.match(routes(s),/Breach · 1 s to decide.*Helicopter hunt/s)
  assert.ok(order(s,'patch'))
  assert.doesNotMatch(routes(s),/routeDanger/)
  assert.equal(battleAdvice(s).alert.action,'breakOff')
  assert.match(briefing(s),/Sonar report in 2 s.*Drive patch · 30 s/)
  until(146)
  assert.doesNotMatch(briefing(s),/Sonar report in/)
  assert.match(briefing(s),/Drive patch · 28 s/)
})

for(const kind of ['single','heavy','vls'])test('outgoing '+kind+' keeps its own report through expiry and inspection',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  function until(t){while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  b.selected='C05'
  assert.ok(order(s,'prepare',kind))
  until(191)
  assert.ok(order(s,'fire'))
  assert.ok(order(s,'survey','Sonar'))
  const end=b.pending
  b.selected='P8'
  const before=structuredClone(s)
  assert.match(briefing(s),/Kelda · Report in .*Track weapon .*Sonar report in 12 s/)
  const breach=structuredClone(s)
  breach.battle.lastOwn=s.time
  breach.battle.own.latest='drive'
  breach.battle.own.drive=1
  const advice=battleAdvice(breach)
  assert.ok(advice.alert.reviewBreach)
  assert.equal(advice.lines.filter(line=>line==='Sonar report in 12 s').length,1)
  assert.equal(advice.lines.filter(line=>line.includes('Kelda · Report in')).length,1)
  assert.doesNotMatch(briefing(s),/P8|Prepare a round|confirmed sunk/)
  assert.deepEqual(s,before)
  until(192)
  assert.equal(weaponTrack(s).visible,false)
  assert.match(briefing(s),/Track expired · Report in .*Camera unavailable.*Sonar report in 11 s/)
  assert.doesNotMatch(briefing(s),/Kelda|Track weapon|impact|hit/i)
  until(203)
  assert.equal(weaponTrack(s).visible,true)
  assert.match(briefing(s),/Kelda · Report in .*Track weapon/)
  assert.doesNotMatch(briefing(s),/Camera unavailable/)
  until(end-1)
  assert.equal(briefing(s).includes('Track weapon'),weaponTrack(s).visible)
  assert.match(briefing(s),/Report in 1 s/)
  assert.doesNotMatch(briefing(s),/Sonar report in/)
  until(end)
  assert.doesNotMatch(briefing(s),/Report in|Camera unavailable|Track weapon/)
  const result=kind==='heavy'?/Kelda · Confirmed sunk/:/Kelda · Damaged.*One more hit/
  assert.match(briefing(s),result)
  assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
  assert.match(briefing(s),/live impact camera/)
  const hidden=structuredClone(s)
  delete hidden.battle.seen164.C05
  hidden.log=[]
  hidden.logTimes=[]
  // The report remains public even after the contact and rolling log disappear.
  assert.match(briefing(watchView(hidden)),result)
  assert.doesNotMatch(briefing(hidden),/live impact camera/)
  until(end+5)
  assert.match(briefing(s),/live impact camera/)
  until(end+6)
  assert.equal(weaponTrack(s),null)
  assert.doesNotMatch(briefing(s),/live impact camera/)
})

test('incoming alert and outgoing report remain separate through Evade',()=>{
  const s=savedBattle('incoming-watch/close')
  assert.equal(battleAdvice(s).alert.action,'evade')
  assert.match(battleAdvice(s).alert.prompt,/Evade now keeps the Petrel order.*Time stays paused in Battle orders/)
  assert.ok(order(s,'fire'))
  assert.match(battleAdvice(s).alert.prompt,/Launched weapon continues/)
  assert.match(briefing(s),/Evade within 7s.*Your torpedo · Petrel · Report in 36 s/)
  assert.ok(order(s,'evade'))
  assert.equal(battleAdvice(s).alert.action,undefined)
  while(s.time<154){step(s);respond(s)}
  assert.match(briefing(s),/missed Sable.*38s left.*Your torpedo · Petrel · Report in 29 s/)
})

test('expiry and stand-down describe the released round separately from a fresh track',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  function until(t){while(s.time<t){step(s);respond(s)}}
  function read(){
    const advice=battleAdvice(s)
    assert.deepEqual(advice,battleAdvice(watchView(s)))
    return advice.lines.join(' ')
  }
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  b.selected='C05'
  assert.ok(order(s,'prepare','vls'))
  until(180)
  assert.ok(order(s,'survey','Sonar'))
  until(192)
  assert.match(read(),/Kelda · VLS · Previous track expired · Order cancelled · Round retained/)
  b.selected='C05'
  assert.match(read(),/Kelda · Track · 180 s left/)
  assert.ok(order(s,'prepare','single'))
  assert.doesNotMatch(read(),/Previous track expired/)
  until(196)
  assert.ok(order(s,'prepare','cancel'))
  assert.match(read(),/Kelda · Single torpedo stood down by captain · Round retained Kelda · Track · 176 s left/)
  until(203)
  assert.match(read(),/stood down/)
  until(204)
  assert.doesNotMatch(read(),/stood down|Request a report/)
  until(367)
  assert.match(read(),/5 s left · Prepare a round in Sable’s Weapons\. Available now ·/)
  until(368)
  assert.match(read(),/4 s left · Track too short/)
  until(372)
  assert.doesNotMatch(read(),/Track ·|Prepare a round in Sable’s Weapons\. Available now ·/)
})

for(const kind of ['single','heavy','vls'])test('lens permissions follow Sable’s '+kind+' order through inspection and evasion',()=>{
  const s=startCareerPatrol('raider'),b=s.battle
  function until(t){while(s.time<t){step(s);respond(s)}}
  const read=()=>battleAdvice(s,true,'X').lines.join(' ')
  assert.ok(order(s,'survey','Sonar'))
  until(12)
  b.selected='C05'
  assert.ok(order(s,'prepare',kind))
  assert.match(read(),/Preparing/)
  until(b.prepared.readyAt)
  assert.match(battleAdvice(s).lines.join(' '),/Ready to launch/)
  if(kind==='vls'){
    assert.match(read(),/Loaded · Review only Close Orders, then leave lens \[X\]/)
    assert.doesNotMatch(read(),/Ready to launch/)
  }else{
    assert.match(read(),/Ready to launch/)
    assert.doesNotMatch(read(),/leave lens/)
  }
  b.selected='P8'
  assert.match(read(),kind==='vls'?/reselect Kelda in Contacts, then leave lens \[X\]/:/Reselect to launch/)
  b.incoming={phase:'confirmed',evaded:s.time,resume:s.time+11}
  assert.match(read(),/Launch suspended/)
  assert.doesNotMatch(read(),/Ready to launch|Review only/)
  b.reportUntil.C05=s.time+11
  assert.match(read(),/order cancels/)
  assert.doesNotMatch(read(),/leave lens/)
})

for(const mission of ['sweep','raider']){
  test(mission+' distinguishes a local report, submission and expiry',()=>{
    const s=savedBattle('sighting/'+mission+'-initial')
    assert.match(briefing(s),/unsent.*Send Kelda sighting to Fleet/)
    assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
    for(let i=0;i<5;i++){step(s);respond(s)}
    assert.ok(order(s,'submitSighting','C05'))
    const receipt=/Fleet accepted Kelda sighting from 00:12 · Accepted at 00:17/
    assert.match(briefing(s),receipt)
    s.battle.selected='P8'
    assert.match(briefing(s),receipt)
    while(s.time<192){step(s);respond(s)}
    assert.match(briefing(s),receipt)
    assert.doesNotMatch(briefing(s),/Send Kelda|Track ·/)
  })

  test(mission+' pursuit starts with Fleet intelligence and requires Sable’s own observation to send',()=>{
    const s=savedBattle('sighting/'+mission+'-pursuit'),b=s.battle
    const before=structuredClone(s)
    assert.match(briefing(s),/Fleet · Kelda · Track · 180 s left · Select Kelda in Contacts/)
    assert.doesNotMatch(briefing(s),/Request a report|Send Kelda|Fleet accepted/)
    assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
    assert.deepEqual(s,before)
    b.selected='C05'
    assert.match(briefing(s),/Prepare a round in Sable’s Weapons\. Available now ·/)
    assert.ok(!order(s,'submitSighting','C05'))
    assert.ok(order(s,'updateContact','C05'))
    assert.match(briefing(s),/Sable is updating/)
    for(let i=0;i<12;i++){step(s);respond(s)}
    assert.match(briefing(s),/unsent.*Send Kelda sighting/)
    assert.doesNotMatch(briefing(s),/Fleet · Kelda|cannot be sent back/)
  })
}

test('Fleet update advice ends at the 12 second cutoff and drops the expired track',()=>{
  const s=savedBattle('sighting/sweep-pursuit')
  while(s.time<167){step(s);respond(s)}
  assert.match(briefing(s),/Update the track/)
  step(s);respond(s)
  assert.doesNotMatch(briefing(s),/Update the track/)
  while(s.time<180){step(s);respond(s)}
  assert.doesNotMatch(briefing(s),/Fleet · Kelda|cannot be sent back|Select Kelda/)
  assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
})

for(const mission of ['sweep','raider'])test(mission+' inspection keeps a local sighting separate from permission to send',()=>{
  const s=savedBattle('sighting/'+mission+'-pursuit'),b=s.battle
  const advance=t=>{while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'survey','Sonar'))
  advance(12)
  b.selected='C06'
  assert.match(briefing(s),/Selected · Tern · Sonar.*Fleet · Kelda/)
  assert.doesNotMatch(briefing(s),/unsent/)
  b.selected='C05'
  assert.ok(order(s,'updateContact','C05'))
  advance(24)
  for(const id of ['C06','P8']){
    b.selected=id
    const before=structuredClone(s)
    assert.match(briefing(s),/Sable’s Kelda sighting is unsent.*Select Kelda in Contacts to send it to Fleet/)
    assert.doesNotMatch(briefing(s),/choose Send|Prepare a round in Sable’s Weapons\. Available now ·/)
    if(id==='P8')assert.doesNotMatch(briefing(s),/Tern|Royal Viking/)
    assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
    assert.ok(!order(s,'submitSighting','C05'))
    assert.deepEqual(s,before)
  }
  b.selected='C05'
  assert.match(briefing(s),/choose Send Kelda/)
  for(const t of [36,48]){
    assert.ok(order(s,'survey','Sonar'))
    advance(t)
  }
  b.selected='C04'
  assert.match(briefing(s),/Selected · Petrel · Sonar.*Select Kelda in Contacts.*unsent/)
  assert.doesNotMatch(briefing(s),/Request a report|Prepare a round in Sable’s Weapons\. Available now ·/)
  assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
  advance(204)
  assert.doesNotMatch(briefing(s),/unsent|send it to Fleet/)
})

for(const kind of ['single','heavy','vls'])test(kind+' preparation keeps the report decision separate from manual launch',()=>{
  const s=savedBattle('sighting/sweep-initial'),b=s.battle
  const advance=t=>{while(s.time<t){step(s);respond(s)}}
  assert.ok(order(s,'prepare',kind))
  const before=structuredClone(s)
  assert.match(briefing(s),/Preparing.*Launch is manual.*unsent.*Send Kelda sighting/)
  assert.doesNotMatch(briefing(s),/Prepare a round in Sable’s Weapons\. Available now ·/)
  assert.deepEqual(s,before)
  b.selected='P8'
  assert.match(briefing(s),/unsent.*Select Kelda in Contacts/)
  assert.ok(!order(s,'submitSighting','C05'))
  b.selected='C05'
  advance(b.prepared.readyAt)
  assert.match(briefing(s),/Ready to launch.*unsent/)
  assert.ok(order(s,'submitSighting','C05'))
  const receipt='Fleet accepted Kelda sighting from 00:12 · Accepted at 00:'+s.time
  assert.ok(briefing(s).includes(receipt))
  assert.ok(order(s,'updateContact','C05'))
  advance(s.time+12)
  assert.ok(briefing(s).includes(receipt))
  assert.ok(!order(s,'submitSighting','C05'))
  assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
  assert.ok(order(s,'prepare','cancel'))
  assert.equal(briefing(s).split(receipt).length,2)
  assert.ok(order(s,'prepare',kind))
  assert.match(briefing(s),/Preparing.*Fleet accepted/)
  assert.doesNotMatch(briefing(s),/unsent|Send Kelda/)
})

for(const file of ['escort-choice/early-before','watch-hunt/before'])test('urgent crew decisions keep priority over receipts · '+file,()=>{
  const s=savedBattle(file)
  assert.ok(order(s,'prepare','single'))
  const warning=battleAdvice(s)
  assert.equal(warning.alert.tone,'danger')
  assert.doesNotMatch(warning.lines.join(' '),/unsent|Send Kelda/)
  const unsent=structuredClone(s)
  assert.ok(order(s,'submitSighting','C05'))
  assert.deepEqual(battleAdvice(s),warning)
  for(const state of [unsent,s]){
    while(state.time<state.battle.prepared.readyAt){step(state);respond(state)}
    assert.ok(order(state,'fire'))
    const launched=battleAdvice(state)
    assert.equal(launched.alert.tone,'danger')
    assert.match(launched.lines[0],/Your torpedo · Kelda · Report in/)
    assert.doesNotMatch(launched.lines.join(' '),/unsent|Send Kelda|Fleet accepted/)
    assert.doesNotMatch(titlePreview(state),/Kelda sighting/)
  }
  assert.deepEqual(battleAdvice(s),battleAdvice(unsent))
})

test('Fleet preparation follows stock, report expiry and the remapped lens control',()=>{
  const s=savedBattle('sighting/sweep-pursuit'),b=s.battle
  const read=()=>battleAdvice(s,true,'G').lines.join(' ')
  b.selected='C05'
  assert.match(briefing(s),/Available now · Single, Heavy or VLS/)
  assert.match(read(),/Available now · Single or Heavy\. Leave lens \[G\] to prepare VLS/)
  b.career.heavySpent=true
  assert.match(briefing(s),/Available now · Single or VLS/)
  b.ammo=0
  assert.match(read(),/Leave lens \[G\] to prepare VLS/)
  assert.doesNotMatch(read(),/Available now ·/)
  b.reportUntil.C05=8
  assert.match(read(),/Track too short/)
  assert.doesNotMatch(read(),/Leave lens|Resume time/)
  b.ammo=1
  b.career.heavySpent=false
  assert.match(read(),/Available now · Single\./)
  assert.doesNotMatch(read(),/Heavy|VLS/)
  b.reportUntil.C05=24
  assert.match(briefing(s),/Available now · Single or VLS/)
  b.observation={id:'C05',until:12}
  assert.match(briefing(s),/Available now · Single, Heavy or VLS/)
})

for(const kind of ['single','heavy','vls'])test(kind+' launch keeps Fleet submission separate from the pending weapon report',()=>{
  const s=savedBattle('sighting/sweep-initial'),b=s.battle
  assert.ok(order(s,'prepare',kind))
  while(s.time<b.prepared.readyAt){step(s);respond(s)}
  assert.ok(order(s,'fire'))
  const before=structuredClone(s)
  const preview=titlePreview(s)
  assert.match(preview,/Kelda · Report in [0-9]+ s\nKelda sighting · Unsent/)
  const pending=battleAdvice(s).lines
  assert.match(pending[0],/Kelda · Report in/)
  assert.match(pending[1],/Track weapon/)
  assert.match(pending.at(-1),/unsent.*Send Kelda sighting to Fleet/)
  assert.deepEqual(s,before)
  b.selected='P8'
  assert.match(briefing(s),/unsent.*Select Kelda in Contacts/)
  assert.ok(!order(s,'submitSighting','C05'))
  b.selected='C05'
  assert.ok(order(s,'submitSighting','C05'))
  assert.ok(!order(s,'submitSighting','C05'))
  assert.equal(titlePreview(s),preview.replace('Unsent','Fleet accepted'))
  const accepted=battleAdvice(s).lines
  assert.deepEqual(accepted.slice(0,-1),pending.slice(0,-1))
  assert.match(accepted.at(-1),/Fleet accepted Kelda sighting from 00:12 · Accepted at/)
  assert.doesNotMatch(briefing(s),/unsent|Send Kelda/)
  assert.deepEqual(battleAdvice(s),battleAdvice(watchView(s)))
})

test('Continue never invites a duplicate or a stale report during flight',()=>{
  const s=savedBattle('sighting/sweep-pursuit'),b=s.battle
  b.selected='C05'
  assert.ok(order(s,'prepare','single'))
  while(s.time<b.prepared.readyAt){step(s);respond(s)}
  assert.ok(order(s,'fire'))
  assert.doesNotMatch(titlePreview(s),/Kelda sighting/)
  assert.ok(order(s,'updateContact','C05'))
  while(b.observation){step(s);respond(s)}
  assert.match(titlePreview(s),/Kelda sighting · Unsent/)
  const sent=structuredClone(s)
  assert.ok(order(sent,'submitSighting','C05'))
  for(const state of [s,sent])state.battle.reportUntil.C05=state.time
  assert.doesNotMatch(titlePreview(s),/Kelda sighting/)
  assert.match(titlePreview(sent),/Kelda sighting · Fleet accepted/)
})

for(const mission of ['raider','wolf','sweep']){
  test('Break off keeps a late sinking distinct from assignment credit · '+mission,()=>{
    const s=startCareerPatrol(mission)
    function until(t){while(s.time<t){step(s);respond(s)}}
    order(s,'survey','Sonar')
    until(12)
    s.battle.selected='C05'
    for(const t of [12,52]){
      until(t)
      assert.ok(order(s,'prepare','single'))
      until(t+4)
      assert.ok(order(s,'fire'))
    }
    until(88)
    assert.equal(briefingObjective(s,battleAdvice(s).alert?.action),battleObjective(s))
    assert.ok(order(s,'breakOff'))
    for(let t=88;t<=91;t++){
      until(t)
      assert.equal(briefingObjective(s,'breakOff'),battleObjective(s))
      assert.doesNotMatch(briefing(s),/No tonnage|incomplete|Confirmed sunk|Return to complete/)
    }
    for(const read of [titlePreview,briefing])assert.doesNotMatch(read(s),/Confirmed sunk|Return to complete|Secondary target only/)
    for(const t of [92,115]){
      until(t)
      s.battle.selected='P8'
      assert.equal(battleObjective(s),mission==='wolf'?'Order incomplete · Hold fire':'Kelda sunk · Hold fire')
      for(const read of [titlePreview,briefing]){
        const text=read(watchView(s))
        assert.equal(text,read(s))
        assert.equal(text.split('Confirmed sunk · 01:32').length,2)
        assert.match(text,/Sable · 8,400 t confirmed/)
        if(mission==='wolf')assert.match(text,/Secondary target only.*Hunt Petrel incomplete/s)
        else if(mission==='raider')assert.match(text,/Return to complete Intercept Kelda/)
        else assert.doesNotMatch(text,/incomplete|Return to complete|Secondary target only/)
      }
    }
  })
}

test('A damaged survivor earns no tonnage, even after its track expires',()=>{
  const s=savedBattle('watch-hunt/before')
  assert.ok(order(s,'breakOff'))
  while(s.time<220){step(s);respond(s)}
  for(const read of [titlePreview,briefing]){
    const text=read(watchView(s))
    assert.match(text,/Kelda · Damaged .*No tonnage for damage.*Intercept Kelda incomplete/s)
    assert.doesNotMatch(text,/Confirmed sunk|Return to complete/)
  }
})

test('Evade preserves Petrel confirmation while inspecting traffic',()=>{
  const s=savedBattle('incoming-watch/close'),b=s.battle
  assert.ok(order(s,'evade'))
  assert.doesNotMatch(briefing(s),/Confirm Petrel/)
  b.selected='P8'
  const stock=b.ammo
  for(let i=0;i<45;i++){
    assert.match(briefing(s),/Confirm Petrel in Contacts. Launch manually in Weapons when evasion ends/)
    // The filtered watch omits dated flight history. The live briefing
    // keeps the eight-second departure receipt alongside the weapon order.
    const projected=battleAdvice(watchView(s))
    const lines=[...projected.lines]
    if(s.time>=181&&s.time<189)lines.unshift('Helicopter departed · No change to orders.')
    assert.deepEqual(battleAdvice(s),{...projected,lines})
    assert.ok(!order(s,'fire'))
    step(s);respond(s)
  }
  assert.match(briefing(s),/Loaded · Reselect to launch/)
  assert.doesNotMatch(briefing(s),/when evasion ends/)
  assert.ok(!order(s,'fire'))
  b.selected='C04'
  assert.match(briefing(s),/Ready to launch/)
  assert.equal(b.ammo,stock)
  assert.ok(order(s,'fire'))
  assert.equal(b.ammo,stock-1)
})

test('Wolf · exhausted report desk leads to a public Petrel track without changing Sable’s orders',()=>{
  const raw=readFileSync(new URL('./docs/evidence/expired-sinking/wolf.json',import.meta.url),'utf8')
  const s=loadCaptain({getItem:()=>raw}).replay.state
  for(const until of [24,36,48]){
    assert.ok(order(s,'survey','Sonar'))
    while(s.time<until){step(s);respond(s)}
  }
  assert.equal(order(s,'survey','Sonar'),false)
  const before=structuredClone(s)
  const advice=battleAdvice(s).lines.join(' ')
  assert.match(advice,/Petrel · Track · 180 s left · Select Petrel in Contacts/)
  assert.doesNotMatch(advice,/Request a report/)
  assert.deepEqual(s,before)
  const b=s.battle
  b.selected='C06'
  assert.match(battleAdvice(s).lines.join(' '),/Select Petrel in Contacts/)
  const expiry=b.reportUntil.C04
  b.reportUntil.C04=s.time
  assert.doesNotMatch(battleAdvice(s).lines.join(' '),/Select Petrel in Contacts/)
  b.reportUntil.C04=expiry
  b.selected='C04'
  assert.match(battleAdvice(s).lines.join(' '),/Available now · Single/)
  assert.ok(order(s,'prepare','single'))
})

test('Break off previews only public damage to the assigned ship, independent of selection',()=>{
  const s=savedBattle('watch-hunt/before'),b=s.battle
  b.selected='C04'
  const preview=state=>briefingObjective(state,battleAdvice(state).alert?.action)
  for(const state of [s,watchView(s)]){
    assert.equal(preview(state),'Sink Kelda · Break off leaves order incomplete · No tonnage for damage')
    assert.equal(briefingObjective(state,'evade'),battleObjective(state))
  }
  for(const mission of ['wolf','sweep']){
    b.career.mission=mission
    assert.equal(preview(s),battleObjective(s))
  }
  b.career.mission='raider'
  s.log=[];s.logTimes=[];b.combatReports=[]
  assert.equal(preview(s),battleObjective(s))
})
