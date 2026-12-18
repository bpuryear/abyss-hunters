// node tools/wave2/frigate-inspect.mjs brooke.glb garcia.glb Inspect.html
// node tools/wave2/frigate-inspect.mjs kiev.glb kiev.glb Inspect.html kiev
// node tools/wave2/frigate-inspect.mjs kirov.glb kirov.glb Inspect.html kirov
// node tools/wave2/frigate-inspect.mjs kirov.glb prior.glb Compare.html orlan
// node tools/wave2/frigate-inspect.mjs kirov.glb prior.glb Compare.html orlan-aft
// node tools/wave2/frigate-inspect.mjs kirov.glb prior.glb Compare.html orlan-hull
// node tools/wave2/frigate-inspect.mjs kresta1.glb prior.glb Compare.html drozd
// node tools/wave2/frigate-inspect.mjs kynda.glb prior.glb Compare.html grozny
// node tools/wave2/frigate-inspect.mjs kynda.glb kynda.glb Inspect.html kynda
// node tools/wave2/frigate-inspect.mjs california.glb prior.glb Compare.html california
// node tools/wave2/frigate-inspect.mjs longbeach.glb prior.glb Compare.html longbeach
// node tools/wave2/frigate-inspect.mjs virginia.glb prior.glb Compare.html virginia
// node tools/wave2/frigate-inspect.mjs --cgn longbeach.glb california.glb virginia.glb Inspect.html
// Original GLBs and all viewer code travel together for file:// review.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

// Append auxiliaries for cimarron.glb and lst.glb, in that order.
// Append jets for forrestal.glb and kittyhawk.glb, in that order.
// Append flattops for essex.glb and casablanca.glb, in that order.
// Append boats for viic.glb and tclass.glb, in that order.
// Append pacific for gato.glb and b1.glb, in that order.
// Append convoy for flower.glb and z36.glb, in that order.
// Append wartime for tribal.glb and river.glb, in that order.
// Append tender for Emory S. Land and Yellowstone, in that order.
// Append gallery for two Kiev clips in refit, prior order.
// Append yumashev for two 688 clips in refit, prior order at the same orbit.
// Append kresta for Vice-Admiral Drozd and Admiral Yumashev, in that order.
// Append guided for belknap.glb and leahy.glb.
// Append rommel for rommel.glb and adams.glb at a shared orbit and clip phase.
// Append steam for adams.glb and knox.glb, or royal for type21.glb and bristol.glb.
const args=process.argv.slice(2)
const trio=args[0]==='--cgn'
if(trio&&args.length!==5)throw Error('Expected --cgn longbeach.glb california.glb virginia.glb Inspect.html')
const [first,second,output,group]=trio?[args[1],args[2],args[4]]:args
const longbeach=group==='longbeach',virginia=group==='virginia',cgnPair=longbeach||virginia||group==='california',cgn=trio||cgnPair
const rommel=group==='rommel'
const steam=rommel||group==='steam',royal=group==='royal',coastal=group==='coastal',sonar=group==='sonar'
const drozd=group==='drozd'
const comparison=drozd||group==='yumashev',gallery=group==='gallery'
const guided=group==='guided',kresta=group==='kresta'||comparison
const grozny=group==='grozny'
const orlanHull=group==='orlan-hull',orlanAft=orlanHull||group==='orlan-aft'
const orlan=orlanAft||group==='orlan'
const kirov=group==='kirov'||orlan,kynda=group==='kynda'||grozny,cruiser=cgn||guided||kresta||kirov||kynda
const tender=group==='tender',wartime=group==='wartime'
const pacific=group==='pacific',flattops=group==='flattops'
const jets=group==='jets',auxiliaries=group==='auxiliaries'
const kiev=group==='kiev'||gallery,jetCarriers=jets||kiev
const largeShips=flattops||auxiliaries||jetCarriers||kirov
const convoy=group==='convoy',boats=group==='boats'||pacific
const [left,right,leftId,rightId]=longbeach?
  ['USS Long Beach','USS Long Beach','CGN-9 · Refit','CGN-9 · Prior']:
  virginia?
  ['USS Virginia','USS Virginia','CGN-38 · Refit','CGN-38 · Prior']:
  cgnPair?
  ['USS California','USS California','CGN-36 · Refit','CGN-36 · Prior']:
  trio?
  ['USS Long Beach','USS California','CGN-9','CGN-36']:
  gallery?
  ['Kiev','Kiev','051 · Refit','051 · Prior']:
  drozd?
  ['Vice-Admiral Drozd','Vice-Admiral Drozd','097 · Refit','097 · Prior']:
  comparison?
  ['Admiral Yumashev','Admiral Yumashev','688 · Refit','688 · Prior']:
  grozny?
  ['Groznyy','Groznyy','179 · Refit','179 · Prior']:
  kynda?
  ['Groznyy',null,'179']:
  orlan?
  ['Kirov','Kirov','092 · Refit','092 · Prior']:
  kirov?
  ['Kirov',null,'092']:
  kiev?
  ['Kiev',null,'051']:
  jets?
  ['USS Forrestal','USS Kitty Hawk','CV-59','CV-63']:
  auxiliaries?
  ['USS Mississinewa','USS LST-340','AO-59 · 1944','Tinian · 1944']:
  flattops?
  ['USS Hornet','USS Casablanca','CV-12 · 1944','CVE-55 · 1944']:
  pacific?
  ['USS Pargo','I-36','SS-264 · Mar 1944','Type B1 · Apr 1944']:
  boats?
  ['U-569','HMS Tally-Ho','Type VIIC','T class · P317']:
  convoy?
  ['Flower','Type 1936A','Corvette','Destroyer']:
  wartime?
  ['Tribal','River','Destroyer','Frigate']:
  tender?
  ['USS Emory S. Land','USS Yellowstone','AS-39','AD-41']:
  kresta?
  ['Vice-Admiral Drozd','Admiral Yumashev','Kresta I · 097','Kresta II · 688']:
  guided?['USS Belknap','USS Leahy','CG-26','CG-16']:
  sonar?['HMS Ariadne','Smetlivy','Leander · F72','Kashin · 717']:
  coastal?['MPK-143','SKR-87','Grisha III · 347','Petya II · 421']:
  royal?['HMS Amazon','HMS Bristol','F169','D23']:
  rommel?['FGS Rommel','USS Charles F. Adams','D187','DDG-2']:
  steam?['USS Charles F. Adams','USS Knox','DDG-2','FF-1052']:['USS Brooke','USS Garcia','FFG-1','FF-1040']
if(!output)throw Error('Expected two GLBs and Inspect.html')
const single=right===null
const files=trio?args.slice(1,4):single?[first]:[first,second]
const ids=['first','second','third'].slice(0,files.length)
const data=await Promise.all(files.map(path=>readFile(path,'base64')))
const license=await readFile('node_modules/three/LICENSE','utf8')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,4000)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
$('stage').append(renderer.domElement)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=2
controls.maxDistance=3500
let dirty=true
controls.addEventListener('change',()=>dirty=true)

