import {crossingHull} from './naval-register.js'
import {wwii} from './fleet.js'
import {later} from './fleet-late.js'

export const regions=[
 {year:1943,name:'North Atlantic',coast:'Reykjanes · Iceland',lat:63.65,lon:-23,weather:.56},
 {year:1944,name:'Western Pacific',coast:'Mindanao · Philippines',lat:6,lon:125,weather:.15},
 {year:1987,name:'Norwegian Sea',coast:'Vesterålen · Norway',lat:69,lon:16,weather:.41},
 {year:1917,name:'Mediterranean',coast:'Eastern Sicily · Italy',lat:37,lon:15,weather:.24}
]
// A custom crossing travels with its period cast. Standard departures keep Norway.
export function transitRegion(mode){
  const unit=crossingHull(mode)
  return unit?regions.findIndex(r=>r.year===unit.year):2
}
export const fleets=[...wwii,...later]
const slots={P5:5,P6:6,P7:7,P8:8,P9:9,C04:0,C05:1,C06:2,C07:4,Sable:3}
export function vesselFor(c,id){
  const slot=slots[id]
  if(slot>=5&&c?.transit){
    const unit=crossingHull(c.transit)
    if(unit&&unit.year===regions[c.region]?.year)return unit
  }
  return fleets[c?.region]?.[slot]
}
export const periodOrder=c=>c?.region===undefined||c.region===2?'Cruise strike':'Port blackout'
