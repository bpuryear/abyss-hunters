import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mountRibbon} from './view-ribbon.js'

function instrument(){
  const labels=Array.from({length:7},()=>({}))
  const rail={style:{},querySelectorAll:()=>labels}
  const value={},scale={hidden:true,querySelector:()=>value}
  const host={querySelector:selector=>selector==='.scale'?scale:rail}
  const update=mountRibbon(host)
  assert.equal(host.innerHTML.match(/<i style=/g).length,37)
  assert.equal(host.innerHTML.match(/<span>/g).length,7)
  return {scale,rail,labels,value,update}
}

test('compass follows the entire camera circle with exact 30° labels',()=>{
  const {labels,value,update,rail}=instrument()
  for(let degrees=0;degrees<360;degrees++){
    update(degrees)
    assert.equal(value.textContent,String(degrees).padStart(3,'0')+'°')
    const shift=Number(rail.style.transform.match(/translateX\((-?\d+)px\)/)[1])
    assert.ok(Math.abs(shift)<=45)
    labels.forEach((label,i)=>{
      const tick=(degrees+(i-3)*30+shift/3+360)%360
      assert.equal(tick%30,0)
      assert.equal(label.textContent,String(tick).padStart(3,'0'))
    })
  }
})

test('north crosses the marker smoothly and missing camera angles hide the scale',()=>{
  const {labels,rail,value,scale,update}=instrument()
  for(const degrees of [359,360,361]){
    update(degrees)
    assert.equal(labels[3].textContent,'000')
    assert.equal(rail.style.transform,'translateX('+((360-degrees)*3)+'px)')
  }
  for(const degrees of [null,undefined,NaN,Infinity]){
    update(degrees)
    assert.equal(scale.hidden,true)
    update(-1)
    assert.equal(value.textContent,'359°')
    assert.equal(scale.hidden,false)
  }
})
