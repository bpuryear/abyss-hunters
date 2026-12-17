// Run node tools/outfit-anchors.mjs after repacking the ships.
// All positions are metres in the local coordinates of the packed hull.
import {writeFileSync} from 'node:fs'
import {Box3,Triangle,Vector3} from 'three'
import {navalRegister} from '../naval-register.js'
import {navalModel} from '../models/naval.js'

// Reserve the swept bounds of each original deck part over one full loop.
function movingBounds(root){
  const mesh=root.getObjectByName('Working deck')
  const bones=mesh.skeleton.bones
  const local=bones.map(()=>new Box3())
  const swept=bones.map(()=>new Box3())
  const {position,skinIndex}=mesh.geometry.attributes
  const p=new Vector3()
  for(let i=0;i<position.count;i++){
    local[skinIndex.getX(i)].expandByPoint(p.fromBufferAttribute(position,i))
  }
  for(let frame=0;frame<96;frame++){
    root.userData.animate(frame/8)
    bones.forEach((bone,i)=>{
      bone.updateMatrix()
      swept[i].union(local[i].clone().applyMatrix4(bone.matrix))
    })
  }
  return swept.map(box=>box.expandByScalar(.2))
}

// The silhouettes are original game art. Larger ornaments only go on
// platforms with spare space around the existing base. Phase and cadence
// use the class ID to stay stable when the roster changes.
const families={
  merlin:'perry knox spruance ticonderoga belknap leahy california adams nimitz forrestal kittyhawk tarawa iwojima longbeach virginia kidd',
  kite:'sovremenny slava udaloy kiev kirov kresta2',
  skua:'kashin koni kresta1 kynda nanuchka',
  gannet:'suffren leygues tourville clemenceau jeanne estienne wielingen bremen hamburg',
  tern:'stockholm skram juel narvik descubierta',
  osprey:'pohjanmaa type42 type22 leander type21 bristol',
  fulmar:'iroquois annapolis stlaurent restigouche belo coutinho hvid garcia brooke',
  cormorant:'kortenaer tromp'
}

