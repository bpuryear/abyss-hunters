// Camera framing may change. Orders stay on the same boat and same controls.
import assert from 'node:assert/strict'

export async function anchors(page,legacy=false){
  return page.evaluate(legacy=>{
    const selectors=['#helm','#headingEdit','#speedEdit','#depthEdit',
      ...(legacy?['#boatBar','#centerSable']:['#helm .helmIdentity']),
      '#ownWeapons','#ownSystems','#patrolTaskNow','#clock','[data-act=pause]','[data-act=rate]',
      '#contactToggle','[data-act=chart]','[data-act=watchHistory]','[data-act=menu]']
    const nodes=selectors.map(s=>document.querySelector(s))
    window.originalControls??=nodes
    const boxes={},blocked=[]
    nodes.forEach((node,i)=>{
      const {x,y,width,height}=node.getBoundingClientRect()
      boxes[selectors[i]]=width&&height?[x,y,width,height]:null
      if(node.matches('button')&&!node.contains(document.elementFromPoint(x+width/2,y+height/2)))blocked.push(selectors[i])
    })
    const focus=document.activeElement
    const owner=document.querySelector('#helm .helmIdentity')
    const home=[...document.querySelectorAll('#centerSable,[data-act=returnSable],[data-act=trackWeapon]')]
      .filter(button=>button.getClientRects().length&&(button.dataset.act!=='trackWeapon'||button.innerText.includes('Home')))
      .map(button=>{
        const {x,y,width,height}=button.getBoundingClientRect()
        if(!button.contains(document.elementFromPoint(x+width/2,y+height/2)))blocked.push(button.dataset.act||button.id)
        return button.id||button.dataset.act
      })
    return {boxes,blocked,owner:owner?.innerText,home,same:nodes.every((n,i)=>window.originalControls[i]===n),
      focus:focus.id||focus.dataset.act||focus.tagName,visible:!!focus.getClientRects().length,
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
      task:document.querySelector('#patrolTaskNow').innerText}
  },legacy)
}

export function checkAnchors(before,after,name){
  assert.ok(after.same&&after.visible,name+' controls replaced or focus hidden')
  assert.deepEqual(after.blocked,[],name+' controls covered')
  assert.deepEqual(after.orders,before.orders,name+' orders changed')
  for(const [sel,box] of Object.entries(before.boxes)){
    const next=after.boxes[sel]
    assert.ok(box&&next,name+' '+sel+' hidden')
    assert.ok(box.every((v,i)=>Math.abs(v-next[i])<=1),name+' '+sel+' moved')
  }
}
