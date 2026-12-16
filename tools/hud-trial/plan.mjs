// Participants see both layouts before any practice. Flip each factor on
// the second look. Repeat the first two rows with opposite layout orders for slots 9 and 10.
export function plan(slot){
  if(!Number.isInteger(slot)||slot<1||slot>10)throw RangeError('Use slots 1–10')
  const row=(slot-1)%8
  const pair=[row&1,1-(row&1)]
  const looks=pair.map((build,i)=>({build,task:'look',
    save:((row>>1)&1)===i?'report':'repair',running:(row>>2)===i}))
  const jobs=[['history','history'],['decline','report'],['speed','repair']]
  if(row&2)jobs.reverse()
  return [...looks,...jobs.flatMap(([task,save],i)=>
    pair.map((_,j)=>({task,save,build:pair[(i+j)%2],running:false})))]
}
