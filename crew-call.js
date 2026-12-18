import {incomingCall} from './incoming-watch.js'
import {flightCall} from './flight-watch.js'
import {escortCall} from './escort-response.js'

// Chart and Battle orders must lead with the same published crew decision.
// Keep the source references so the UI never has to parse a translated label.
export function crewCalls(s){
  const flight=flightCall(s)
  const incoming=incomingCall(s)
  const escort=escortCall(s)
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
