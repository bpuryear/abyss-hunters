import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {stationList} from './tools/wave2/fleet-stations.js'
import {mk26Mount,singleMount,singlebMount,akStations,twinStations,boforsStations,lampMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const entries=Object.entries(hulls).sort(([a],[b])=>a.localeCompare(b,'en'))
const catalogue=entries.map(([id,asset])=>[id,stationList(id,asset)])

// Build adds seven escort rigs as a set. Check their anchors separately
// so the 209 positions on the art branch keep their exact fingerprint.
const escorts=new Set(['perry','spruance','type22','type42','udaloy','sovremenny','ugra'])
const fingerprint=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex')

test('the reviewed labels stay on the same packed anchors in Blender order',()=>{
  const rows=catalogue.flatMap(([id,stations])=>stations.map(({name,part})=>[id,name,part.base??'lift']))
  const krestaGun=([id,name])=>['kresta1','kresta2'].includes(id)&&name==='AK-630'
  const manifest=rows.filter(row=>!escorts.has(row[0])&&!krestaGun(row)&&row[0]!=='rommel')
  assert.deepEqual(rows.filter(([id])=>id==='rommel'),[
    ['rommel','Mk 42',[0,5.96,-42.12]],['rommel','Mk 42',[0,8.1,33]],['rommel','Mk 13',[0,8.1,47]],
  ])
  assert.deepEqual(rows.filter(krestaGun).map(([id,,base])=>[id,...base.map(v=>+v.toFixed(3))]),[
    ['kresta1',-6.21,10.74,-8],['kresta1',-6.21,10.74,-12.44],
    ['kresta1',6.21,10.74,-8],['kresta1',6.21,10.74,-12.44],
    ['kresta2',-7.16,8.87,-1.7],['kresta2',-7.16,8.87,-6.67],
    ['kresta2',7.16,8.87,-1.7],['kresta2',7.16,8.87,-6.67],
  ])
  const additions=rows.filter(([id])=>escorts.has(id))
  if(additions.length){
    assert.equal(additions.length,35)
    assert.equal(fingerprint(additions),'6e27f3d3d868039ce3bb0c1cf7a1f29a27086b959d06a511b8571bd91459f141')
  }
  assert.equal(manifest.length,209)
  const names=new Set(manifest.map(row=>row[1]))
  assert.equal(names.size,46)
  assert.ok(!names.has('Station'))
  // Kiev bow positions 5–6 and 9–10 differ by beam. The island
  // and hull-side placements are independently checked in kiev-gallery.test.js.
  // Kirov’s four raised aft bases are pinned by kirov-after.test.js.
  assert.deepEqual(rows.filter(([id,name])=>id==='longbeach'&&name==='Phalanx').map(row=>row[2]),
    [[0,14.1,64.5],[0,19.03,57.8]])
  assert.equal(fingerprint(manifest),
    '8d37b063770acfefb3273427dda207278cbbb4097e3e46be96ca8eef23863e6b')
})

test('the game presets agree with the catalogue',()=>{
  for(const [id,stations] of catalogue){
    const byName=name=>stations.filter(item=>item.name===name).map(item=>item.part)
    assert.equal(byName('Mk 26').find(m=>m.base[2]<0),mk26Mount({model:id}),id)
    const singles=stations.filter(({name})=>name==='Mk 13'||name==='Mk 22')
    assert.equal(singles[0]?.part,singleMount({model:id}),id)
    assert.equal(singles[1]?.part,singlebMount({model:id}),id)
    // The combined escort rigs have Fleet Lab labels only. Their
    // positions do not opt them into the other ships' close cameras.
    if(escorts.has(id)){
      assert.equal(akStations(id),undefined,id)
      assert.equal(twinStations(id),undefined,id)
      continue
    }
    assert.deepEqual(byName('AK-630'),akStations(id)??[],id)
    assert.deepEqual(byName('AK-725'),twinStations(id)??[],id)
    assert.deepEqual(byName('40 mm Bofors'),boforsStations(id)??[],id)
    assert.equal(byName('Projector').at(-1),lampMount({model:id}),id)
    const labels=stations.map(item=>item.name)
    if(id==='nimitz')assert.deepEqual(labels,['Phalanx','Mk 29','Phalanx','Mk 29','Phalanx'])
    if(id==='flower')assert.deepEqual(labels.slice(-2),['Projector','Projector'])
    if(id==='grisha')assert.deepEqual(labels,['Osa-M','AK-725','AK-630'])
    if(id==='tribal')assert.deepEqual(labels.slice(0,4),['Twin 4.7″','Twin 4.7″','Twin 4″','Twin 4.7″'])
    if(id==='kynda')assert.deepEqual(labels.slice(0,3),['SM-70','SM-70','M-1 Volna'])
  }
})

test('a changed group count keeps every station selectable without stale names',()=>{
  const batteries=hulls.nimitz.batteries.slice(1)
  const items=stationList('nimitz',{batteries})
  assert.deepEqual(items.map(s=>s.part),batteries)
  assert.ok(items.every(s=>s.name==='Station'))
})