scene.add(new T.HemisphereLight(0xd4e8ff,0x958e86,1.55))
const sun=new T.DirectionalLight(0xffefd6,2.45)
sun.position.set(${jetCarriers?'160,240,-110':'85,120,-76'})
sun.castShadow=true
// Align the long edge of the shadow map with the keel.
const shadow=sun.shadow, size=Math.min(renderer.capabilities.maxTextureSize,
  matchMedia('(pointer:coarse)').matches?2048:4096)
shadow.mapSize.set(size/2,size)
shadow.normalBias=${jetCarriers ? .035 : .015}
shadow.camera.up.set(0,0,1)
const shadowLength=${jetCarriers?190:largeShips?150:pacific?60:boats?48:cgn?122:tender?110:cruiser?86:74}
const shadowWidth=${jetCarriers?90:kirov?51:cgn?43:32}
Object.assign(shadow.camera,{left:-shadowWidth,right:shadowWidth,bottom:-shadowLength,top:shadowLength,
  near:${jetCarriers?90:largeShips?32:55},far:${jetCarriers?490:260}})
shadow.camera.updateProjectionMatrix()
scene.add(sun)
const fill=new T.DirectionalLight(0xaedcff,${cruiser||tender||largeShips?1.88:1.5})
fill.position.set(-80,34,52)
scene.add(fill)
const boats=${boats},pacific=${pacific}
if(boats){
  // Raking light across the screws, dive planes and underside of the casing.
  const keelLight=new T.DirectionalLight(0xcbe3ef,1.15)
  keelLight.position.set(35,-52,78)
  scene.add(keelLight)
}

