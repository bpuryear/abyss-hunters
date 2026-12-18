// Labels follow Blender export order, including centerline mounts interleaved
// with the outboard groups. The catalogue describes the art, not ammunition.
const repeat=(n,name)=>Array(n).fill(name)
const pair=name=>repeat(2,name)
const phalanx='Phalanx',sparrow='Mk 29',ak='AK-630',twin='AK-725'
const bofors='40 mm Bofors',light='20 mm Oerlikon',lamp='Projector'
const single='Single 5″/38',dual='Twin 5″/38'
const flank=['3″/50','3″/50',bofors,bofors,'Twin 20 mm','Twin 20 mm']
const carrier=[...repeat(3,sparrow),...repeat(3,phalanx)]
const aegis=['Mk 45','Mk 26','Mk 26','Mk 45']
const close=pair(phalanx)
// Extra rigs in Build's combined #215 fleet. The art-only register
// has the same ships without these animated groups.
const escorts={
  perry:['Mk 75',phalanx],spruance:['Mk 45','Mk 45',...close],
  type42:['Mk 8','Sea Dart','Twin 30 mm','Twin 30 mm'],
  type22:['Sea Wolf','Sea Wolf','Twin 30 mm','Twin 30 mm'],
  udaloy:[...pair('AK-100'),...repeat(4,ak)],
  sovremenny:[...pair('AK-130'),...repeat(4,ak)],
  ugra:repeat(4,twin)
}
const names={
  ...escorts,
  nimitz:[phalanx,sparrow,phalanx,sparrow,phalanx],
  forrestal:carrier,kittyhawk:carrier,
  ticonderoga:aegis,kidd:[...aegis,...close],
  belknap:['Mk 10','Mk 42',...close],
  longbeach:['Mk 10','Mk 10','Mk 30','Mk 30',...close],
  leahy:['Mk 10','Mk 10',...close],
  virginia:['Mk 26','Mk 26','Mk 45','Mk 45',...close],
  california:['Mk 13','Mk 13','Mk 45','Mk 45',...close],
  rommel:['Mk 42','Mk 42','Mk 13'],
  knox:['Mk 42','Mk 25 Sea Sparrow'],
  garcia:['Mk 30','Mk 30'],brooke:['Mk 30','Mk 22'],adams:['Mk 42','Mk 42','Mk 11'],
  bristol:['Mk 8','Sea Dart','Twin 30 mm','Twin 30 mm',light,light],
  leander:['Twin Mk 6','Sea Cat',light,light],type21:['Mk 8','Sea Cat',light,light],

  kiev:['AK-726','M-11 Shtorm','M-11 Shtorm','AK-726',...repeat(8,ak)],
  kirov:['AK-100','AK-100',...repeat(8,ak)],
  kresta1:['M-1 Volna','M-1 Volna',twin,twin,ak,ak,ak,ak],
  kresta2:['M-11 Shtorm','M-11 Shtorm',twin,twin,...repeat(4,ak)],
  kynda:['SM-70','SM-70','M-1 Volna','AK-726','AK-726',...repeat(4,ak)],
  kashin:['AK-726','M-1 Volna','M-1 Volna','AK-726'],
  grisha:['Osa-M',twin,ak],petya:['AK-726','AK-726'],

  viic:['8.8 cm','20 mm C/38','20 mm C/38'],tclass:['4″'],
  flower:['4″',light,light,'2-pounder',lamp,lamp],
  river:['4″','4″',light,light,lamp],
  tribal:['Twin 4.7″','Twin 4.7″','Twin 4″','Twin 4.7″',light,light,lamp],
  z36:['Twin 15 cm','15 cm','15 cm','15 cm','Twin 37 mm','Twin 37 mm',lamp],
  gato:['4″/50','Single 20 mm','Single 20 mm'],b1:['14 cm','Twin 25 mm'],
  casablanca:[single,...repeat(4,bofors)],
  essex:[...repeat(4,dual),...repeat(4,single),...repeat(8,bofors)],
  cimarron:[single,...flank,...flank],
  lst:[bofors,bofors,...repeat(8,'Single 20 mm')]
}

// If a future model changes the number of groups, retain inspection without
// applying stale labels. Tests also check ordered anchors for swapped groups.
export function stationList(id,data){
  const fit=names[id]
  const items=(data.batteries??[]).map((part,i,batteries)=>{
    const name=fit?.length===batteries.length?fit[i]:'Station'
    const [x,,z]=part.base
    const location=x>1?'starboard':x<-1?'port':z<0?'forward':'aft'
    return {name,part,label:(i+1)+' · '+name+' · '+location}
  })
  data.scanners?.forEach((part,i)=>items.push({name:'Scanner',part,label:'Scanner '+(i+1)}))
  if(data.lift)items.push({name:'Aircraft lift',part:data.lift,label:'Aircraft lift'})
  return items
}

// Camera choices from the 320 × 205 review. Open the gap between the two
// Mk 26 rails and clear the pole on Amazon, ladder on Tribal and aft house
// on Z25. These are viewing directions, independent of the animation keys.
export function stationEye(id,index,name,center){
  if(name==='Mk 26')return [1,1.05,center.z<0 ? .42 : -.46]
  if(id==='type21'&&index===1)return [1,1.2,.43]
  if(id==='grisha'&&index===1)return [1,1.15,.52]
  if(id==='z36'&&index===1)return [1,.4,-.8]
  if(id==='tribal'&&index===2)return [-.58,1.18,1]
  if(id==='tribal'&&index===4)return [-.39,.25,-1]
  if(id==='lst'&&index>=2)return [Math.sign(center.x)*.64,.58,center.z>0?1:-1]
  return [Math.sign(center.x)||1,.67,center.z>0 ? .8 : -.8]
}
