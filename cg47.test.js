import test from 'node:test'
import assert from 'node:assert/strict'
import {navalModel,pennantPin} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const [model,label,count] of [['longbeach','CGN-9',6],['california','CGN-36',6],['virginia','CGN-38',6],['kynda','179',9],['kirov','092',10],['kiev','051',12],['forrestal','CV-59',6],['kittyhawk','CV-63',6],['cimarron','AO-59',13],['lst','LST-340',10],['essex','CV-12',16],['casablanca','CVE-55',5],['gato','SS-264',3],['b1','I-36',2],['viic','U-569',3],['tclass','P317',1],['flower','K166',6],['z36','Z25',7],['tribal','Tribal',7],['river','River',5],['kresta1','097',8],['kresta2','688',8],['ticonderoga','CG-47',4],['brooke','FFG-1',2],['garcia','FF-1040',2],['kidd','DDG-993',6],['rommel','D187',3],['adams','DDG-2',3],['knox','FF-1052',2],['type21','F169',4],['bristol','D23',6],['grisha','MPK-143',3],['petya','SKR-87',2],['leander','F72',4],['kashin','717',4],['belknap','CG-26',4],['leahy','CG-16',4]]){
const unit={model}
const {batteries,distant}=hulls[model]

test(label+' trains and elevates all mounts without moving the hull',()=>{
  const root=navalModel(unit)
  const g=root.children[0].geometry
  const {position,normal}=g.attributes
  const pose=t=>root.userData.animateDeck(t,8,0,true,0)
  const snapshot=()=>[position.array.slice(),normal.array.slice()]
  const rest=snapshot()
  assert.equal(batteries.length,count)
  pose(3)
  const moving=snapshot()
  let last=0
  for(const {range:[start,barrel,end]} of batteries){
    assert.ok(last<=start&&start<barrel&&barrel<end&&end<=position.count)
    for(const [i,before] of rest.entries()){
      const after=moving[i]
      assert.deepEqual(after.subarray(last*3,start*3),before.subarray(last*3,start*3))
      assert.notDeepEqual(after.subarray(start*3,barrel*3),before.subarray(start*3,barrel*3))
    }
    const pitched=rest[0].subarray(barrel*3,end*3).some((v,i)=>
      i%3===1&&Math.abs(v-moving[0][barrel*3+i])>.05)
    assert.ok(pitched,'elevation changes at vertex range '+barrel+'–'+end)
    assert.ok(g.index.array.some(v=>v>=barrel&&v<end))
    last=end
  }
  for(const {range:[begin,end]} of hulls[model].scanners??[]){
    assert.equal(begin,last)
    assert.notDeepEqual(rest[0].subarray(3*begin,3*end),moving[0].subarray(3*begin,3*end))
    last=end
  }
  const lift=hulls[model].lift
  if(lift){
    assert.deepEqual(lift.range,[last,position.count])
    assert.deepEqual(rest[1].subarray(last*3),moving[1].subarray(last*3))
    assert.notDeepEqual(rest[0].subarray(last*3),moving[0].subarray(last*3))
  }else assert.equal(last,position.count)
  const versions=[position.version,normal.version]
  pose(3)
  assert.deepEqual([position.version,normal.version],versions)
  pose(1.21)
  const early=snapshot()
  pose(11.67)
  pose(1.21)
  assert.deepEqual(snapshot(),early)
  pose(15)
  assert.deepEqual(snapshot(),moving)
  pose(12)
  assert.deepEqual(snapshot(),rest)
})

test(label+' pennant detail and deck motion switch independently on the same ship',()=>{
  const root=navalModel(unit)
  const {animateDeck,detail,animate}=root.userData
  const [ship,flag]=root.children
  const g=ship.geometry,p=g.attributes.position,cloth=flag.geometry.attributes.position
  const rest=p.array.slice(),still=cloth.array.slice()
  function frame(time,near,full,loss=0){
    animateDeck(time,8,0,near,loss)
    detail(full)
    animate(time)
    assert.equal(root.children.filter(o=>o.visible).length,full?2:1)
    assert.equal(g.drawRange.count,full?g.index.count:3*distant)
    assert.deepEqual(flag.position.toArray(),pennantPin(unit).slice(0,3))
    for(let i=0;i<30;i+=6)assert.deepEqual(cloth.array.slice(i,i+3),still.slice(i,i+3))
  }
  frame(3,true,true)
  const flying=cloth.array.slice(),moving=p.array.slice(),version=cloth.version
  assert.notDeepEqual(flying,still)
  assert.notDeepEqual(moving,rest)
  frame(3,true,true)
  const deckVersion=p.version
  frame(3,true,false)
  assert.equal(p.version,deckVersion)
  frame(4,true,false) // High, 650–900 m
  assert.equal(cloth.version,version)
  assert.notDeepEqual(p.array,rest)
  frame(4,false,false)
  assert.deepEqual(p.array,rest)
  assert.equal(cloth.version,version)
  frame(4,false,true) // focused Economy
  assert.deepEqual(cloth.array,still)
  assert.deepEqual(p.array,rest)
  frame(3,true,true)
  assert.deepEqual(p.array,moving)
  assert.deepEqual(cloth.array,flying)
  frame(3,true,true,1)
  assert.deepEqual(p.array,rest)
  assert.deepEqual(cloth.array,flying)
})
}

