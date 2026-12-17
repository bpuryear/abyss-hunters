import anchors from './anchors.json' with {type:'json'}
import {later} from '../fleet-late.js'

// Key by the actual roster entry. Other periods reuse both the contact slots
// and some names. Optional transits have their own anchors and camera pins.
const [norway]=later
const sites=new Map([
  [norway[0],{focus:[0,9.9,-15.7],distance:16.5,yaw:.41}],
  [norway[9],{focus:[0,9.7,-7.5],distance:14.3,yaw:.35}],
  [norway[7],{lamp:[9.65,24.97,13.35],lightMesh:'box_lamp',distance:8.8,yaw:-.64,focus:[9.65,25.75,13.85]}],
  [norway[1],{lamp:[-8.3,18.12,38.15],lightMesh:'hood_lamp',distance:8.4,yaw:.56,focus:[-8.3,18.95,38.55]}],
  [norway[5],{lamp:[14.25,27.36,-23.5],mount:[12.5,27.36,-28],lightMesh:'box_lamp',figure:'merlin',baseMesh:'locker',beats:2,offset:2.55,
    distance:8.85,yaw:-.4}],
  [norway[6],{lamp:[8.7,25.03,-30],mount:[8,25.03,-36],lightMesh:'hood_lamp',figure:'merlin',baseMesh:'locker',beats:1,
    distance:10.05,yaw:-.59}],
  [norway[2],{lamp:[-3.55,8.08,29],mount:[0,8.08,32],mountYaw:Math.PI,mountScale:1.7,lightMesh:'box_lamp',baseMesh:'skirt',figure:'skua',beats:3,offset:2.04,focus:[-1.65,9.18,30.7],distance:12.2,yaw:-.25}]
])
for(const site of sites.values()){
  if(!site.lamp)continue
  site.weathered=true
  if(site.focus)continue
  site.focus=site.lamp.map((v,i)=>(v+site.mount[i])/2)
  site.focus[1]+=1.1
}
export const scheduledSite=unit=>sites.get(unit)

// A separate Photo preset preserves each ship's existing Deck detail view.
// Aim across the visible side of the pivot, clear of cranes, stays and lamps.
const angles={
  perry:2.71,spruance:-1.59,type42:-2.6,type22:0.86,udaloy:-0.51,
  sovremenny:-0.51,nimitz:1.59,forrestal:0.86,kittyhawk:1.25,kiev:0.86,
  kirov:2.6,kresta1:1.59,kresta2:1.59,kynda:-0.51,ticonderoga:-1.59,
  longbeach:0.51,belknap:-1.59,leahy:-2.6,virginia:-1.59,california:-0.86,
  leander:-0.86,type21:-1.25,bristol:2.6,kashin:-0.86,kidd:-1.59,
  knox:-2.6,garcia:-2.6,brooke:-0.51,adams:-1.25,tarawa:2.6,
  iwojima:1.59,narvik:-1.25,kortenaer:0.86,bremen:1.59,tromp:1.59,
  suffren:2.2,iroquois:0.86,annapolis:-0.51,stlaurent:-1.25,restigouche:-0.86,
  skram:0.51,juel:-1.25,wielingen:-1.25,hamburg:-2.6,
  jeanne:1.25,tourville:1.59,leygues:-1.25,hvid:-1.25,
  clemenceau:.86,slava:0,estienne:-.86,descubierta:-1.25,
  belo:-1.25,coutinho:-1.25,nanuchka:-1.25,koni:2.6,stockholm:-1.25,pohjanmaa:-.51,
}
const portraits=new Map()
function frame(site,yaw){
  const [x,y,z]=site.mount
  const size=site.mountScale??1
  const tall=['merlin','cormorant'].includes(site.figure)
  portraits.set(site,{focus:[x,y+(tall?1.48:1.04)*size,z],distance:(tall?7.7:6.65)*size,yaw})
}
// The anchor generator imports this module before new sites exist.
for(const [id,yaw] of Object.entries(angles)){
  if(anchors[id]?.mount)frame(anchors[id],yaw)
}
frame(sites.get(norway[5]),.86)
frame(sites.get(norway[6]),1.25)
frame(sites.get(norway[2]),-1.25)
export const mountView=unit=>portraits.get(anchors[unit?.model]??scheduledSite(unit))
