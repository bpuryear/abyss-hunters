// #215. Build a disposable playback tree from reviewed commits, even in a
// sparse checkout. Do not replace a live register or update any Git refs.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,realpathSync,symlinkSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'

const base='07e3c5a269e6889d25dc1d46e8dbb6d3c6c3883f'
const wave='e9da9d3b58e3bb335b98837e1ae1af26c16ecc9f' // #218
const north='0e43e600c9227d6240ea4fa3703290cdba21cc87' // #393
const escort='0a05159a917423b9ab23e9279562e7bf6c11c77f' // #394 → #396 → #398
const rebuild=process.argv[3]==='--blender'
assert(process.argv.length===(rebuild?4:3),'node tools/fleet-preview.mjs NEW_DIRECTORY [--blender]')
const out=resolve(process.argv[2])
const modules=realpathSync('node_modules')
const git=(...args)=>execFileSync('git',args,{maxBuffer:96*1024*1024})
const read=(ref,path)=>git('show',ref+':'+path).toString()
const write=(path,text)=>writeFileSync(join(out,path),text)
const extract=(cwd,ref,...paths)=>execFileSync('tar',['-xf','-'],{cwd,input:git('archive',ref,...paths)})
const archive=(...args)=>extract(out,...args)
function patch(ref,...paths){
  let input=git('diff','-U1',base+'...'+ref,'--',...paths).toString()
  // #401 now owns a third photo subject. Keep the live flight camera's
  // label, preset, cache key and aim while grafting the deck preset.
  if(ref===wave)input=input
    .replaceAll(/^(\+|-)  \$\('subject'\).textContent=subjectName/gm,"$1  $('subject').textContent=flightCamera?'Helicopter':subjectName")
    .replace('     focusId=subjects[(subjects.indexOf(focusId)+1)%subjects.length]','     flightCamera=false')
    .replaceAll('!focusId&&s.battle?.bluewater','!flightCamera&&!focusId&&s.battle?.bluewater')
    .replaceAll('const key=[eco,bed','const key=[watchingFlight,b?.flight?.phase,eco,bed')
    .replace('if(inWake||group)camera','if(inWake||group||watchingFlight)camera')
  execFileSync('git',['apply','--no-index','-C1','-'],{cwd:out,input})
}

// Replace whole records, checking every unchanged hull. Both rotational
// rigs own animateDeck, so an ambiguous record must fail before playback.
const register=ref=>JSON.parse(read(ref,'models/naval.json'))
const original=register(base),fleet=register(wave)
assert.equal(Object.keys(original).length,38)
assert.equal(Object.keys(fleet).length,63)
for(const [id,hull] of Object.entries(original))assert.deepEqual(fleet[id],hull,id)
for(const [ref,field,count] of [[north,'screws',4],[escort,'batteries',6]]){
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
  assert([hull.pin,hull.screws,hull.batteries].filter(Boolean).length<=1,id)

mkdirSync(out)
archive(base,':(exclude)docs')
// Historical saves consumed by the full Node suite on this base.
archive(base,...[
  'core85/checkpoint85*.txt','core86/hold.txt','core97/wait.txt','core99/*99.txt',
  'captain-credit/report.json','core122/queue/queue.json','core197/trips.json',
  'core199/journeys.json','incoming-watch/evade-after.json','morrow-history/report.json',
  'morrow-passage/comparison.json','morrow-survey/report.json','port-relief/legacy.json',
  'recorder-recovery/legacy.json','recorder-recovery/reid.json','second-patrol/m.json',
  'service-ledger/report.json','late-return/report.json','lost-command/report.json'
].map(file=>'docs/evidence/'+file))
symlinkSync(modules,join(out,'node_modules'),'dir')
patch(wave,'index.html','main.js','ocean.js','weathering.js','naval-register.js',
  'naval-register.test.js','four-eras-reload.test.js','models/pennant.js','models/pennant.json')
patch(north,'models/transit-screws.js','northern-four.test.js','tools/check-naval.mjs')
patch(escort,'models/deck-batteries.js','eastern-batteries.test.js','us-batteries.test.js','tools/pack-mesh.mjs')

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
    .replace('  root.add(',block(deck,'  if(asset.batteries)','  root.add(')+'  root.add(')
    .replace(block(screw,'  root.userData.detail=','  return root'),
      block(cloth,'  const cloth=','  return root')))
const pin=block(read(wave,packer),'  if(waveTwo.includes','  entries[unit.model]=')
write(packer,read(north,packer).replace('{navalRegister}','{navalRegister,waveTwo}')
  .replace('  entries[unit.model]=',pin+'  entries[unit.model]='))
write('models/naval.json',JSON.stringify(fleet,null,1)+'\n')
if(rebuild){
  // Each Blender entry point needs its own revision of the US drawing
  // helpers. The wave script accepts smooth faces, the escorts tag rigs.
  const dest=join(out,'exports')
  mkdirSync(dest)
  function author(rev,folder,files){
    const cwd=join(out,folder)
    mkdirSync(cwd)
    extract(cwd,rev,'tools/atlantic12/tools','tools/eras',...(rev===wave?['tools/wave2']:[]))
    for(const file of files)execFileSync('blender',['-b','--factory-startup','-t','2',
      '--python-exit-code','1','-P',join(cwd,'tools',file+'.py'),'--',dest,join(dest,'animated')],{cwd,stdio:'inherit'})
  }
  author(wave,'wave',['decks','cruisers','northern','escorts','inshore','animate'].map(f=>'wave2/'+f))
  author(north,'north',['eras/iceboats'])
  author(escort,'escort',['east','us','uk'].map(f=>'atlantic12/tools/'+f+'_escorts'))
  archive(wave,'tools/wave2/check.mjs')
  archive(north,'tools/northern-parity.mjs')
  archive(escort,'tools/eastern-parity.mjs')
  const node=(...args)=>execFileSync(process.execPath,args,{cwd:out,stdio:'inherit'})
  const ids=field=>Object.keys(fleet).filter(id=>fleet[id][field])
  const packed=readFileSync(join(out,'models/naval.json'))
  node(packer,dest,...ids('pin'),...ids('screws'),...ids('batteries'))
  assert(packed.equals(readFileSync(join(out,'models/naval.json'))),'repacked hulls differ')
  assert(readFileSync(join(out,'models/pennant.json')).equals(readFileSync(join(dest,'animated/pennant.json'))))
  node('tools/wave2/check.mjs',join(dest,'animated'))
  node('tools/northern-parity.mjs',dest)
  node('tools/eastern-parity.mjs',dest,...ids('batteries'))
}
console.log('Fleet review',base,out)