// Whole-ship presets fit the hull and mast separately at a shared scale.
// Close-ups use metres in glTF coordinates (starboard, up, aft).
const tender=${tender},wartime=${wartime}
const convoy=${convoy},flattops=${flattops},auxiliaries=${auxiliaries}
const jets=${jets},kiev=${kiev},kirov=${kirov},kynda=${kynda},cgn=${cgn}
const poses=cgn||boats||convoy||flattops||auxiliaries||jets||kiev||kirov||kynda?{}:wartime?{
 'Bow quarter':[[0,7,-10],[1,.34,-.76],true],
 'Profile':[[0,11,0],[1,.05,0],true]
}:tender?{
 'Bow quarter':[[0,16,-21],[1,.12,-.75],true],
 'Profile':[[0,19,0],[1,.04,0],true],
 'Port quarter':[[0,13,16],[-1,.54,.7],true],
 'Overhead':[[0,8,0],[-.0001,1,0],true]
}:{
 'Bow quarter':[[0,8,-7],[1,.38,-.69],true],
 'Profile':[[0,11,0],[1,.06,0],true],
 'Port quarter':[[0,8,7],[-1,.42,.69],true],
 'Overhead':[[0,5,0],[-.0001,1,0],true],
 'Forward gun':[[0,7.5,-37],[12,6,-9]],
 'Bridge':[[0,12,-14],[20,8,-21]],
 'Mast':[[0,22,0],[-39,8,-32]],
 'Aft mount':[[0,10,22],[15,7,11]],
 'Stern':[[0,3,53],[-23,15,24]]
}
const rommel=${rommel},steam=${steam},royal=${royal},coastal=${coastal},sonar=${sonar},guided=${guided},kresta=${kresta}
// Both clips in a refit pair use the same hull index from the CGN trio.
const cgnPair=${cgnPair}
let ship=${longbeach?0:virginia?2:cgnPair?1:0}
// Retain the selected station across hull changes. Long Beach carries both
// launchers forward and mounts its 5-inch guns abreast.
function cgnViews(){
  const lb=ship===0,ca=ship===1
  poses['Bow quarter']=[[0,10,lb?-17:-14],camera.aspect<1?[.28,.72,-1]:[1,.43,-.85],true]
  poses.Profile=[[0,lb?18:15,0],[1,.045,0],true]
  poses['Port quarter']=[[0,10,lb?16:13],[-1,.45,.83],true]
  poses.Overhead=[[0,7,0],[-.0001,1,0],true]
  poses['Hull number']=[lb?[6,6.2,-87.7]:ca?[5.3,5.55,-72.5]:[5.4,6,-71],[15,1,-4]]
  poses['Forward SAM']=[lb?[0,11,-69]:ca?[0,9,-54.1]:[0,9.5,-45],[11,7,-10]]
  poses['Forward gun']=lb?[[-4.76,11,33],[-12,6,-10]]:[[0,8.5,ca?-39:-28],[-14,7,-10]]
  poses.Bridge=[lb?[0,28,-10]:[0,14,ca?-15:-14],[23,7,-27]]
  poses.Foremast=[lb?[0,43,11]:ca?[0,29,1]:[0,33,-3],[38,10,-29]]
  poses.Ensign=lb?[[10,39.9,13],[8.6,1,1]]:ca?[[-7,25,2.8],[-7,1,1]]:[[9,38.2,1.6],[7,1,1]]
  poses['After mast']=[lb?[0,31,51]:[0,30,ca?23:19],[-34,9,26]]
  const [beam,height,aft]=ca?[7.06,17.54,17.3]:[7.65,17.2,7.5]
  if(lb){
    poses['Port Phalanx']=[[0,18,62],[-23,4,8]]
    poses['Starboard Phalanx']=[[0,18.45,60],[22,4,11]]
    if(cgnPair){
      poses['Starboard gallery']=[[9.4,13.9,-2.6],[30,3,4]]
      poses['Port gallery']=[[-9.4,13.9,-2.6],[-30,3,-4]]
      poses['Cabin launch']=[[9.47,13.5,-9.59],[12,3,-5]]
      poses['Upper berth']=[[-9.45,13.3,2.23],[-16,2,3]]
      poses['Boat deck']=[[6,10.6,47],[24,19,6]]
      poses['Utility launch']=[[4.94,11.5,41.69],[10,10,-3]]
      poses['Starboard whaler']=[[9.61,9,54.32],[12,5,-5]]
      poses['Port whaler']=[[-9.61,9,54.32],[-12,5,4]]
      poses.Supports=[[0,16.75,59],[30,1,2]]
      poses.Waist=[[0,13,58],[-41,21,19]]
    }
  }else if(cgnPair){
    const aim=ca?16.49:16.2
    poses['Port Phalanx']=[[-beam,aim,aft],[-12,5,9]]
    poses['Starboard Phalanx']=[[beam,aim,aft],[12,5,-9]]
    poses.Supports=[[-beam,ca?12.3:12,aft],[-15,-2,5]]
    poses.Waist=[[0,12,ca?14:aft],[-34,14,16]]
  }else{
    poses['Port Phalanx']=[[-beam,height,aft],[-7,3.5,6]]
    poses['Starboard Phalanx']=[[beam,height,aft],[7,3.5,-6]]
  }
  poses['Aft gun']=lb?[[4.76,11,33],[12,6,10]]:[[0,8.5,ca?56:47],[14,7,10]]
  poses['Aft SAM']=lb?[[0,13,-42],[-11,7,-10]]:[[0,ca?8.6:9.5,ca?68:61],[-11,7,10]]
  if(cgnPair&&!ca)poses.Harpoon=lb?[[6,15,52],[10,7,8]]:[[0,9,-18],[11,9,-17]]
  else poses.ASROC=ship===2?[[2.55,10,-18],[14,9,-6]]:[[0,lb?12.3:8,lb?18.94:-20.6],[13,8,lb?5:-5]]
  poses.Stern=[lb?[0,7,91]:[0,6.5,ca?79:75],lb?[-30,34,28]:[-20,25,18]]
}
function kyndaViews(){
  poses['Bow quarter']=[[0,7,-10],camera.aspect<1?[.27,.72,-1]:[1,.43,-.83],true]
  poses.Profile=[[0,13,0],[1,.045,0],true]
  poses['Port quarter']=[[0,7,10],[-1,.46,.8],true]
  poses.Overhead=[[0,6,0],[-.0001,1,0],true]
  poses['Hull number']=[[7.7,2.8,-17],[13,1,-2]]
  poses.Volna=[[0,10,-47],[12,7,-10]]
  poses['Forward P-35']=[[0,8.9,-34],[-16,11,-14]]
  poses.Bridge=[[0,13,-20],[18,7,-21]]
  poses['AA gallery']=[[7.35,10.18,-16.08],[6.95,4.64,-2.69]]
  poses['Gallery profile']=[[6.6,8.58,-15.85],[16,2.45,5.52]]
  poses['Port AA']=[[-6.8,10.5,-15.5],[-12,5,4]]
  poses['Starboard AA']=[[6.8,10.5,-15.5],[12,5,-4]]
  poses.Masts=[[0,24,-3.6],[40,10,-18]]
  poses['Torpedo tubes']=[[5,7,0],[12,6,3]]
  poses['Aft P-35']=[[0,6.6,31],[16,12,13]]
  poses['Aft guns']=[[0,7,46],[-16,9,11]]
  poses['Flight deck']=[[0,3.65,62],[18,22,14]]
}
const orlan=${orlan},orlanAft=${orlanAft},orlanHull=${orlanHull}
function kirovViews(){
  if(orlanHull){
    // Keep the full pennant number and the forward anchor in the same frame.
    poses['Bow paint']=[[9,6,-94],[69,3,-9]]
    poses['Port hawse']=[[-3,9,-115.7],[-13,1,-3]]
    poses.Waist=[[14,4,-14],[22,1,3]]
    poses['Boot topping']=[[-14,3,45],[-7,-1,23]]
  }
  if(orlanAft){
    // Split the difference between the old outboard seats and the raised pair.
    poses['Port after pair']=[[-11.6,14,54],[-18,6,4]]
    poses['Starboard after pair']=[[11.6,14,54],[18,6,4]]
    poses.Passage=[[11.6,12.7,54],[3.5,.2,14]]
    poses['Port boat']=[[-10.6,10.23,47.6],[-11,4,-4]]
  }
  if(orlan){
    // Include the raft bank just aft of the two gun positions.
    poses['Starboard forward AA']=[[13,11,-43.7],[23,9,-4]]
    poses['Port gallery']=[[-13,11,-43.7],[-24,4,0]]
    poses['Starboard profile']=[[13,11,-43.7],[24,4,0]]
  }
  poses['Bow quarter']=[[0,12,-19],camera.aspect<1?[.27,.72,-1]:[1,.45,-.87],true]
  poses.Profile=[[0,18,0],[1,.045,0],true]
  poses['Port quarter']=[[0,12,17],[-1,.45,.87],true]
  poses.Overhead=[[0,8.25,0],[-.0001,1,0],true]
  poses['Hull number']=[[12,5.6,-75],[22,1,-5]]
  poses['Bow hatches']=[[0,8.25,-70],[49,54,-12]]
  poses.Bridge=[[0,21,-27],[30,9,-29]]
  poses.Radar=[[0,46,-11],[38,10,-26]]
  poses['Aft mast']=[[0,33,40],[-48,12,33]]
  poses['Aft guns']=[[0,12,73],[24,11,12]]
  poses['Flight deck']=[[0,5.15,105],[-31,35,18]]
  for(const side of [-1,1]){
    const label=side<0?'Port':'Starboard'
    if(!orlan||side<0)poses[label+' forward AA']=[[side*13.2,12,-43],[side*12,5,-4]]
    if(!orlanAft)poses[label+' aft AA']=[[side*13.2,12,54],[side*12,5,4]]
  }
}
function kievViews(){
  poses['Bow quarter']=[[0,14,-22],camera.aspect<1?[-.29,.72,-1]:[-1,.54,-.92],true]
  poses.Profile=[[0,20,0],[1,.045,0],true]
  poses.Overhead=[[-4,16,0],[-.0001,1,0],true]
  poses['Bow pair']=[[11.32,21.21,-40.7],[15,5.4,-12]]
  poses['Port pair']=[[-20.1,12.58,-52.5],[-14.68,5.23,-9.59]]
  poses['Port bow']=[[-15,12,-63],[-49,15,-31]]
  poses['Starboard bow']=[[11,15.2,-58.8],[58,13,-29]]
  poses['Aft pair']=[[18.65,12.6,82.5],[17,3,-9]]
  poses['Boat bays']=[[15,10.2,103.5],[23,2,6]]
  poses['Raft banks']=[[15,12,0],[30,3,-20]]
  poses['Flight deck']=[[-9,16,47],[-94,100,47]]
  poses.Helicopter=[[-11.4,18.5,61],[-21,10,-14]]
  poses['Yak-38']=[[8.5,18,96],[18,9,13]]
  poses.Bridge=[[8,29,-27],[32,10,-31]]
  poses.Radar=[[8,47,-13],[39,14,-28]]
  poses.Bazalt=[[0,18,-67],[40,39,-17]]
  poses['M-11']=[[0,19,-94],[17,8,-11]]
  poses['Bow gun']=[[0,18,-110],[13,6,-10]]
  poses['Stern lane']=[[-6,16,99],[-14,29,85]]
  poses['AK-630']=[[9.91,20.32,-42.47],[5.6,2.2,-4.4]]
  poses['Hull number']=[[15,6.2,-63],[24,2,-4]]
}
function jetViews(){
  const deck=ship?19.4:19.2
  poses['Bow quarter']=[[0,15,-24],camera.aspect<1?[.26,.72,-1]:[1,.53,-.89],true]
  poses.Profile=[[0,22,0],[1,.045,0],true]
  poses.Overhead=[[-3,deck,0],[-.0001,1,0],true]
  poses.Catapults=[[0,deck,-129],[7,61,49]]
  // Frame the lift halfway down its 8 m travel.
  poses.Elevator=[[ship?30:29.5,deck-4,ship?-66:-63],[37,18,-16]]
  poses.Island=[[25,42,ship?15:-4],[91,18,-63]]
  poses.Bridge=[[25,deck+15,ship?3:-21],[29,9,-24]]
  poses['Air park']=[[20,deck+2,114],[-31,17,20]]
  poses['Landing area']=[[-11.5,deck,95],[9,36,74]]
  poses['Sea Sparrow']=[ship?[26.42,16.92,-98]:[34.75,16.72,-88],[11,5,-7]]
  poses.Phalanx=ship?[[23.46,16.98,-108],[9,4,-6]]:[[-22.92,16.78,-90],[-9,4,-6]]
  poses.Ensign=[[25.3,deck+(ship?35.7:38.7),ship?16.2:-6.8],[8,1.4,1.6]]
}
function carrierViews(){
  const portrait=camera.aspect<1
  poses['Bow quarter']=[[0,ship?10:14,ship?-13:-22],portrait?[.29,.72,-1]:[1,.48,-.86],true]
  poses.Profile=[[0,ship?14:17,0],[1,.045,0],true]
  poses.Overhead=[[0,ship?13:17,0],[-.0001,1,0],true]
  poses.Bow=ship?[[0,6,-65],[31,10,-40]]:[[0,8,-112],[42,12,-53]]
  poses.Main=ship?[[0,8.55,78],[8.5,4,9]]:[[15,19.7,-37.6],[13,7,-10]]
  poses['Flight deck']=ship?[[0,13.4,30],[-15,27,63]]:[[0,17,60],[-23,40,93]]
  poses.Bridge=ship?[[13.8,20,-28],[18,6,-17]]:[[14,30,-13],[23,8,-22]]
  poses.Mast=ship?[[13.8,28,-19],[33,8,30]]:[[14,35,-5],[35,13,27]]
  poses['Forward AA']=ship?[[15.1,11.7,-60],[5.6,3.7,-6.2]]:[[20.65,17.5,-88],[6,4,-7]]
  poses['After AA']=ship?[[-15.1,11.7,60],[-5.6,3.7,6.2]]:[[-20.65,17.5,35],[-6,4,7]]
  poses.Ensign=ship?[[14,33.15,-12.7],[6.3,1,1.5]]:[[10.2,38,-12.4],[-7.6,1,1.5]]
  poses.Stern=ship?[[0,6,66],[-32,13,38]]:[[0,7,115],[-43,16,54]]
}
function auxiliaryViews(){
  const portrait=camera.aspect<1
  poses['Bow quarter']=[[0,ship?6:7,ship?-9:-15],portrait?[.33,.7,-1]:[1,.47,-.86],true]
  poses.Profile=[[0,ship?8:7,0],[1,.07,0],true]
  poses.Overhead=[[0,7,0],[-.0001,1,0],true]
  poses.Bow=ship?[[0,4,-43],[17,8,-24]]:[[0,5,-67],[28,12,-32]]
  poses.Main=ship?[[0,10.7,-46],[7,4,-6]]:[[0,10,78],[8,5,10]]
  poses['Working deck']=ship?[[0,7.3,-1],[9,11,-14]]:[[0,6,15],[15,13,22]]
  poses.Bridge=ship?[[0,12,25],[17,6,-17]]:[[0,14,-15],[22,6,-21]]
  poses.Mast=ship?[[0,16,27],[21,7,19]]:[[0,15,58],[-22,9,24]]
  poses['Forward AA']=ship?[[6.1,10.8,-39],[4,3,-4]]:[[4,11,-65],[8,4,-7]]
  poses['After AA']=ship?[[-6.1,9.28,40],[-5.4,3.9,5.6]]:[[-10,9.22,11],[-5,3,4]]
  poses.Ensign=ship?[[0,18,38.5],[5,1,1.5]]:[[0,11.2,85],[7,1,1.5]]
  poses.Stern=ship?[[0,4,39],[-19,8,22]]:[[0,5,65],[-32,12,36]]
}
if(cgn)cgnViews()
else if(kynda)kyndaViews()
else if(kirov)kirovViews()
else if(kiev)kievViews()
else if(jets)jetViews()
else if(auxiliaries)auxiliaryViews()
else if(flattops)carrierViews()
function pacificViews(){
  poses['Bow quarter']=[[0,1.5,ship?-10:-9],[1,.32,-.84],true]
  poses.Profile=[[0,2,0],[-1,.05,0],true]
  poses.Overhead=[[0,0,0],[-.0001,1,0],true]
  poses.Bow=ship?[[0,0,-48],[12,3,-16]]:[[0,0,-42],[11,2,-15]]
  poses['Deck gun']=ship?[[0,3.4,20.5],[11,6,8]]:[[0,3,-11.4],[8,4,-5]]
  poses.Tower=ship?[[0,3,-29],[17,14,-26]]:[[0,5,0],[-20,4,-6]]
  poses.Bridge=ship?[[0,7,-1],[7,9,-8]]:[[0,7,0],[6,8,-5]]
  poses.Masts=ship?[[0,10.8,0],[14,2,-4]]:[[0,11,0],[18,2,4]]
  poses['Forward AA']=ship?[[0,3.4,-12],[7,4,-9]]:[[0,5,-5.9],[4,3,-3]]
  // Look in from port, clear of the I-36 ensign on the starboard side.
  poses['Aft AA']=ship?[[0,6.2,7.2],[-5.5,4,4]]:[[0,5.5,5.9],[-4.3,3,2.5]]
  poses.Ensign=ship?[[1.9,7.1,9.4],[5,1,1]]:[[0,5.7,8.5],[5,1,1]]
  poses.Stern=ship?[[0,-2.5,48],[11,-3,16]]:[[0,-2.5,42],[10,-3,15]]
}
function boatViews(){
  if(pacific)return pacificViews()
  poses['Bow quarter']=[[0,1,ship?-8:-6],[1,.32,-.84],true]
  poses.Profile=[[0,1,0],[-1,.05,0],true]
  poses.Overhead=[[0,0,0],[-.0001,1,0],true]
  poses.Bow=ship?[[0,.2,-38],[5,3,-15]]:[[0,-.1,-29],[10,1,-11]]
  poses['Deck gun']=ship?[[0,3.6,-4],[6,4.7,-5.6]]:[[0,2.5,-8.6],[5,2.6,-5]]
  poses.Tower=ship?[[0,4.3,2],[-16,2,-3]]:[[0,4.3,1],[-13,2,-5]]
  poses.Bridge=ship?[[0,5.6,2.5],[6,8,-5]]:[[0,5,-.7],[4,6,-4]]
  // Look across the starboard halyard to include the U-boat flag and both heads.
  poses.Scopes=ship?[[0,7,4],[9,2,3]]:[[0,6.9,1.2],[9,1.7,1.5]]
  poses['Upper AA']=ship?[[0,5,7],[-4,3,5]]:[[0,5.64,3.6],[-2.5,3.35,2.8]]
  poses['Lower AA']=ship?[[1.6,5.8,7.5],[5,1.2,1.2]]:[[0,4.77,6.65],[4.1,.46,3.2]]
  poses['After deck']=ship?[[0,1.5,27],[7,9,19]]:[[0,1.3,21],[6,8,16]]
  poses.Stern=ship?[[0,-2.2,37],[7,-2,14]]:[[0,-2.5,29.8],[8,-2.4,6.6]]
}
if(boats)boatViews()
// Keep the same button index on a hull change, including the two extra
// searchlight and gun positions where the ships differ.
function convoyViews(){
  poses['Bow quarter']=ship?[[0,7,-12],[1,.34,-.76],true]:[[0,7,-6],[1,.36,-.78],true]
  poses.Profile=[[0,ship?11:8,0],[1,.05,0],true]
  poses.Foredeck=ship?[[0,6,-42],[20,23,-26]]:[[0,5,-19],[11,14,-14]]
  poses['Forward gun']=ship?[[0,8,-41],[15,7,-10]]:[[0,6.4,-18],[9,4,-6]]
  poses.Bridge=ship?[[0,11,-25],[-20,10,-23]]:[[0,9,-9],[14,7,-15]]
  const [beam,height,aft]=ship?[3.91,7.25,6.5]:[3.94,9.55,-7.6]
  poses['Port AA']=[[-beam,height,aft],ship?[-6,3,6]:[-5.5,2.2,2.8]]
  poses['Starboard AA']=[[beam,height,aft],ship?[6,4.7,-5.6]:[5.5,2.2,2.8]]
  poses['Port lamp']=ship?[[0,10,11.3],[5,3,4]]:[[-3.85,9.55,-10.17],[-4,2,-3]]
  poses['Starboard lamp']=ship?[[0,7.5,32],[14,7,9]]:[[3.85,9.55,-10.17],[4,2,-3]]
  poses['Pom-pom']=ship?[[0,7.5,43],[-14,7,9]]:[[0,7.45,12.2],[-6,3,5]]
  poses['After deck']=ship?[[0,4.9,51],[14,7,9]]:[[0,2.8,29],[3,3,16]]
  poses.Ensign=ship?[[4.5,22.4,-18.5],[6,1,1]]:[[0,5.1,32.15],[6,1,2.5]]
}
if(convoy)convoyViews()
function wartimeViews(){
  poses.Foredeck=ship?[[0,5,-31],[14,17,-18]]:[[0,7,-37],[18,20,-23]]
  poses['Forward gun']=ship?[[0,6.5,-28],[9,4,-6]]:[[0,6.9,-37],[11,5,-7]]
  poses['B gun']=ship?[[0,9,-13],[14,7,-14]]:[[0,9.5,-30],[-11,5,-7]]
  const [beam,height,aft]=ship?[4.42,10.5,-11.4]:[4.27,9,-15.2]
  poses['Port 20 mm']=[[-beam,height,aft],[-5.5,2.2,2.8]]
  poses['Starboard 20 mm']=[[beam,height,aft],[4,2,-4.5]]
  poses.Searchlight=[[0,ship?8.2:10.4,ship?16:20],[4,2,4]]
  poses['X gun']=ship?[[0,6,2],[-19,15,9]]:[[0,7.1,33],[10,5,7]]
  poses['Aft gun']=ship?[[0,6.2,28],[-9,4,6]]:[[0,4.6,40.6],[-11,5,7]]
  poses['After deck']=ship?[[0,3.5,36],[-15,16,19]]:[[0,4,46],[-17,20,23]]
  poses.Ensign=ship?[[4.65,20.9,-6],[5.5,1,1]]:[[4.75,24.3,-12.2],[6,1,1]]
}
if(wartime)wartimeViews()
function tenderViews(){
  poses.Foredeck=[[0,14,-78],[24,23,-27]]
  poses.Bridge=[[0,24,ship?-59:-46],[23,9,-32]]
  poses.Scanner=[[0,ship?47.6:43,ship?-36:-41],[8,4,-11]]
  poses.Ensign=ship?[[6.2,40,-34],[8,1,2]]:[[7.2,38,-39],[8,1,2]]
  // Single long boom on AS-39, opposed cranes on AD-41.
  poses.Cranes=ship?[[0,24,7],[84,39,14]]:[[0,24,3],[56,30,20]]
  poses.Hoist=ship?[[3.8,24.5,27],[26,11,14]]:[[0,25.5,23],[29,13,16]]
  poses.Gallery=[[10,18,55],[14,7,8]]
  poses.Stern=[[0,13,85],[-25,24,40]]
}
if(tender)tenderViews()
function guidedViews(){
  poses['Forward Mk 10']=[[0,ship?9:8.4,ship?-51:-42.5],[5,8,-14]]
  poses.Bridge=ship?[[0,13,-30],[22,9,-22]]:[[0,19.2,-11.45],[22,9,-22]]
  poses.Foremast=[[0,30.4,ship?-8.8:-1],[-54,10,-38]]
  poses['After mast']=[[0,24,ship?12:23],[36,11,27]]
  const [beam,height,aft]=ship?[6.55,13.3,21.5]:[7.15,11.2,33]
  poses['Port Phalanx']=[[-beam,height,aft],[-7,3,8]]
  poses['Starboard Phalanx']=[[beam,height,aft],[7,3,-8]]
  poses['Aft mount']=ship?[[0,8.5,57],[-7,8,14]]:[[0,7.8,66.5],[-14,6,11]]
  poses.Stern=ship?[[0,5,68],[24,18,29]]:[[0,8.3,50],[31,29,37]]
}
const comparison=${comparison},drozd=${drozd}
function krestaViews(){
  if(drozd){
    poses['AA gallery']=[[6.95,11.68,-10.22],[9.1,4.64,-1.3]]
    poses['Gallery profile']=[[6.6,9.9,-10.22],[16,2.45,4.5]]
    poses['Port AA']=[[-6.95,11.68,-10.22],[-9,5,3]]
    poses['Boat bay']=[[-6.21,8.25,-1.8],[-14,1.1,-3.1]]
    poses['Launch']=[[6.21,8.47,-1.7],[14,4.2,3.6]]
    poses['Hull number']=[[8.2,2.8,-28.95],[16,.6,-1]]
  }else if(comparison){
    poses['Bridge wing']=[[4.8,13.5,-21.8],[15,4,-15]]
    poses['Bridge front']=[[0,16.65,-29.4],[5,1.2,-15]]
    poses['Port bridge']=[[-4.8,13.5,-21.8],[-15,4,-15]]
    poses.Foredeck=[[0,8,-64],[15,18,-17]]
    poses.Radomes=[[4.4,18.2,-2],[27,4,-10]]
    poses['Forward radar']=[[0,22.53,-20.41],[9,4.5,-19]]
    poses['Aft radar']=[[0,19.62,27.85],[9,4.5,19]]
    poses['Radar back']=[[0,20.38,27.1],[12,4.8,-14]]
    poses['Hull number']=[[8.3,3,-29.32],[16,.6,-1]]
  }
  const yumashev=!drozd&&(comparison||ship)
  // View the launch rails across their training arcs, clear of the hangar roof.
  poses['Forward SAM']=[[0,yumashev?12:11,yumashev?-43:-46],[12,7,-9]]
  poses.Bridge=yumashev?[[0,16,-20],[-29,6,-31]]:[[0,14,-20],[-22,9,-25]]
  poses.Foremast=[[0,27,yumashev?-1:-6],[51,10,-31]]
  poses['After mast']=[[0,22,yumashev?10:7],[-37,12,24]]
  if(!comparison){
    for(const side of [-1,1]){
      const name=side<0?'Port':'Starboard'
      poses[name+' AK-630']=yumashev?[[7.16*side,10,-4.18],[11*side,4,-2.1]]:
        [[6.95*side,11.68,-10.22],[9.1*side,4.64,-1.3]]
    }
  }
  const height=yumashev?10.1:9.65,aft=yumashev?23:20
  poses['Port AK-725']=[[-6,height,aft],[-9,4,6]]
  poses['Starboard AK-725']=[[6,height,aft],[9,4,-6]]
  poses['Aft SAM']=[[0,yumashev?12:11,yumashev?39:38],[-14,7,4]]
  poses['Flight deck']=[[0,yumashev?9:7,60],[23,22,35]]
}
if(guided||kresta){
  for(const key of Object.keys(poses))if(!poses[key][2])delete poses[key]
  poses.Profile[0][1]=16
  if(kresta){
    poses['Bow quarter']=[[0,10,-14],[1,.38,-.69],true]
    poses['Port quarter']=[[0,10,14],[-1,.42,.69],true]
    krestaViews()
  }else guidedViews()
}
if(steam||royal){
  if(steam)poses['Forward gun']=[[0,8.1,-43],[12,6,-9]]
  poses.Profile[0][1]=royal?14:16
  poses['After deck']=poses.Stern
  delete poses.Stern
}
if(rommel){
  // Shared targets span both installations, including the more aft gun on D187.
  poses.Bridge=[[0,13,-29],[22,9,-21]]
  poses.Mast=[[0,25.7,-17],[-44,8,-33]]
  delete poses['Aft mount']
  delete poses['After deck']
  poses['Aft gun']=[[0,10,29],[-21,10,9]]
  poses['Aft launcher']=[[0,10.6,45],[15,7,11]]
}
if(royal)poses['Light AA']=null
if(sonar){
  poses.Profile[0][1]=14
  poses['Waist']=null
  poses['Second station']=null
  poses['After mast']=null
}
if(coastal){
  delete poses['Forward gun']
  poses['Forward mount']=null
  poses['Upper deck']=null
  poses.Profile[0][1]=9
}
let selected=${longbeach}?'Starboard gallery':cgnPair?'Port Phalanx':orlanHull?'Bow paint':orlanAft?'Starboard after pair':orlan?'Starboard forward AA':${grozny||drozd}?'AA gallery':${gallery}?'Port pair':comparison?'Bridge wing':kresta?'Starboard AK-630':'Bow quarter'
function preset(name){
  selected=name
  if(cgn){
    cgnViews()
  }else if(kynda){
    kyndaViews()
  }else if(kirov){
    kirovViews()
  }else if(kiev){
    kievViews()
  }else if(jets){
    jetViews()
  }else if(auxiliaries){
    auxiliaryViews()
  }else if(flattops){
    carrierViews()
  }else if(boats){
    boatViews()
  }else if(convoy){
    convoyViews()
  }else if(wartime){
    wartimeViews()
  }else if(tender){
    tenderViews()
  }else if(kresta){
    krestaViews()
  }else if(guided){
    guidedViews()
  }else if(sonar){
    poses['Forward gun']=ship?[[0,6.8,-50],[11,5,-9]]:[[0,6.8,-33],[12,6,-10]]
    poses.Bridge=ship?[[0,11,-21],[22,9,-19]]:[[0,10,-17],[20,9,-19]]
    poses.Mast=ship?[[0,21,-11],[35,11,-27]]:[[0,22,-11],[33,8,-24]]
    poses['Aft mount']=ship?[[0,9.5,38],[-15,8,12]]:[[0,11.1,27],[6,5,9]]
    poses.Stern=ship?[[0,6,54],[24,17,27]]:[[0,5,48],[-21,16,24]]
    poses.Waist=ship?[[0,9,8],[17,18,17]]:[[5.1,8.04,-10],[5.8,2.3,3.2]]
    poses['Second station']=ship?[[0,9.5,-37],[15,8,-12]]:[[-5.1,8.04,-10],[-5.8,2.3,-3.2]]
    poses['After mast']=ship?[[0,20,21],[-31,10,19]]:[[0,21,15],[-21,9,16]]
  }else if(coastal){
    poses['Forward mount']=ship?[[0,4.9,-22],[9,6,-9]]:[[0,5.28,-22],[8,5,-7]]
    poses.Bridge=ship?[[0,8,-10],[14,7,-14]]:[[0,9,-9],[15,6,-14]]
    poses.Mast=ship?[[0,16,-5],[-23,7,-19]]:[[0,16,-2],[-15,5,-11]]
    poses['Aft mount']=ship?[[0,4.8,22],[10,6,9]]:[[0,4.7,27],[8,5,9]]
    poses.Stern=ship?[[0,3,33],[-17,14,18]]:[[0,3,30],[-16,12,17]]
    poses['Upper deck']=ship?[[0,6,5],[-16,13,9]]:[[0,7.1,22.48],[5.7,3,4.6]]
  }else if(royal){
    poses['Light AA']=ship?[[7.12,10.95,-25],[6.21,3.66,6.34]]:[[5.42,8.69,0],[4.71,2.12,3.82]]
    poses['Forward gun']=[[0,ship?8:6.3,ship?-58:-34],[12,6,-9]]
    poses.Bridge=ship?[[0,13,-21],[23,10,-20]]:[[0,11,-18],[20,9,-21]]
    poses.Mast=ship?[[-1,22,0],[-50,12,-29]]:[[0,21,2],[-43,11,-27]]
    poses['Aft mount']=ship?[[0,6.3,46],[12,7,10]]:[[0,11.5,33.7],[4.6,4,10]]
    poses['After deck']=[[0,5,ship?60:47],[-23,22,23]]
  }else if(steam&&!rommel){
    poses.Bridge=[[0,13,ship?-19:-30],[22,9,-21]]
    poses.Mast=[[0,25.7,ship?3:-19],[-44,8,-33]]
    poses['Aft mount']=ship?[[0,9.4,59],[11,6,12]]:[[0,10.6,43],[12,6,11]]
    poses['After deck']=ship?[[0,9,43],[-34,27,31]]:[[0,10,25],[-14,7,10]]
  }
  const [target,offset,whole]=poses[name]
  controls.target.fromArray(target)
  const back=new T.Vector3().fromArray(offset)
  if(name==='Overhead' && camera.aspect<1)back.set(0,1,.0001)
  if(whole){
    back.normalize()
    const right=new T.Vector3().crossVectors(camera.up,back).normalize()
    const up=new T.Vector3().crossVectors(back,right)
    const slope=Math.tan(T.MathUtils.degToRad(camera.fov/2))
    let distance=0
    for(const [xs,ys,zs] of cgn?[
      [[-11.2,11.2],[-9,11],ship?[-91,91]:[-110,110]],
      [[-10,10],[11,21],ship?[-45,45]:[-48,65]],
      [[-10,10],[21,ship?49:59],ship?[-20,30]:[-22,20]],
      [[-8,8],[21,40],ship?[15,30]:[47,65]]
    ]:kynda?[
      [[-7.9,7.9],[-6,9],[-71.35,71.35]],[[-8,8],[9,17],[-52,46]],[[-6,6],[17,35],[-20,13]]
    ]:kirov?[
      [[-14.25,14.25],[-11,16],[-126,126]],[[-13,13],[16,31],[-40,56]],[[-10,10],[31,57],[-23,48]]
    ]:kiev?[
      [[-37,25],[-11,22],[-136.5,136.5]],[[0,17],[22,65],[-40,44]]
    ]:jets?[
      [[-47,42],[-12,26],[-164,164]],[[14,39],[20,75],ship?[-12,47]:[-34,28]]
    ]:auxiliaries?(ship?[
      [[-8,8],[-5,12],[-51,51]],[[-6,6],[12,24],[17,42]]
    ]:[
      [[-12,12],[-10,15],[-85,85]],[[-6,6],[15,29],[-61,67]]
    ]):flattops?(ship?[
      [[-16,16],[-7,14],[-79,79]],[[9,18],[14,40],[-36,-10]]
    ]:[
      [[-26,23],[-9,19],[-134,134]],[[8,23],[19,46],[-40,30]]
    ]):pacific?(ship?[
      [[-5,5],[-5.5,4],[-54.35,54.35]],[[-3,3],[4,14],[-15,10]]
    ]:[
      [[-4.5,4.5],[-5.2,3.5],[-47.5,47.5]],[[-3,3],[3.5,16],[-8,10]]
    ]):boats?(ship?[
      [[-4,4],[-5,3],[-42,42]],[[-2,2],[3,11],[-8,10]]
    ]:[
      [[-3.2,3.2],[-5,2.5],[-33.55,33.55]],[[-2,2],[2.5,10],[-11,9]]
    ]):convoy?(ship?[
      [[-6,6],[-5,7],[-63.5,63.5]],[[-6,6],[7,16],[-33,35]],[[-5,5],[16,29],[-24,20]]
    ]:[
      [[-5.1,5.1],[-4,6],[-31.25,31.25]],[[-5,5],[6,13],[-13,15]],[[-4,4],[13,22],[-6,6]]
    ]):wartime?[
      [[-5.6,5.6],[-4,7],[-57.5,57.5]],[[-6,6],[7,16],[-31,33]],[[-5,5],[16,30],[-21,24]]
    ]:tender?[
      [[-13,13],[-9,17],[-98.15,98.15]],[[-13,13],[17,34],[-62,66]],[[-9,9],[34,50],[-48,30]]
    ]:kresta?[
      [[-9,9],[-7,10],[-80,80]],[[-9,9],[10,18],[-48,43]],[[-8,8],[18,42],[-20,22]]
    ]:guided?[
      [[-9,9],[-7,10],[-84,84]],[[-9,9],[10,18],[-36,42]],[[-7,7],[18,41],[-19,30]]
    ]:sonar?[
      [[-8,8],[-7,9],ship?[-72,72]:[-57,57]],[[-8,8],[9,16],[-32,34]],[[-6,6],[16,36],[-18,24]]
    ]:coastal?[
      [[-5.4,5.4],[-4,6],[-42,42]],[[-5,5],[6,13],[-17,19]],[[-4,4],[13,25],[-11,10]]
    ]:royal?[
      [[-9,9],[-7,9],[-78,78]],[[-9,9],[9,18],[-37,37]],[[-7,7],[18,36],[-20,20]]
    ]:steam?[
      [[-7,7],[-6,9],[-67,67]],[[-7,7],[9,17],[-35,33]],[[-7,7],[17,41],[-24,7]]
    ]:[
      [[-7,7],[-5,8],[-64,64]],[[-6,6],[8,16],[-23,26]],[[-5,5],[15,33],[-9,9]]
    ])for(const x of xs)for(const y of ys)for(const z of zs){
      const p=new T.Vector3(x,y,z).sub(controls.target)
      const extent=Math.max(Math.abs(p.dot(right))/camera.aspect,Math.abs(p.dot(up)))
      distance=Math.max(distance,p.dot(back)+1.08*extent/slope)
    }
    back.multiplyScalar(distance)
  }else back.multiplyScalar(Math.max(1,1.42/camera.aspect))
  camera.position.copy(controls.target).add(back)
  controls.update()
  dirty=true
  for(const b of $('angles').children)b.setAttribute('aria-pressed',b.value===name)
}
for(const name of Object.keys(poses)){
  const b=document.createElement('button')
  b.value=b.textContent=name
  b.onclick=()=>preset(name)
  $('angles').append(b)
}
function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage')
  renderer.setSize(w,h)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  preset(selected)
}
new ResizeObserver(resize).observe($('stage'))
resize()

