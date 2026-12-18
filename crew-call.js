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
  // A confirmed threat owns the controls through the pass. Keep the
  // published flight assessment visible without adding another decision.
  if(incoming&&flight&&!flight[2]&&call===incoming&&s.battle.incoming.phase==='confirmed')
    secondary=flight
  // After a miss, the launch hold can outlast the entire flight.
  // Keep both reports visible and give a live decision first place.
  if(incoming&&flight&&call===incoming&&s.battle.incoming.phase==='miss'){
    secondary=flight
    if(flight[2]){
      call=flight
      secondary=incoming
    }
  }
  return {call,secondary,flight,incoming,escort}
}
