// #22 #38 #395. A second press at the same point must leave the order intact.
import assert from 'node:assert/strict'
import {captainKey,loadCaptain} from '../captain-save.js'
import {createHash} from 'node:crypto'

export async function exteriorRepeat(p,use,run,prefix,baseline){
  const button=a=>'[data-act='+a+']'
  const shot=name=>p.screenshot({path:prefix+name+'.jpg',quality:88})
  const box=a=>p.locator(button(a)+':visible').boundingBox()
  await use('#closeWeapons')
  if(await p.isVisible('#deskClose'))await use('#deskClose')
  await p.keyboard.press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  await use('#ownWeapons')
  await p.clock.fastForward(100)
  const stock=await p.innerText('#tubeStatus')
  const center=process.argv.includes('--center')
  const orders=[]
  await shot('before')
  for(const kind of ['Single','Heavy','Vls']){
    const action='prepare'+kind,prepare=await box(action)
    const repeat=()=>p.mouse.click(prepare.x+prepare.width/2,prepare.y+(center?prepare.height/2:kind==='Vls'?6:prepare.height-6))
    await repeat()
    const cancel=await box('standDown')
    const overlap=Math.max(0,Math.min(prepare.y+prepare.height,cancel.y+cancel.height)-Math.max(prepare.y,cancel.y))
    const trial=run[kind]={prepare,cancel,overlap}
    await shot(kind)
    await repeat()
    trial.kept=await p.isVisible(button('standDown'))
    trial.note=await p.innerText('#tubeNote')
    if(baseline)assert.equal(trial.kept,center)
    else{
      assert.equal(overlap,0)
      assert.ok(trial.kept)
    }
    orders.push(kind.toLowerCase(),'cancel')
    if(trial.kept){
      if(!await p.isVisible('#unitList'))await use('#contactToggle')
      await use('[data-unit=P8]')
      const back=await box('preparedContact')
      await use(button('preparedContact'))
      const restored=await box('standDown')
      trial.confirm={back,restored}
      if(!baseline)assert.ok(restored.y+restored.height<=back.y||back.y+back.height<=restored.y)
      await use(button('standDown'))
    }
    assert.equal(await p.innerText('#tubeStatus'),stock)
    assert.equal(await p.getAttribute('#watch','data-mode'),'own')
    assert.equal(await p.innerText('#clock'),'00:12')
  }
  for(const q of ['#deskClose','#closeWeapons'])if(await p.isVisible(q))await use(q)
  await p.keyboard.press('Escape')
  await use(button('leaveCareer'))
  await use(button('saveCaptainExit'))
  await p.waitForSelector('#continueCareer:visible')
  const raw=await p.evaluate(k=>localStorage.getItem(k),captainKey)
  const {state:s,inputs}=loadCaptain({getItem:()=>raw}).replay
  assert.equal(s.battle.ammo,6)
  assert.ok(!s.battle.vlsSpent&&!s.battle.career.heavySpent&&!s.battle.prepared)
  assert.equal(s.battle.selected,'C05')
  run.orders=inputs.filter(x=>x[1]==='prepare').map(x=>x[2])
  assert.deepEqual(run.orders,orders)
  run.hash=createHash('sha256').update(raw).digest('hex')
  return baseline?null:run.hash
}
