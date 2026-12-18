// #397 #37 #389 #6. Continue after the first hit and let the incoming
// torpedo reach Sable. Only the decision at the breach differs.
import assert from 'node:assert/strict'
import {loadCaptain} from '../captain-save.js'

export async function secondBreach({p,delay:patch,row,advance,use,act,capture,store,close,shot,text,saved,hash}){
  row.patch=!!patch
  await advance(92)
  await use('#ownWeapons')
  await act('prepareSingle')
  await advance(96)
  await act('fire')
  await close()
  await advance(132)
  assert.match(await text('#wakeRun'),/Petrel.*Confirmed sunk/s)
  await use('#headingEdit')
  for(let i=0;i<16;i++)await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('Enter')
  await advance(154)
  const hit=await capture('hit',154)
  const {state:s}=await store('breach')
  assert.equal(s.battle.incoming.damageId,'damage-154')
  assert.equal(s.battle.own.drive,1)
  assert.equal(s.battle.ammo,3)
  assert.deepEqual(await capture('resumed',154),hit)
  if(patch){
    await use('#crewCall [data-act=patch]')
    await advance(169)
    const {state:r}=await store('repair')
    assert.equal(r.battle.patch.remaining,15)
    assert.equal(r.repairs,1)
    await advance(184)
    await capture('sealed',184)
  }
  const end=patch?1287:754
  await advance(end,32)
  await p.waitForSelector('#newCampaignWar:visible',{timeout:8000})
  row.end=await text('#panel')
  assert.equal(await p.isVisible('#nextWar'),false)
  await shot('end')
  const packet=await saved()
  row.final=hash(packet)
  const slot=loadCaptain({getItem:()=>packet})
  assert.deepEqual(slot.reports.map(r=>r.sunk),[['C05'],['C04']])
  const last=slot.reports[1]
  assert.equal(last.time,end)
  assert.equal(last.hull,patch?100:0)
  assert.equal(last.exit,patch?'East exit':null)
  assert.match(row.end,/11,600 t confirmed/)
  await p.reload()
  await p.focus('#continueCareer')
  row.hint=await text('#menuHint')
  const control=process.argv.includes('--control')
  assert.equal(row.end.includes('Elapsed 02:34 Torpedo hit Sable'),!control)
  assert.equal(row.end.includes('03:04 Breach sealed in Drive'),!control&&!!patch)
  for(const line of [row.hint,row.end])assert.equal(line.includes('Flooding overwhelmed the crew.'),!control&&!patch)
  await use('#continueCareer')
  assert.equal(await text('#panel'),row.end)
}
