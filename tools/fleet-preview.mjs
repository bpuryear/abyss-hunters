// #215. Build a disposable playback tree from reviewed commits, even in a
// sparse checkout. Do not replace a live register or update any Git refs.
import assert from 'node:assert/strict'
import {seatBearings} from './fleet-bearings.mjs'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,realpathSync,symlinkSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'

const base='ccf691b8d9986c62f162d22b08ec92826139f268'
const cruiser='6cf08418fa6905d44b178fa391b198ed1b0206da' // #218 → #405
const wave='5f49fcc1bb360f8f55048fa2d2505d3af689684e' // #406 → #410 → #412 → #414 → #415 → #417 → #418 → #419 → #420 → #422 → #423 → #424 → #426 → #428 → #430
const north='0e43e600c9227d6240ea4fa3703290cdba21cc87' // #393
const channel='0a05159a917423b9ab23e9279562e7bf6c11c77f' // #394 → #396 → #398
const escort='66e9e613db6d3035fcd76f9c576b7c6c528af06e' // #407 → #408 → Perry upper yard
const rebuild=process.argv[3]==='--blender'
assert(process.argv.length===(rebuild?4:3),'node tools/fleet-preview.mjs NEW_DIRECTORY [--blender]')
const out=resolve(process.argv[2])
const modules=realpathSync('node_modules')
const git=(...args)=>execFileSync('git',args,{maxBuffer:96*1024*1024})
const read=(ref,path)=>git('show',ref+':'+path).toString()
const write=(path,text)=>writeFileSync(join(out,path),text)
const extract=(cwd,ref,...paths)=>execFileSync('tar',['-xf','-'],{cwd,input:git('archive',ref,...paths)})
const archive=(...args)=>extract(out,...args)
function apply(input){
  execFileSync('git',['apply','--no-index','-C1','-'],{cwd:out,input})
}
function patch(ref,...paths){
  let input=git('diff','-U1',base+'...'+ref,'--',...paths).toString()
  // #401 now owns a third photo subject. Keep the live flight camera's
  // label, preset, cache key and aim while grafting the deck preset.
  if(ref===wave)input=input
    .replaceAll(/^(\+|-)  \$\('subject'\).textContent=subjectName/gm,"$1  $('subject').textContent=flightCamera?'Helicopter':subjectName")
    .replace('     focusId=subjects[(subjects.indexOf(focusId)+1)%subjects.length]','     flightCamera=false')
    .replaceAll('!focusId&&s.battle?.bluewater','!flightCamera&&!focusId&&s.battle?.bluewater')
    .replaceAll('const key=[eco,bed','const key=[year,travel,scope?.yaw,scope?.stabilize,zoom,depth,s.x,s.y,s.heading,s.storm,watchingFlight,b?.flight?.phase,eco,bed')
    .replace('if(inWake||group)camera','if(inWake||group||watchingFlight)camera')
  apply(input)
}

// Replace whole records, checking every unchanged hull. Both rotational
// rigs own animateDeck, so an ambiguous record must fail before playback.
const register=ref=>JSON.parse(read(ref,'models/naval.json'))
// The tenders share the escort scanner animator without any preceding gun ranges.
assert.equal(read(wave,'models/deck-batteries.js'),read(escort,'models/deck-batteries.js')
  .replace('mounts[0].range','(mounts[0]??scanners[0]).range'))
for(const path of ['models/deck-batteries.js','tools/pack-mesh.mjs','tools/eastern-parity.mjs',
  'tools/atlantic12/tools/batteries/rig.py'])assert.equal(read(cruiser,path),read(channel,path),path)