function locate(unit){
  const root=navalModel(unit)
  const moving=movingBounds(root)
  const hull=root.children[0].geometry
  hull.computeBoundingBox()
  const height=hull.boundingBox.max.y
  const point=i=>new Vector3().fromBufferAttribute(hull.attributes.position,hull.index.getX(i))
  const floors=new Map(),solids=[]
  for(let i=0;i<hull.index.count;i+=3){
    const t=new Triangle(point(i),point(i+1),point(i+2))
    const box=new Box3().setFromPoints([t.a,t.b,t.c])
    if(box.max.y<1)continue
    solids.push({box,t})
    if(box.min.y!==box.max.y)continue
    const y=box.max.y
    if(!floors.has(y))floors.set(y,{area:0,faces:[]})
    const floor=floors.get(y)
    floor.area+=t.getArea()
    floor.faces.push(t)
  }
  // Largest horizontal plane on carriers is the flight deck.
  const flight=unit.role==='Carrier'?[...floors].sort((a,b)=>b[1].area-a[1].area)[0][0]:0
  // The dark recessed floors inside these funnels also pass the flatness
  // check. Limit the search to the bridge roof and lower platforms.
  const roof={jeanne:24,tourville:17,leygues:16}[unit.model]??Infinity
  const sites=[]
  for(const [y,{faces,area}] of floors){
    if(y<flight+1||y>Math.min(height*.68,roof)||area<Math.min(21,unit.beam*.65))continue
    for(const face of faces){
      if(face.getArea()<.6)continue
      const box=new Box3().setFromPoints([face.a,face.b,face.c])
      for(let x=Math.ceil(box.min.x*2)/2;x<=box.max.x;x+=.5){
        for(let z=Math.ceil(box.min.z*2)/2;z<=box.max.z;z+=.5){
          if(!face.containsPoint(new Vector3(x,y,z)))continue
          const score=y+Math.abs(x)*.8-Math.abs(z)*.06+Math.min(area,80)*.05
          sites.push({x,y,z,score,faces})
        }
      }
    }
  }
  sites.sort((a,b)=>b.score-a.score)
  // Nanuchka's tall mast puts its clear foredeck below the usual cutoff.
  // The Perry reference puts the dome over the aft hangar. Knox has
  // a lower stern platform behind the landing markings. Require a clear,
  // fully supported centreline site rather than the highest bridge wing.
  const aft={perry:22.5,knox:54.5}[unit.model]
  const minimum=unit.model==='nanuchka'?3.89:height*.29
  function find(radius,foot,lamp){
    const p=new Vector3()
    for(const {x,y,z,faces} of sites){
      if(lamp){
        if(aft!==undefined ? x!==0||z!==aft : y<minimum)continue
        if(Math.hypot(x-lamp[0],z-lamp[2])<4)continue
      }
      if(!lamp&&Math.abs(x)<unit.beam*.14)continue
      const clear=new Box3(new Vector3(x-radius,y+.001,z-radius),new Vector3(x+radius,height+1,z+radius))
      if(!lamp){
        // Keep the space immediately in front of the lamp unobstructed.
        if(x>0)clear.max.x+=2
        else clear.min.x-=2
      }
      if(moving.some(box=>clear.intersectsBox(box)))continue
      // Require a clear column to the sky, even above the top of the prop.
      if(solids.some(({box,t})=>clear.intersectsBox(box)&&clear.intersectsTriangle(t)))continue
      let supported=true
      for(let i=0;i<24;i++){
        const angle=i*Math.PI/12
        p.set(x+foot*Math.cos(angle),y,z+foot*Math.sin(angle))
        if(!faces.some(t=>t.containsPoint(p))){supported=false;break}
      }
      if(supported)return [x,+y.toFixed(5),z]
    }
  }
  const lamp=find(1.05,.38)
  if(!lamp)throw Error('No lamp site on '+unit.model)
  const eligible=['stockholm','pohjanmaa'].includes(unit.model)||['Carrier','Escort','Destroyer','Cruiser','Frigate','Corvette'].includes(unit.role)
  const mount=eligible?find(({parchim:1.99,koni:1.99,slava:1.99,nanuchka:1.99,descubierta:1.89,belo:1.89})[unit.model]??1.65,1.55,lamp):undefined
  if(aft!==undefined&&!mount)throw Error('Missing aft platform on '+unit.model)
  // Art direction for the fictional deck scenes. Leave legacy paint on
  // older 1987 subjects and give the squarer superstructures a pale case.
  const modern=['perry','spruance','type42','type22','udaloy','sovremenny','nimitz',
    'kiev','kirov','ticonderoga','virginia','california','kidd','tarawa','whidbey',
    'narvik','nordkapp','kortenaer','bremen','suffren','iroquois','protecteur',
    'juel','wielingen','zuiderkruis','jeanne','tourville','leygues','durance','castle','hunt','hvid',
    'clemenceau','slava','estienne','descubierta','belo','coutinho','cacine','kaiser','nanuchka','tarantul','stenka',
    'parchim','kondor','piast','stockholm','norrkoping','helsinki','pohjanmaa','atle'].includes(unit.model)
  const lightMesh=unit.year===1917?'brass_lamp':unit.year<1950?'hood_lamp':modern?'box_lamp':undefined
  if(!mount)return {lamp,lightMesh}
  if(unit.year!==1987)return {lamp,mount,lightMesh,coverMesh:'canvas_pod'}
  const figure=Object.keys(families).find(key=>families[key].split(' ').includes(unit.model))
  if(!figure)throw Error('Choose a deck miniature for '+unit.model)
  const seed=[...unit.model].reduce((n,c)=>(31*n+c.charCodeAt(0))>>>0,0)
  const baseMesh=['gannet','osprey'].includes(figure)?'light_plinth':
    ['kite','skua'].includes(figure)?'skirt':figure==='merlin'?'locker':undefined
  return {lamp,mount,lightMesh,baseMesh,figure,beats:1+seed%3,offset:(seed%628)/100,weathered:true}
}

const anchors={}
for(const unit of navalRegister){
  if(unit.kind==='ship')anchors[unit.model]=locate(unit)
}
writeFileSync('models/anchors.json','{\n'+Object.entries(anchors).map(([id,sites])=>
  '  '+JSON.stringify(id)+': '+JSON.stringify(sites)).join(',\n')+'\n}\n')