async function load(id){
  const raw=atob($(id).textContent),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  $(id).remove()
  const g=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const clip=g.animations[0]
  if(!clip?.duration)throw Error('Missing animation for '+id)
  g.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  const mixer=new T.AnimationMixer(g.scene)
  mixer.clipAction(clip).play()
  return {model:g.scene,mixer,duration:clip.duration}
}
function inspect(ships){
  const seek=$('seek'),play=$('play')
  let current,t=0,last=performance.now()
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
  function setPlaying(value){
    playing=value
    play.textContent=playing?'Pause':'Play'
    last=performance.now()
    dirty=true
  }
  function select(i){
    // Keep relative clip position and retarget ship-specific presets.
    if(current){
      scene.remove(current.model)
      t=t/current.duration*ships[i].duration
    }
    current=ships[i]
    // The comparison pairs share dimensions. Preserve even a
    // hand-rotated orbit so a switch only changes the visible geometry.
    if(!cgnPair)ship=i
    if(cgn){
      const labels=ship===0?
        {'Port Phalanx':'Phalanx aft','Starboard Phalanx':'Phalanx forward','Forward SAM':'Bow Mk 10','Aft SAM':'Upper Mk 10','Forward gun':'Port 5-inch','Aft gun':'Starboard 5-inch'}:
        ship===1?{'Forward SAM':'Forward Mk 13','Aft SAM':'Aft Mk 13'}:
        {'Forward SAM':'Forward Mk 26','Aft SAM':'Aft Mk 26',ASROC:'Harpoon'}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }else if(flattops||auxiliaries){
      const labels=auxiliaries?
        ship?{Main:'Bow 40 mm'}:{Main:'Stern 5-inch',Mast:'Funnel'}:
        ship?{Main:'Stern 5-inch'}:{Main:'Twin 5-inch',Mast:'Mast & stack'}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }else if(pacific){
      const labels=ship?
        {'Deck gun':'14 cm aft',Tower:'Catapult','Forward AA':'Hangar','Aft AA':'Twin 25 mm'}:
        {'Deck gun':'4-inch bow','Forward AA':'Forward 20 mm','Aft AA':'Aft 20 mm'}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }else if(boats){
      const labels=ship?{'Upper AA':'Basket','Lower AA':'Ensign'}:{}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }
    if(convoy){
      const labels=ship?{'Port lamp':'Searchlight','Starboard lamp':'Gun 2','Pom-pom':'Gun 3','After deck':'Gun 4',Ensign:'Naval cross'}:{}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }
    if(wartime){
      // Keep each angle selected across the change from four gun mounts to two.
      const labels=ship?{'B gun':'Bridge','X gun':'Waist'}:{'Forward gun':'A gun','Aft gun':'Y gun'}
      for(const b of $('angles').children)b.textContent=labels[b.value]||b.value
    }
    if(!cgnPair&&!comparison&&!rommel&&(cgn||steam||royal||coastal||sonar||guided||kresta||tender||wartime||convoy||boats||flattops||auxiliaries||jets))preset(selected)
    scene.add(current.model)
    seek.max=current.duration
    Array.from($('ships').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    dirty=true
  }
  Array.from($('ships').children).forEach((b,i)=>{
    b.disabled=false
    b.onclick=()=>select(i)
  })
  select(0)
  setPlaying(playing)
  play.disabled=seek.disabled=false
  play.onclick=()=>setPlaying(!playing)
  seek.oninput=()=>{setPlaying(false);t=Number(seek.value)}
  $('status').hidden=true
  renderer.setAnimationLoop(now=>{
    if(!playing&&!dirty)return
    const {mixer,duration}=current
    if(playing)t=(t+Math.max(0,Math.min(.1,(now-last)/1000)))%duration
    last=now
    $('time').textContent=t.toFixed(2)+' / '+duration.toFixed(2)+' s'
    seek.value=t
    mixer.setTime(t)
    renderer.render(scene,camera)
    dirty=false
  })
}
Promise.all(${JSON.stringify(ids)}.map(load)).then(inspect).catch(e=>{$('status').textContent=e.message})
`},bundle:true,minify:true,write:false,format:'iife'})

await writeFile(output,`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Project Abyss · ${longbeach?'USS Long Beach · CGN-9':virginia?'USS Virginia · CGN-38':cgnPair?'USS California · CGN-36':trio?'Long Beach, California &amp; Virginia':gallery?'Kiev · 051':orlan?'Kirov · 092':drozd?'Vice-Admiral Drozd · 097':comparison?'Admiral Yumashev · 688':single?left+' '+leftId:left+' &amp; '+right}</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#e4ecef;background:#0b161d;font:14px system-ui;display:flex;flex-direction:column;height:100dvh}
header,footer{padding:14px 3vw;display:flex;align-items:center;gap:1.2em}
header{border-bottom:1px solid #31414c}
strong{font:600 13px monospace;letter-spacing:.14em;color:#e8b96d}
#ships{display:flex;padding:0}
#ships button{font:18px Georgia}
#ships span{font:12px monospace;letter-spacing:.05em;margin-left:6px}
small{margin-left:auto;color:#b4c8d2}
main{flex:1;min-height:130px;position:relative;background:radial-gradient(ellipse at 50% 43%,${cruiser||tender||boats||largeShips?'#758c96,#405765 62%,#192c38':'#485a65,#1c2b36 62%,#101e27'})}
canvas{display:block;position:absolute;inset:0}
#status{position:absolute;z-index:1;left:5%;top:5%}
nav{display:flex;justify-content:center;flex-wrap:wrap;padding:12px 2vw 0;gap:6px}
button{color:inherit;border:1px solid #41535d;border-radius:4px;background:#162832;padding:10px 13px;cursor:pointer}
button[aria-pressed=true]{color:#111c24;background:#e8b96d}
button:hover{border-color:#e8b96d}
#play{width:74px}
input{flex:1;min-width:30px;accent-color:#e8b96d;cursor:pointer;height:32px}
output{font:13px monospace;min-width:15ch;text-align:right}
@media(max-width:1030px),(max-height:500px){
small{display:none}button{padding:9px 8px}strong{font-size:10px}
header,footer{gap:8px;padding:6px 3vw}nav{padding-top:6px;gap:4px}
output{font-size:11px}}
@media(max-height:500px){nav{flex-wrap:nowrap;overflow-x:auto;justify-content:start}button{white-space:nowrap}}
@media(max-width:560px){
header strong{display:none}
header,#ships{justify-content:center;width:100%}
#ships button{font-size:16px;flex:1}
#ships span{display:block;margin:3px 0 0;font-size:11px}}
${cgn?`@media(max-width:1180px){small{display:none}}
@media(max-width:760px){
header strong{display:none}
header,#ships{width:100%}
#ships button{font-size:15px;flex:1;padding:7px 3px}
#ships span{display:block;margin:3px 0 0;font-size:11px}
#angles button{font-size:12px;padding:7px 6px}}`:''}
</style>
<header><strong>ABYSS　/　${longbeach?'1989':jetCarriers||kirov||kynda||comparison||rommel||cgnPair?'1987':pacific||largeShips?'1944':wartime||convoy||boats?'1943':'1980s'}</strong>
<nav id="ships" aria-label="${auxiliaries?'Auxiliary':flattops||jetCarriers?'Carrier':boats?'Submarine':tender?'Tender':cruiser?'Cruiser':'Escort'}">
<button disabled aria-pressed="true">${left} <span>${leftId}</span></button>
${single?'':`<button disabled aria-pressed="false">${right} <span>${rightId}</span></button>`}
${trio?'<button disabled aria-pressed="false">USS Virginia <span>CGN-38</span></button>':''}
</nav>
<small>Drag to orbit　 /　 Scroll to zoom　 /　 Right drag to pan</small></header>
<main id="stage"><span id="status" role="status">Loading ${trio?'three cruisers':single?left:'both '+(auxiliaries?'auxiliaries':flattops||jetCarriers?'carriers':boats?'submarines':tender?'tenders':cruiser?'cruisers':'escorts')}…</span></main>
<nav id="angles" aria-label="Camera"></nav>
<footer><button disabled id="play">Pause</button><input aria-label="Clip time in seconds" type="range" disabled id="seek" min="0" step=".01" value="0"><output id="time"></output></footer>
${ids.map((id,i)=>`<script type="application/octet-stream" id="${id}">${data[i]}</script>`).join('\n')}
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>
<pre hidden>${license}</pre></html>`)
