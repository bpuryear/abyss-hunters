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
  let secondary
  // Fleet reports remain public while Sonar is uncertain and after it clears.
  // Evade owns the controls through the pass. A hunt can take priority afterwards.
  if(incoming&&flight&&call===incoming){
    if(!flight[2])secondary=flight
    else if(s.battle.incoming.phase==='miss'){
      call=flight
      secondary=incoming
    }
  }
  return {call,secondary,flight,incoming,escort}
}