const original=register(base),fleet=register(wave)
assert.equal(Object.keys(original).length,38)
assert.equal(Object.keys(fleet).length,63)
for(const [id,hull] of Object.entries(original)){
  if(id==='emory'||id==='yellowstone'){
    const tender=fleet[id]
    assert(tender.pin&&tender.scanners?.length===1&&!tender.batteries,id)
  }else if(['tribal','river','flower','z36','viic','tclass','gato','b1','essex','casablanca'].includes(id)){
    const ship=fleet[id]
    assert(ship.pin&&ship.batteries?.length===({tribal:7,river:5,flower:6,z36:7,viic:3,tclass:1,gato:3,b1:2,essex:16,casablanca:5})[id],id)
  }else assert.deepEqual(fleet[id],hull,id)
}
for(const [ref,field,count] of [[north,'screws',4],[escort,'batteries',7]]){
  const incoming=register(ref)
  assert.deepEqual(Object.keys(incoming),Object.keys(original))
  let replaced=0
  for(const [id,hull] of Object.entries(incoming)){
    if(!hull[field])assert.deepEqual(hull,original[id],id)
    else{
      assert.deepEqual(fleet[id],original[id],id)
      fleet[id]=hull
      replaced++
    }
  }
  assert.equal(replaced,count)
}
for(const [id,hull] of Object.entries(fleet))
  assert(!(hull.screws&&hull.batteries),id)

mkdirSync(out)
archive(base,...git('ls-tree','--name-only','-z',base).toString().split('\0').filter(path=>path&&path!=='docs'))
// Historical saves consumed by the full Node suite on this base.
archive(base,...[
  'core85/checkpoint85*.txt','core86/hold.txt','core97/wait.txt','core99/*99.txt',
  'captain-credit/report.json','core122/queue/queue.json','core197/trips.json',
  'core199/journeys.json','incoming-watch/evade-after.json','incoming-watch/close.json','morrow-history/report.json',
  'faslane-overrun/sailed.json','faslane-stand-down/empty*.json','faslane-service/*.json',
  'sable-next-hunt/empty.json','sable-next-hunt/empty-reverse.json',
  'morrow-passage/comparison.json','morrow-survey/report.json','port-relief/legacy.json',
  'recorder-recovery/legacy.json','recorder-recovery/reid.json','second-patrol/m.json',
  'service-ledger/report.json','late-return/report.json','lost-command/report.json'
].map(file=>'docs/evidence/'+file))
symlinkSync(modules,join(out,'node_modules'),'dir')
patch(wave,'index.html','main.js','ocean.js','weathering.js','naval-register.js',
  'naval-register.test.js','four-eras-reload.test.js','models/pennant.js','models/pennant.json',
  'models/ensign.js','models/packed.js','cg47.test.js','cvn68.test.js','white-ensign.test.js','soviet-ensign.test.js')
// Ugra's corrected length also changes the register and scheduler.
// Keep its original crossing interval so old patrols resume intact.
patch(escort,'naval-register.js','naval-register.test.js','traffic.js')
patch(north,'models/transit-screws.js','northern-four.test.js','tools/check-naval.mjs')
patch(escort,'eastern-batteries.test.js','us-batteries.test.js','fleet-bearings.test.js')
archive(wave,'models/deck-batteries.js','tools/pack-mesh.mjs')

// Retain the northern shader and optional selective packer. Insert the
// other two hooks at their original call sites without copying rig logic.
const naval='models/naval.js',packer='tools/pack-naval.mjs'
const cloth=read(wave,naval),deck=read(escort,naval)
function block(src,start,end){
  const i=src.indexOf(start),j=src.indexOf(end,i+start.length)
  assert(i>=0&&j>i,start)
  return src.slice(i,j)
}
const screw=read(north,naval)
write(naval,block(cloth,'import {pennant}','import *')+
  block(deck,'import {deckBatteries}','import {gunzipSync}')+
  screw.replace('// Build',block(cloth,'export const pennantPin','// Build')+'// Build')
    .replace('  root.add(',block(cloth,'  if(asset.batteries','  root.add(')+'  root.add(')
    .replace(block(screw,'  root.userData.detail=','  return root'),
      block(cloth,'  const british=','  return root')))
// Nimitz keeps complete mount groups at 650–900 m. The escorts keep
// the scanner lattice and the submarines keep their complete screws.
const carrier=read(wave,packer),radar=read(escort,packer),subs=read(north,packer)
const pin=block(carrier,'  if(flaggedHulls.includes','  entries[unit.model]=')
const cutoff=block(carrier,'  const carrier=','  const large=')+
  block(radar,'  // Keep the fine lattice','  const large=')
    .replace('JSON.parse(mesh.userData.batteries)','JSON.parse(mesh.userData.batteries??"[]")')
const retain=block(subs,'    const rotor=','    const batch=')+
  block(carrier,'    // Keep all six','    const batch=')+
  block(radar,'    const scanner=','    const batch=')
