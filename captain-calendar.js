// Elapsed seconds from the second departure, 19 June 1984 at 06:00 UTC.
export const diversionAt=1800
export const reopenAt=2100
export const ceasefireAt=2700
export const accord='Both delegations ratified the Reykjavík accord.'

export function eastReserved(s){
  const c=s.battle?.career
  return !!c&&!c.ferry&&!c.legacy&&s.time>=diversionAt&&s.time<reopenAt
}
