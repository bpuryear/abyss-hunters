import {incomingCall} from './incoming-watch.js'
import {flightCall} from './flight-watch.js'
import {escortCall} from './escort-response.js'

// Chart and Battle orders must lead with the same published crew decision.
// Keep the source references so the UI never has to parse a translated label.
export function crewCalls(s){
  const incoming=incomingCall(s)
  const escort=escortCall(s)
  // Report Fleet’s assessment while Sonar owns the controls. Continue also
  // reads this call, so it must not offer Break off ahead of the chart.
  const flight=flightCall(s,!!incoming&&s.battle.incoming.phase!=='miss')
  let call=incoming?.[2]?incoming:escort??incoming??flight
  // A passive flight report accompanies whichever threat owns the controls.
  // A hunt can take priority once the torpedo passes.
  let secondary=flight&&flight!==call&&!flight[2]?flight:undefined
  if(flight&&s.battle.flight.phase==='hunt'&&incoming&&call===incoming&&s.battle.incoming.phase==='miss'){
    call=flight
    secondary=incoming
  }
  return {call,secondary,flight,incoming,escort}
}
