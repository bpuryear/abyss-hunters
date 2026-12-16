// Requires Node 24 and the pre-optimization revision in the local repository.
import {registerHooks} from 'node:module'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {busyJournal} from '../busy202.js'
import {decodeBattle} from '../single-check.js'

const revision='80edee502d963cb3ca70c28c8933a469d0e7f4ef'
const hooks=registerHooks({
  resolve(id,context,next){
    if(context.parentURL?.endsWith('?previous')&&id==='./review.js')id+='?previous'
    return next(id,context)
  },
  load(url,context,next){
    if(!url.endsWith('?previous'))return next(url,context)
    const file=new URL(url).pathname.split('/').at(-1)
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show',revision+':'+file],{encoding:'utf8'})}
  }
})
const previous=await import('../single-check.js?previous')
hooks.deregister()
function readings({breaches,...rest}){
  const profile=new Float32Array(27)
  breaches.profile(profile)
  const path=Array.from({length:9},(_,i)=>breaches.atImpact(rest.state.time+1-i))
  return {...rest,profile,path,scars:breaches.scars,opened:breaches.opened,closed:breaches.closed,strength:breaches.strength,silt:breaches.silt}
}
const cases=[]
for(const raw of [busyJournal,'[99,7,7199,[[0,"ocean204-2",0,"manual"],[0,"speed",0]],1375070250]']){
  const before=readings(previous.decodeBattle(raw)),after=readings(decodeBattle(raw))
  assert.deepEqual(after,before)
  cases.push({version:JSON.parse(raw)[0],frames:after.review.length,sha256:createHash('sha256').update(JSON.stringify(after)).digest('hex')})
}
console.log(JSON.stringify({revision,cases},null,2))