for(const [model,axes] of [
  ['longbeach',[0,0,-1,1,0,0]],['california',[0,0,0,0,-1,1]],['virginia',[0,0,0,0,-1,1]],
  ['kynda',[0,0,0,0,0,-1,-1,1,1]],
  ['kirov',[0,0,-1,-1,-1,-1,1,1,1,1]],
  ['kiev',[0,0,1,0,-1,-1,-1,-1,1,1,1,1]],
  ['forrestal',[1,-1,1,-1,-1,1]],['kittyhawk',[1,-1,1,-1,1,-1]],
  ['cimarron',[0,0,0,-1,-1,-1,-1,0,0,1,1,1,1]],
  ['lst',[0,0,-1,-1,-1,-1,1,1,1,1]],
  ['essex',[0,0,0,0,-1,-1,-1,-1,-1,1,-1,1,1,1,1,1]],['casablanca',[0,-1,-1,1,1]],
  ['gato',[0,0,0]],['b1',[0,0]],
  ['viic',[0,0,0]],['tclass',[0]],
  ['flower',[0,-1,1,0,-1,1]],['z36',[0,0,0,0,-1,1,0]],
  ['tribal',[0,0,0,0,-1,1,0]],['river',[0,0,-1,1,0]],
  ['rommel',[0,0,0]],['kidd',[0,0,0,0,1,-1]],['type21',[0,0,-1,1]],['bristol',[0,0,-1,1,-1,1]],
  ['grisha',[0,0,0]],['petya',[0,0]],['leander',[0,0,-1,1]],['kashin',[0,0,0,0]],
  ['kresta1',[0,0,-1,1,-1,-1,1,1]],['kresta2',[0,0,-1,1,-1,-1,1,1]],
  ['belknap',[0,0,-1,1]],['leahy',[0,0,-1,1]]
])test(model+' retains all stations in the middle distance band',()=>{
  const root=navalModel({model})
  const {batteries}=hulls[model]
  root.userData.detail(false)
  const {geometry:g,material}=root.children[0]
  assert.ok(g.index.array instanceof (hulls[model].vertices>65535?Uint32Array:Uint16Array))
  assert.equal(material.defines.ABYSS_ATLANTIC,1)
  assert.deepEqual(batteries.map(b=>b.side??0),axes)
  const visible=g.index.array.subarray(0,g.drawRange.count)
  for(const {range:[first,pivot,end],side,base} of batteries){
    if(model==='kiev'&&!side&&base[0])assert.equal(base[0],9)
    else if(model==='essex'&&!side)assert.equal(base[0],15)
    else if(model==='cimarron'&&!side&&base[0])assert.ok([4,6].includes(Math.abs(base[0])))
    else assert.equal(Math.sign(base[0]),side??0)
    assert.ok(visible.some(i=>i>=first&&i<pivot))
    assert.ok(visible.some(i=>i>=pivot&&i<end))
  }
})

for(const [model,label,marks] of [
  // Each white cell of the 59 and each stroke of the 340 is a quad.
  // Bounds in metres along the bow and above the waterline, then quad count.
  ['cimarron','AO-59',[[66,69,5,7,23]]],
  ['lst','LST-340',[[31,36.85,3,6.5,11],[36.85,39,4,5.5,11]]]
])test(label+' retains all bow numerals on both sides at reduced detail',()=>{
  const root=navalModel({model})
  root.userData.detail(false)
  const {index,drawRange,attributes:{position:p,color}}=root.children[0].geometry
  for(const side of [-1,1]){
    for(const [lo,hi,bottom,top,quads] of marks){
      let corners=0
      for(const i of index.array.subarray(0,drawRange.count)){
        if(color.getX(i)<.8||side*p.getX(i)<6)continue
        const forward=-p.getZ(i),height=p.getY(i)
        if(forward>lo&&forward<hi&&height>bottom&&height<top)corners++
      }
      assert.equal(corners,6*quads,`side ${side}, bow stations ${lo}–${hi}`)
    }
  }
})