write(packer,subs.replace('{navalRegister}','{navalRegister,flaggedHulls}')
  .replace(block(subs,'  const cutoff=','  const large='),cutoff)
  .replace(block(subs,'    const rotor=','    const batch='),retain)
  .replace('>cutoff?large:small','>limit?large:small')
  .replace('const batch=rotor||','const batch=rotor||keep||antenna||scanner||')
  .replace('  entries[unit.model]=',pin+'  entries[unit.model]='))
// The animator and the index order for the near and distant views are
// independent. Apply the same final index pass to the source records and
// to fresh exports. The second route must reproduce the first byte for byte.
for(const hull of Object.values(fleet))seatBearings(hull)
write('models/naval.json',JSON.stringify(fleet,null,1)+'\n')
write('tools/fleet-bearings.mjs',readFileSync(new URL('./fleet-bearings.mjs',import.meta.url)))
const packSource=readFileSync(join(out,packer),'utf8')
write(packer,"import {seatBearings} from './fleet-bearings.mjs'\n"+packSource.replace(
  "writeFileSync('models/naval.json'", "for(const hull of Object.values(entries))seatBearings(hull)\nwriteFileSync('models/naval.json'"))
if(rebuild){
  // Each Blender entry point needs its own revision of the US drawing
  // helpers. The wave script accepts smooth faces, the escorts tag rigs.
  const dest=join(out,'exports')
  mkdirSync(dest)
  function author(rev,folder,files){
    const cwd=join(out,folder)
    mkdirSync(cwd)
    extract(cwd,rev,'tools/atlantic12/tools','tools/eras',...(rev===wave?['tools/wave2','models/ensign.js']:[]))
    if(rev===escort)extract(cwd,rev,'tools/us-clearance.py','tools/eastern-clearance.py')
    for(const [file,...extra] of files)execFileSync('blender',['-b','--factory-startup','-t','2',
      '--python-exit-code','1','-P',join(cwd,'tools',file+'.py'),'--',dest,
      ...extra],{cwd,stdio:'inherit'})
  }
  author(wave,'wave',[
    ['wave2/decks'],['wave2/cruisers'],['wave2/northern'],['wave2/escorts'],
    ['wave2/inshore'],['eras/tenders','emory','yellowstone'],['eras/oceanescorts'],['wave2/boats43'],['wave2/carriers44'],
    ['wave2/cg47-clearance','essex','casablanca','gato','b1','viic','tclass','flower','z36','tribal','river','ticonderoga','nimitz','brooke','garcia','kidd','adams','knox','type21','bristol','grisha','petya','leander','kashin','belknap','leahy','kresta1','kresta2'],
    ['wave2/animate',join(dest,'animated')]
  ])
  author(north,'north',[['eras/iceboats']])
  author(escort,'escort',[
    ...['east','us','uk'].map(f=>['atlantic12/tools/'+f+'_escorts']),
    ['eras/ugra'],['eastern-clearance'],['us-clearance','perry','spruance','type42','type22','ugra']
  ])
  archive(wave,'tools/wave2/check.mjs')
  archive(north,'tools/northern-parity.mjs')
  archive(escort,'tools/eastern-parity.mjs')
  const node=(...args)=>execFileSync(process.execPath,args,{cwd:out,stdio:'inherit'})
  const ids=field=>Object.keys(fleet).filter(id=>fleet[id][field])
  const packed=readFileSync(join(out,'models/naval.json'))
  node(packer,dest,...new Set([...ids('pin'),...ids('screws'),...ids('batteries')]))
  assert(packed.equals(readFileSync(join(out,'models/naval.json'))),'repacked hulls differ')
  assert(readFileSync(join(out,'models/pennant.json')).equals(readFileSync(join(dest,'animated/pennant.json'))))
  execFileSync('blender',['-b','--factory-startup','-t','2','--python-exit-code','1',
    '-P',resolve('tools/fleet-contact.py'),'--',join(out,'models/naval.json')],{stdio:'inherit'})
  node('tools/wave2/check.mjs',join(dest,'animated'))
  node('tools/northern-parity.mjs',dest)
  node('tools/eastern-parity.mjs',dest,...ids('batteries'))
}
console.log('Fleet review',base,out)
