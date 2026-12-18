import test from 'node:test'
import assert from 'node:assert/strict'
import {fleetTimer} from './tools/wave2/fleet-timer.mjs'

function fakeGL(options={}){
  const ext={TIME_ELAPSED_EXT:1,QUERY_COUNTER_BITS_EXT:2,GPU_DISJOINT_EXT:3}
  const debug={UNMASKED_RENDERER_WEBGL:4}
  const live=new Set()
  return {
    QUERY_RESULT_AVAILABLE:5,QUERY_RESULT:6,
    renderer:'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060, D3D11)',
    bits:64,ready:true,ns:1_250_000,lost:false,disjoint:false,live,
    isContextLost(){return this.lost},
    getExtension(name){
      if(name==='WEBGL_debug_renderer_info')return this.masked?null:debug
      assert.equal(name,'EXT_disjoint_timer_query_webgl2')
      return this.unsupported?null:ext
    },
    getParameter(key){
      if(key===4)return this.renderer
      assert.equal(key,3)
      const value=this.disjoint
      this.disjoint=false
      return value
    },
    getQuery(target,key){assert.deepEqual([target,key],[1,2]);return this.bits},
    createQuery(){const query={ns:this.ns};live.add(query);return query},
    beginQuery(target,query){assert.equal(target,1);assert.ok(live.has(query))},
    endQuery(target){assert.equal(target,1)},
    getQueryParameter(query,key){
      assert.ok(live.has(query))
      if(key===5)return this.ready
      assert.equal(key,6)
      assert.equal(this.ready,true,'read before available')
      return query.ns
    },
    deleteQuery(query){assert.ok(live.delete(query))},
    ...options
  }
}
function draw(timer){
  timer.begin()
  timer.end()
}
function rejected(timer,gl,pattern){
  assert.deepEqual(timer.finish(),[])
  assert.match(timer.reason,pattern)
  assert.equal(gl.live.size,0)
  assert.equal(timer.poll(),true)
}

test('GPU timing waits across frames and preserves 120 elapsed times in milliseconds',()=>{
  const gl=fakeGL({ready:false,disjoint:true})
  const timer=fleetTimer(gl)
  assert.equal(timer.device,'hardware')
  draw(timer)
  assert.equal(timer.poll(),false)
  gl.ready=true
  gl.ns=2_750_000
  for(let i=1;i<120;i++){
    draw(timer)
    assert.equal(timer.poll(),true)
  }
  assert.deepEqual(timer.finish(),[1.25,...Array(119).fill(2.75)])
  assert.equal(timer.reason,null)
  assert.equal(gl.live.size,0)
})

test('software, masked, unrecognized and unsupported devices never issue queries',()=>{
  for(const [options,device] of [
    [{renderer:'ANGLE (Google, SwiftShader Device (Intel), Vulkan)'},'software'],
    [{renderer:'llvmpipe (LLVM 15.0)'},'software'],
    [{masked:true},'unknown'],[{renderer:'ANGLE (Generic)'},'unknown'],
    [{unsupported:true},'hardware'],[{bits:0},'hardware']
  ]){
    const gl=fakeGL({...options,createQuery:()=>assert.fail('unexpected query')})
    const timer=fleetTimer(gl)
    assert.equal(timer.device,device)
    draw(timer)
    assert.equal(timer.poll(),true)
    rejected(timer,gl,/renderer|unavailable|bits/)
  }
})

test('one invalid time, context loss or disjoint event discards the whole run',()=>{
  for(const options of [{ns:0},{ns:NaN},{ns:null},{lost:true},{disjoint:true}]){
    const gl=fakeGL()
    const timer=fleetTimer(gl)
    for(let i=0;i<119;i++){draw(timer);timer.poll()}
    Object.assign(gl,options)
    draw(timer)
    rejected(timer,gl,/Invalid|lost|disjoint/)
  }
})

test('short runs, timeouts and queue overflow release all queries',()=>{
  for(const [count,ready,pattern] of [[1,true,/Incomplete/],[2,false,/pending/],[17,false,/full/]]){
    const gl=fakeGL({ready})
    const timer=fleetTimer(gl)
    for(let i=0;i<count;i++)draw(timer)
    rejected(timer,gl,pattern)
  }
})
