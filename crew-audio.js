// A dry relay and a brief intercom tone. Use the existing master bus so
// orders remain audible while paused and follow the user's volume setting.
export function crewCue(name, master, note, burst) {
  switch (name) {
    case 'crewAck':
      burst(master, 1420, .12, .063)
      note(master, 555, .065, .021, .17, 576, .007)
      note(master, 1114, .015, .021, .08, 1146, .004)
      break
    case 'crewCancel':
      burst(master, 830, .16, .079)
      note(master, 490, .059, .012, .10, 441, .005)
      note(master, 330, .072, .078, .19, 295, .008)
      break
    case 'crewStart':
      // A low double knock and rising answer distinguish work from receipt.
      note(master, 204, .082, 0, .091, 133, .003)
      note(master, 222, .064, .055, .09, 146, .003)
      note(master, 554, .061, .078, .13, 554, .006)
      note(master, 740, .064, .15, .21, 740, .007)
      break
    default:
      return false
  }
  return true
}

// Only the tick that published the event may call it out. A tube becoming
// ready can replace battle.cue in the same tick as an incoming warning.
export function threatCue({time,battle:b}){
  if(!b?.career?.war)return
  const {incoming, response}=b
  if(incoming?.at===time&&incoming.phase==='hit')return ['torpedoHit','Torpedo hit Sable']
  if(response?.at===time&&response.outcome==='hit')return ['breach','Depth charges hit Sable']
  if(incoming?.confirmed===time)return ['incoming','Incoming torpedo confirmed']
  if(incoming?.at===time&&incoming.phase==='miss')return ['torpedoPass','Torpedo passed Sable']
  if(response?.at===time&&response.outcome==='miss')return ['chargeMiss','Depth charges missed Sable']
  if(response?.splash?.time===time)return ['chargeSplash','Depth charges splashing']
  // Keep the tentative watch below confirmed threats. A simultaneous
  // outgoing impact still owns battle.cue and its own report.
  if(incoming?.phase==='possible'&&incoming.warning===time)return ['sonarPossible','Possible incoming torpedo']
  if(incoming?.phase==='ended'&&incoming.at===time)return ['sonarEnded','Incoming warning ended']
}

// A torpedo impact contains the shared hull breach. A simultaneous
// unrelated cue (for example a ready tube) must still play.
export function playBattleCues(s,sound){
  const primary=s.battle?.cue
  const [threat,label]=threatCue(s)??[]
  if(primary&&primary!==threat&&!(primary==='breach'&&threat==='torpedoHit'))sound.cue(primary)
  if(threat)sound.cue(threat)
  return label
}
