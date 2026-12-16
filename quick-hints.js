// Guidance belongs to this browser, never to a simulation or replay journal.
const steps=['pause','chart','orders']
export function quickHints(saved,write){
  let done=new Set(steps.filter(step=>saved?.[step]===true))
  function persist(){
    return write(Object.fromEntries(steps.map(step=>[step,done.has(step)])))
  }
  return {
    complete(step){
      if(!steps.includes(step)||done.has(step))return
      done.add(step)
      persist()
    },
    dismiss(){done=new Set(steps);return persist()},
    replay(){done.clear();return persist()},
    prompt({paused,external,task},keys){
      if(!done.has('pause')&&!paused)return keys.pause+' to pause'
      if(!done.has('chart')&&external)return keys.view+' to open Chart'
      if(!done.has('orders'))return 'Select '+(task||'the task')+' for Orders'
      return ''
    }
  }
}
