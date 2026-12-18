import assert from 'node:assert/strict'

// Wolf at 00:48, with both drawers open. Keep the loaded target separate
// from the inspected row and preserve native list scrolling.
export async function revealCheck({p,width,row,use,shot,act,saved,advance,store}){
  const candidate=process.argv.includes('--candidate')
  const journal=await saved()
  const expected=width===1440&&candidate?'Close · Reveal Petrel':'Close'
  async function inspect(stage,label){
    await p.clock.fastForward(100)
    const data=row[stage]=await p.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const rect=id=>{
        const {x,y,width,height}=el(id).getBoundingClientRect()
        return [x,y,width,height]
      }
      return {caption:el('deskClose').textContent,button:rect('deskClose'),desk:rect('patrolDesk'),
        target:el('weaponTarget').innerText,selection:el('unitList').querySelector('[aria-pressed=true]')?.dataset.unit,
        helm:['heading','speed','depth'].map(id=>el(id).value),time:el('clock').innerText,
        update:document.querySelector('[data-act=updateContact]').innerText}
    })
    console.log(stage,width,data)
    await shot(stage)
    assert.equal(data.caption,label)
    assert.deepEqual(data.helm,row.petrel.helm)
    assert.deepEqual(data.button,row.petrel.button)
    return data
  }
  const first=await inspect('petrel',expected)
  assert.equal(first.selection,'C04')
  assert.match(first.update,/Update Petrel once/)
  if(width===1920){
    const list=p.locator('#unitList')
    const edge=()=>list.evaluate(el=>el.querySelector('[data-unit=P8]').getBoundingClientRect().bottom-el.getBoundingClientRect().bottom)
    row.trafficBelow=await edge()
    await list.hover()
    await p.mouse.wheel(0,200)
    for(let i=0;i<12&&await edge()>0;i++)await p.clock.fastForward(100)
    row.afterWheel=await edge()
    assert.ok(row.afterWheel<=0)
    assert.equal(await p.getAttribute('[data-unit=C04]','aria-pressed'),'true')
    await list.evaluate(el=>el.scrollTop=0)
  }
  await act('prepareSingle')
  const order=await inspect('order',expected)
  assert.match(order.target,/Target · Petrel/)
  await use('#deskClose')
  await p.clock.fastForward(100)
  await shot('open-water')
  assert.ok(await p.isVisible('#weaponDrawer'))
  assert.equal(await p.evaluate(()=>document.activeElement.id),'contactToggle')
  assert.equal(await saved(),journal)
  await use('#contactToggle')
  const reopened=await inspect('reopened',expected)
  assert.deepEqual(reopened,order)
  const traffic=p.locator('#unitList [data-unit=P8]')
  for(let i=0;i<20&&!await traffic.evaluate(el=>el===document.activeElement);i++)await p.keyboard.press('Tab')
  assert.ok(await traffic.evaluate(el=>el===document.activeElement))
  assert.equal(await p.getAttribute('[data-unit=C04]','aria-pressed'),'true')
  await p.clock.fastForward(100)
  const point=await traffic.evaluate(el=>{
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.bottom-3
    return el.contains(document.elementFromPoint(x,y))?[x,y]:null
  })
  assert.ok(point)
  if(width===1440)await p.mouse.click(...point)
  else await p.keyboard.press('Enter')
  const inspected=await inspect('traffic','Close')
  assert.equal(inspected.selection,'P8')
  assert.equal(inspected.target,order.target)
  assert.equal(inspected.time,first.time)
  assert.equal(await saved(),journal)
  await use('[data-act=preparedContact]')
  await inspect('confirmed',expected)
  const replay=await store('saved')
  assert.equal(replay.state.time,48)
  assert.equal(replay.state.battle.prepared.id,'C04')
  await use('#contactToggle')
  await advance(228,32)
  if(!await p.isVisible('#unitList'))await use('#contactToggle')
  const expired=await inspect('expired','Close')
  assert.equal(expired.selection,undefined)
}
