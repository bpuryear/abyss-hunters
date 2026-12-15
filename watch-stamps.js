// Only single battles retain report times. Their journals reconstruct
// both lists by replaying orders on the same whole-second clock.
export function addReport(s,message){
  if(s.single){
    // Projections can share the source arrays or supply an empty log.
    // Copy both on write, retaining repeated reports in insertion order.
    const keep=Math.min(31,s.log.length)
    s.logTimes=[s.time,...s.logTimes.slice(0,keep)]
    s.log=[message,...s.log.slice(0,keep)]
    return
  }
  s.log.unshift(message)
  s.log.length=Math.min(32,s.log.length)
}
