// A separate rehearsal clock. Only the rhythm is copied from a previous run.
export function newPractice(pattern){
  const {span,windows}=pattern??{span:6,windows:[1,2,3]}
  return {span,windows:windows.slice(),time:0,notes:[null,null,null],done:false}
}

export function freshPattern({span,windows}){
  // Pick from 1 through span-3, skipping the previous opening in each sweep.
  const next=windows.map(previous=>{
    const pick=1+Math.floor(Math.random()*(span-4))
    return pick<previous?pick:pick+1
  })
  return {span,windows:next}
}

const opening=(p,i)=>i*p.span+p.windows[i]

export function advancePractice(p,seconds){
  if(p.done||!Number.isFinite(seconds)||seconds<=0)return
  const end=3*p.span
  // Windows and sweeps begin at whole seconds. Remove frame-sum roundoff
  // at those boundaries without quantizing the rest of the cursor motion.
  const next=Math.min(end,p.time+seconds)
  const boundary=Math.round(next)
  p.time=Math.abs(next-boundary)<1e-12?boundary:next
  // A single long frame can cross several unplayed windows.
  for(let i=0;i<3;i++){
    if(p.notes[i]===null&&p.time>=opening(p,i)+2)p.notes[i]=false
  }
  p.done=p.time===end
}

export function tapPractice(p){
  if(p.done)return 'done'
  const i=Math.floor(p.time/p.span)
  if(p.notes[i]===true)return 'repeat'
  const start=opening(p,i)
  if(p.time<start)return 'early'
  if(p.time>=start+2)return 'late'
  p.notes[i]=true
  return 'hit'
}
