// North Line is an abstract five-sector campaign. Everything needed to
// reproduce the announced push is in the saved front, seed and turn number.
export const sectors = ['Rime','Sula','Varg','Hest','Narvik']

function random(seed) {
  let x = seed | 0
  return () => {
    x = (x + 0x9e3779b9) | 0
    let z = Math.imul(x ^ (x >>> 16), 0x21f0aaad)
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97)
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296
  }
}

const stores = {hull:100, repairs:2, ammo:6}

export function newFront(seed=1987) {
  const roll = random(seed)
  const front = [-2,-1,0,0,1]
  for (let i=front.length-1;i>0;i--) {
    const j = Math.floor(roll()*(i+1))
    const temp = front[i]
    front[i] = front[j]
    front[j] = temp
  }
  return {seed, turn:1, front, ...stores, result:null, reason:'',
    report:'North Line opened. Secure three sectors before the opposition does.'}
}

export function threat(c) {
  // Contest adjacent sectors more often, particularly ones near a takeover.
  const weights = c.front.map((v,i) => {
    if (v === -2) return 0
    const border = c.front[i-1] < 0 || c.front[i+1] < 0
    return (v === -1 ? 4 : v === 2 ? 2 : 1) + (border ? 2 : 0)
  })
  const roll = random(c.seed ^ Math.imul(c.turn,0x85ebca6b))
  let ticket = roll()*weights.reduce((sum,n)=>sum+n,0)
  return weights.findIndex(weight => (ticket -= weight) < 0)
}

function finish(c,result,reason) {
  c.result = result
  c.reason = reason
  return c
}

export function advance(c,index,outcome,cover=false) {
  const next = {...c, front:c.front.slice()}
  if (c.result) return next
  const attack = threat(c)
  if(cover&&(c.reserveUsed||outcome!==null))throw new RangeError('Reserve unavailable')
  if(cover)next.reserveUsed=true
  const defended = cover || outcome?.win && index === attack
  if (outcome === null) {
    Object.assign(next, stores)
    delete next.systems
    next.report = cover?'Refit complete. Reserve deployed.':'Refit complete. Hull and stores restored.'
  } else {
    if (!Number.isInteger(index) || index<0 || index>=sectors.length)
      throw new RangeError('Unknown sector')
    const {win,hull,repairs,ammo} = outcome
    Object.assign(next,{hull,repairs,ammo})
    if(outcome.systems)next.systems={...outcome.systems,work:0}
    if (win) next.front[index] = Math.min(2, next.front[index]+2)
    const gain = next.front[index] - c.front[index]
    next.report = sectors[index] + (win ? (gain ? ' gained +'+gain+'.' : ' held.') : ' patrol failed.')
  }
  if (!defended) next.front[attack]--
  next.report += ' ' + sectors[attack] + (defended ? ' push blocked.' : ' lost one step.')

  if (next.hull <= 0) return finish(next,'loss','Sable was lost.')
  const {ours,theirs,balance}=standing(next)
  if (ours >= 3) return finish(next,'win','Three sectors secured.')
  if (theirs >= 3) return finish(next,'loss','Three sectors fell.')
  if (c.turn === 12) {
    return balance>0 ? finish(next,'win','The line held a lead at the ceasefire.')
      : finish(next,'loss','The line needed a positive balance at the ceasefire.')
  }
  next.turn++
  return next
}

export function standing(c){
  return {ours:c.front.filter(v=>v===2).length,theirs:c.front.filter(v=>v===-2).length,
    balance:c.front.reduce((sum,n)=>sum+n,0)}
}

// Use the actual turn resolver for all forecasts. The boat survives
// in both patrol branches. Crew losses and stores are unknown at this point.
export function outlook(c,choice){
  const refit=choice==='refit'||choice==='cover'
  function branch(win){
    const outcome=refit?null:{win,hull:c.hull,repairs:c.repairs,ammo:c.ammo}
    const after=advance(c,choice,outcome,choice==='cover')
    return {...standing(after),front:after.front,result:after.result}
  }
  return {success:branch(true),failure:refit?null:branch(false)}
}
