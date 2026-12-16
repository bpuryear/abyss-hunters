import {later} from '../fleet-late.js'

// Key by the actual roster entry. Other periods reuse both the contact slots
// and some names. Optional transits have their own anchors and camera pins.
const [norway]=later
const sites=new Map([
  [norway[5],{lamp:[14.25,27.36,-23.5],mount:[12.5,27.36,-28],lightMesh:'box_lamp',coverMesh:'enamel',
    distance:10.2,yaw:-.3}],
  [norway[6],{lamp:[8.7,25.03,-30],mount:[8,25.03,-36],lightMesh:'hood_lamp',coverMesh:'canvas_pod',
    distance:11.6,yaw:-.3}],
  [norway[2],{lamp:[-3.8,14.54,-17],mount:[-3,14.54,-21.5],distance:9.5,yaw:.3}]
])
for(const site of sites.values()){
  site.weathered=true
  site.focus=site.lamp.map((v,i)=>(v+site.mount[i])/2)
  site.focus[1]+=1.1
}
export const scheduledSite=unit=>sites.get(unit)