test('LST-340 keeps the forward fixed ring under the turning platform at reduced detail',()=>{
  const root=navalModel({model:'lst'})
  root.userData.detail(false)
  const {index,drawRange,attributes:{position:p}}=root.children[0].geometry
  const {range:[first],base:[x,y,z]}=hulls.lst.batteries[0]
  const rim=new Set()
  for(const i of index.array.subarray(0,drawRange.count)){
    if(i>=first||Math.abs(p.getY(i)-y-.276)>.001)continue
    const dx=p.getX(i)-x,dz=p.getZ(i)-z
    if(Math.abs(Math.hypot(dx,dz)-.64*.89)<.001)
      rim.add([dx,dz].map(v=>Math.round(v*1000)).join())
  }
  assert.equal(rim.size,12)
})

test('LST-340 presents the six canvas roofs to the camera from above',()=>{
  const {geometry:g}=navalModel({model:'lst'}).children[0]
  const {position:p,normal:n}=g.attributes
  const deck=5.25
  const beds=[[-3.02,-11.55],[-3.02,3.23],[-3.02,10.61],[3.02,-11.55],[3.02,-4.17],[3.02,3.23]]
  // The narrow strip along the crown has ten spans per truck.
  for(const [x,y] of beds){
    let faces=0
    for(let j=0;j<g.index.count;j+=3){
      const tri=g.index.array.subarray(j,j+3)
      if(!tri.every(i=>Math.abs(p.getX(i)-x)<.45&&Math.abs(-p.getZ(i)-y+1.335)<2.03&&
          p.getY(i)>deck+2.79&&p.getY(i)<deck+2.88))continue
      assert.ok(tri.every(i=>n.getY(i)>.95))
      faces++
    }
    assert.equal(faces,20)
  }
})

for(const [model,mark,min,max,low,high,width,count] of [
  ['longbeach','9',85,91,4.6,7.95,4,22],
  ['california','36',69.5,75.5,3.85,7.25,3,44],
  ['virginia','38',68,74,4.25,7.6,3,52],
  ['kiev','051',57,69,3,9,10,186],
  ['kynda','179',13,21,1.1,4.8,6,112],
  ['kirov','092',68,82,2.6,8.1,7,234]
])test(model+' preserves both painted '+mark+'s across the hull knuckle in the reduced draw',()=>{
  const root=navalModel({model})
  const {geometry:g}=root.children[0]
  const {position:p,color:c}=g.attributes
  for(const full of [true,false]){
    root.userData.detail(full)
    for(const side of [-1,1]){
      const strokes=[],shell=[]
      for(let i=0;i<g.drawRange.count;i+=3){
        const a=g.index.array[i],b=g.index.array[i+1],d=g.index.array[i+2]
        if(p.getX(a)*side<width)continue
        const tri=[a,b,d]
        if(tri.every(j=>p.getZ(j)<-min&&p.getZ(j)>-max&&p.getY(j)>low&&p.getY(j)<high&&c.getX(j)>.7))
          strokes.push(tri)
        else if(tri.some(j=>p.getZ(j)<-min)&&tri.some(j=>p.getZ(j)>-max)&&tri.some(j=>p.getY(j)<high))
          shell.push(tri)
      }
      assert.equal(strokes.length,count,JSON.stringify({side,full,n:strokes.length}))
      // Interpolate the hull at each painted triangle's centre. Projecting
      // only the ends of a long stroke can bury its middle in the plating.
      for(const tri of strokes){
        const mean=f=>tri.reduce((v,j)=>v+f.call(p,j)/3,0)
        const x=mean(p.getX),y=mean(p.getY),z=mean(p.getZ)
        const area=(a,b)=>(p.getY(a)-y)*(p.getZ(b)-z)-(p.getZ(a)-z)*(p.getY(b)-y)
        let surface=-Infinity
        for(const [a,b,d] of shell){
          const u=area(b,d),v=area(d,a),w=area(a,b),sum=u+v+w
          if(!sum||Math.min(u/sum,v/sum,w/sum)<0)continue
          surface=Math.max(surface,side*(u*p.getX(a)+v*p.getX(b)+w*p.getX(d))/sum)
        }
        assert.ok(side*x-surface>.01&&side*x-surface<.15,'exposed paint '+[x,y,z,surface])
      }
    }
  }
})

