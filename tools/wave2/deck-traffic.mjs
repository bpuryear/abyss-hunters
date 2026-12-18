// Supply the previous deck-batteries.js as a separate module. Both animators
// see the current packed ships. This measures CPU-side ranges, not GPU time.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import hulls from '../../models/naval.json' with {type:'json'}
import {navalModel} from '../../models/naval.js'

assert.ok(process.argv[2],'usage: node tools/wave2/deck-traffic.mjs control.mjs')
const {deckBatteries}=await import(pathToFileURL(process.argv[2]))
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const frames=720
const rows=[]
for(const [model,hull] of Object.entries(hulls)){
  if(!hull.batteries&&!hull.scanners)continue
  const root=navalModel({model}),geometry=root.children[0].geometry
  const old=geometry.clone(),control={userData:{}}
  deckBatteries(control,old,hull.batteries??[],hull.scanners,hull.lift)
  const attrs=['position','normal'].map(name=>{
    const a=geometry.attributes[name],b=old.attributes[name]
    return {a,b,va:a.version,vb:b.version,mirror:Buffer.from(bytes(a.array))}
  })
  const stats={model,before:0,after:0,oldCalls:0,newCalls:0}
  function sample(time,draw,near=true,loss=0){
    control.userData.animateDeck(time,8,0,near,loss)
    root.userData.animateDeck(time,8,0,near,loss)
    for(const pair of attrs){
      const {a,b,mirror}=pair
      assert.ok(bytes(a.array).equals(bytes(b.array)),model+' pose at '+time)
      if(!draw)continue
      if(b.version!==pair.vb){
        pair.vb=b.version
        for(const r of b.updateRanges){
          stats.before+=r.count*b.array.BYTES_PER_ELEMENT
          stats.oldCalls++
        }
        b.clearUpdateRanges()
      }
      if(a.version!==pair.va){
        pair.va=a.version
        assert.equal(a.updateRanges.length,1)
        const {start,count}=a.updateRanges[0],size=a.array.BYTES_PER_ELEMENT
        assert.ok(count>0&&start>=0&&start+count<=a.array.length)
        mirror.set(bytes(a.array.subarray(start,start+count)),start*size)
        stats.after+=count*size
        stats.newCalls++
        a.clearUpdateRanges()
      }
      assert.ok(mirror.equals(bytes(b.array)),model+' upload at '+time)
    }
  }
  for(let i=1;i<=frames;i++)sample(i/60,true)
  assert.ok(stats.after<=stats.before&&stats.newCalls<=stats.oldCalls,model)
  rows.push({...stats})
  // Separate seek and cull stress, outside the 12 second totals.
  for(let i=0;i<83;i++)sample((17*i%121)/10,i%7===5,i%11!==2,Number(i%19===1))
  sample(0,true)
}
console.log(JSON.stringify({frames,rows},null,2))
