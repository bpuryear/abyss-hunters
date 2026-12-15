// Keep the expected-slot check, backup rotation and primary write together.
// Never queue a stale confirmation behind another tab's save.
export async function guardedSave(write,locks){
  try{
    if(locks===undefined)locks=globalThis.navigator?.locks
    if(locks==null)return !!(await write())
    return !!(await locks.request('abyss.single.1',{ifAvailable:true},lock=>!!lock&&write()))
  }catch{
    return false
  }
}
