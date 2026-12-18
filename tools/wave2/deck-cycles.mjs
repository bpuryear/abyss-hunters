// Save the previous animator as models/control.mjs. Compare equal sets of
// warm 12-second loops in Node or a browser bundle. No draws or uploads.
import {deckBatteries as control} from '../../models/control.mjs'
import {deckBatteries as current} from '../../models/deck-batteries.js'
import {navalModel} from '../../models/naval.js'
import fleet from '../../models/naval.json' with {type:'json'}

for(const model of ['kidd','kirov','essex','virginia','ticonderoga','forrestal']){
  const hull=fleet[model],geometry=navalModel({model}).children[0].geometry
  const hooks=[control,current].map(bind=>{
    const root={userData:{}}
    bind(root,geometry.clone(),hull.batteries??[],hull.scanners,hull.lift)
    return root.userData.animateDeck
  })
  const result=[[],[]]
  for(const index of [0,1,1,0,0,1,1,0,1,0,0,1]){
    const animate=hooks[index],start=performance.now()
    for(let i=1;i<=720;i++)animate(i/60,8,0,true,0)
    result[index].push(performance.now()-start)
  }
  // Drop the first two warm-up loops per animator.
  const ms=result.map(r=>r.slice(2).sort((a,b)=>a-b))
  console.log(JSON.stringify({model,ms,median:ms.map(r=>(r[1]+r[2])/2)},(_,v)=>typeof v==="number"?+v.toFixed(3):v))
}
