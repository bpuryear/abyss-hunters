import {later} from '../fleet-late.js'

// Key by the actual roster entry. Other periods reuse both the contact slots
// and some names. Optional transits have their own anchors and camera pins.
const [norway]=later
const sites=new Map([
  [norway[0],{focus:[0,9.9,-15.7],distance:16.5,yaw:.41}],
  [norway[9],{focus:[0,9.7,-7.5],distance:14.3,yaw:.35}],
  [norway[7],{lamp:[9.65,24.97,13.35],lightMesh:'box_lamp',distance:8.8,yaw:-.64,focus:[9.65,25.75,13.85]}],
  [norway[1],{lamp:[-8.3,18.12,38.15],lightMesh:'hood_lamp',distance:8.4,yaw:.56,focus:[-8.3,18.95,38.55]}],
  [norway[5],{lamp:[14.25,27.36,-23.5],mount:[12.5,27.36,-28],lightMesh:'box_lamp',figure:'puffin',beats:2,offset:2.55,
    distance:8.85,yaw:-.4}],
  [norway[6],{lamp:[8.7,25.03,-30],mount:[8,25.03,-36],lightMesh:'hood_lamp',figure:'bison',beats:1,
    distance:10.05,yaw:-.59}],
  [norway[2],{lamp:[-3.8,14.54,-17],mount:[-3,14.54,-21.5],figure:'petrel',beats:3,offset:2.04,distance:8.48,yaw:.14}]
])
for(const site of sites.values()){
  if(!site.lamp)continue
  site.weathered=true
  if(site.focus)continue
  site.focus=site.lamp.map((v,i)=>(v+site.mount[i])/2)
  site.focus[1]+=1.1
}
export const scheduledSite=unit=>sites.get(unit)
