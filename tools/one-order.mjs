// #22 #38. Repeat the real input at its original position or focus.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'

export async function oneOrder(p,width,use,row,id,shot){
  const btn=p.locator('[data-act=prepareSingle]:visible')
  const bounds=await btn.boundingBox()
  const stock=()=>p.innerText('#tubeStatus')
  const before=await stock()
  const time=await p.innerText('#clock')
  const press=()=>p.mouse.click(bounds.x+bounds.width/2,bounds.y+bounds.height-6)
  if(width===1440)await press()
  else await use('[data-act=prepareSingle]')
  const cancel=await p.locator('[data-act=standDown]').boundingBox()
  row.buttons={prepare:bounds,cancel}
  if(width===1440)await press()
  else await p.keyboard.press('Enter')
  await p.clock.fastForward(5000)
  assert.equal(await p.innerText('#clock'),time)
  assert.equal(await stock(),before)
  assert.match(await p.innerText('#weaponDrawer'),/Preparing · 4 s/)
  assert.ok(cancel.y+cancel.height<=bounds.y||bounds.y+bounds.height<=cancel.y)
  await shot()
  if(!await p.isVisible('#unitList'))await use('#contactToggle')
  await use('[data-unit=P8]')
  async function save(stage){
    for(const q of ['#deskClose','#closeWeapons'])if(await p.isVisible(q))await use(q)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const raw=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    const {state:s,inputs}=loadCaptain({getItem:()=>raw}).replay
    const b=s.battle
    const orders=inputs.filter(([t,action])=>t===s.time&&action==='prepare').map(x=>x[2])
    row[stage]={time:s.time,orders,selected:b.selected,prepared:b.prepared,stock:before,hash:createHash('sha256').update(raw).digest('hex')}
    assert.equal(b.selected,'P8')
    assert.deepEqual(orders,stage==='held'?['single']:['single','cancel'])
    assert.deepEqual(b.prepared,stage==='held'?{id,kind:'single',readyAt:s.time+4}:undefined)
  }
  await save('held')
  await p.reload()
  await use('#continueCareer')
  await use('#ownWeapons')
  assert.equal(await stock(),before)
  assert.equal(await p.innerText('#clock'),time)
  await use('[data-act=standDown]')
  assert.equal(await stock(),before)
  assert.match(await p.innerText('#weaponDrawer'),/Round retained/)
  await save('released')
}