test('Long Beach keeps both Mk 10 top rings under their rotating heads at reduced detail',()=>{
  const root=navalModel({model:'longbeach'})
  root.userData.detail(false)
  const {index,drawRange,attributes:{position:p}}=root.children[0].geometry
  for(const {base:[,h,z],range:[first]} of hulls.longbeach.batteries.slice(0,2)){
    const rim=new Set()
    for(const i of index.array.subarray(0,drawRange.count)){
      if(i>=first||Math.abs(p.getY(i)-h-2.307)>.001)continue
      const x=p.getX(i),dz=p.getZ(i)-z
      if(Math.abs(Math.hypot(x,dz)-1.046)<.001)
        rim.add([x,dz].map(v=>Math.round(v*1000)).join())
    }
    assert.equal(rim.size,28)
  }
})

test('surface paint does not blacken Virginia’s starboard flare at frame 0.66',()=>{
  const {geometry:g}=navalModel({model:'virginia'}).children[0]
  const {position:p,color:c,normal:n}=g.attributes
  const reds=[]
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getX(i)-7.80)<.01&&Math.abs(p.getY(i)-6.83)<.01&&
       Math.abs(p.getZ(i)+58.69)<.01&&n.getX(i)>.9&&n.getY(i)<-.15)
      reds.push(c.getX(i))
  }
  assert.equal(reds.length,2)
  assert.ok(Math.min(...reds)>.12&&Math.abs(reds[0]-reds[1])<.06,reds.join(', '))
})

test('CGN safety lines clear the upper landing and both Virginia deckhouses',()=>{
  for(const [model,station,radius,clear] of [
    ['longbeach',1,5.82,y=>y>38.1],
    ['virginia',2,7.64,(y,x)=>y>20.86-Math.max(0,Math.abs(x)-2.1)*6.01/6.86],
    ['virginia',3,7.30,y=>y< -37.525]
  ]){
    const {attributes:{position:p,normal:n,color:c}}=navalModel({model}).children[0].geometry
    const {base:[,h,z]}=hulls[model].batteries[station]
    const angles=new Set()
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=-p.getZ(i),distance=Math.hypot(x,y+z)
      if(n.getY(i)<.98||Math.abs(p.getY(i)-h)>.45||c.getX(i)<1.4*c.getY(i))continue
      // Include the outer edge even if a refit changes the line width.
      if(Math.abs(distance-radius)>.25)continue
      assert.ok(clear(y,x),model+' paint at '+[x,y])
      angles.add(Math.round(Math.atan2(x,y+z)*100))
    }
    assert.ok(angles.size>=36,model+' missing arc at '+(-z))
  }
})

// The fixed cabinet comes before the rotating vertex group. A valid moving
// range alone can leave the entire housing suspended above the gallery.
for(const model of ['nimitz','forrestal','kittyhawk','kidd','belknap','leahy','longbeach','california','virginia']){
  test(model+' keeps the Phalanx cabinets and training rings at reduced detail',()=>{
    const root=navalModel({model})
    root.userData.detail(false)
    const g=root.children[0].geometry,p=g.attributes.position
    const kept=new Set(g.index.array.subarray(0,g.drawRange.count))
    const mounts=model==='longbeach'?hulls[model].batteries.slice(4):hulls[model].batteries.filter(m=>m.side&&m.joint[0]!==0)
    assert.equal(mounts.length,['nimitz','forrestal','kittyhawk'].includes(model)?3:2)
    for(const {base:[x,y,z],range:[first]} of mounts){
      const levels=[.09,.84,1.01],found=new Set()
      for(let i=0;i<first;i++){
        if(Math.abs(p.getX(i)-x)>1||Math.abs(p.getZ(i)-z)>1)continue
        const level=levels.find(h=>Math.abs(p.getY(i)-y-h)<.001)
        if(level===undefined)continue
        assert.ok(kept.has(i),model+' missing cabinet vertex at height '+level)
        found.add(level)
      }
      assert.equal(found.size,levels.length)
    }
  })
}
