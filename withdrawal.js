// A withdrawal releases the passage hold without granting assignment credit.
// Second zero is a valid order time.
export const unlocked=b=>!!b?.career||!!b?.secured||b?.withdrawnAt!=null||b?.expiredAt!=null
export const canWithdraw=s=>!!(s?.single&&s.battle?.kelda145&&!s.result&&!unlocked(s.battle))
