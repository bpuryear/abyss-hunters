import {clock} from './operations.js'
import {occupied} from './traffic.js'
import {supportState,workrooms} from './support.js'

function assignmentLabel(b){
  if(!b?.patrol204)return ''
  return b.expiredAt?'Assignment expired':b.secured?'Assignment complete':'Assignment due '+clock(b.assignmentDue)
}

// The input journal also contains rejected commands. Show standing orders
// from the reconstructed boat, never the last attempted button press.
export function resumeBrief(s,pauseKey='Space',compareWith=null){
  const b=s.battle
  if(!b?.survey164)return null
  const t=b.traffic
  const east=s.time<t.closes?'East closes in '+clock(t.closes-s.time):
    occupied(t,s.time)?'East reopens in '+clock(t.opens-s.time):'East open'
  const jobs=[]
  const add=(text,seconds=Infinity)=>jobs.push({text,seconds})
  if(s.repairing)add('Repair '+s.repairing+'s · '+(b.repairResume?'16 kn queued':'Stay stopped'),s.repairing)
  else if(b.patch?.remaining)add('Patch '+b.patch.remaining+'s',b.patch.remaining)
  else if(b.pumping)add('Pumps running')
  const i=b.support.active
  if(i>=0){
    const task=supportState(s,i)
    if(task.blocked)add(workrooms[i]+' blocked')
    else add(workrooms[i]+' '+task.remaining+'s',task.remaining)
  }
  if(b.observation){
    const left=b.observation.until-s.time
    add('Report in '+left+'s',left)
  }
  // Show the first due job first. Ongoing and blocked work has no due time.
  jobs.sort((a,b)=>a.seconds-b.seconds)
  const heading=String(Math.round(s.targetHeading)%360).padStart(3,'0')
  const selected=s.goal.name+' selected'
  // Only spoken save choices supply a peer. Keep shared outcomes behind
  // pending work, which may be the only difference between the checkpoints.
  const assignment=assignmentLabel(b),peer=assignmentLabel(compareWith?.battle)
  const lead=assignment&&peer&&assignment!==peer
  const activity=jobs.length?jobs.map(job=>job.text).join(' · '):lead?'':assignment||b.weather
  // The work line may already hold three jobs. Keep the local deadline
  // alongside traffic when work is pending, separate from patrol time left.
  const booking=b.exitBooking?t[b.exitBooking.lane].name+' booked':''
  const window=[booking,east,!booking&&'Chart paused',jobs.length>0&&!lead&&assignment,pauseKey+' to resume']
  return {
    orders:'Orders · '+heading+'° · Speed '+s.targetSpeed+' kn · Depth '+s.targetDepth+' m'+(b.wake?.run?' · Result pending':''),
    ...(lead&&{lead:assignment}),
    status:[selected,activity].filter(Boolean).join(' · '),
    booking,
    window:window.filter(Boolean).join(' · ')
  }
}

// Compare the two boats as they are now, even when both left by the same exit.
export function replacementBrief(s){
  const brief=resumeBrief(s)
  if(!brief)return null
  return {
    mode:s.battle.patrol204?'Long patrol':'Open ocean',
    status:[brief.status,brief.booking].filter(Boolean).join(' · '),
    orders:(s.battle.guided?'Auto helm':'Manual helm')+' · '+brief.orders
  }
}

// When clocks tie, put one distinguishing order directly on both buttons.
// Compare only fields already visible in the paused regional recap.
export function resumeLabels(slot,tab){
  const saved=slot.state
  let manual=saved?(slot.recovered?'Backup':'Manual save')+' · '+clock(saved.time):'Battle save unavailable'
  let interrupted=tab?'Resume tab · '+clock(tab.time):''
  if(saved?.battle?.survey164&&tab&&saved.time===tab.time){
    const fields=[
      s=>s.targetSpeed+' kn',
      s=>s.targetDepth+' m',
      s=>String(Math.round(s.targetHeading)%360).padStart(3,'0')+'°',
      s=>s.goal.name
    ]
    const difference=fields.find(value=>value(saved)!==value(tab))
    if(difference){
      manual+=' · '+difference(saved)
      interrupted+=' · '+difference(tab)
    }
  }
  return {manual,interrupted}
}
