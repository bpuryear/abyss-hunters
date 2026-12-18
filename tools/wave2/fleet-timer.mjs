// One session per 120-frame run. Keep drawing even if GPU timing fails.
export function fleetTimer(gl){
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const renderer=(debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) || 'unknown'
  const software=/swiftshader|llvmpipe|lavapipe|softpipe|software|basic render|\bwarp\b|swrast|virtualbox|vmware/i
  const known=/\b(nvidia|geforce|intel|amd|radeon|apple|qualcomm|adreno|arm|mali|powervr|imagination)\b/i
  const device=software.test(renderer)?'software':known.test(renderer)?'hardware':'unknown'
  const ext=device==='hardware' && gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const pending=[],samples=[]
  let active=null,reason=null

  if(gl.isContextLost())reason='WebGL context lost'
  else if(device!=='hardware')reason=device+' renderer'
  else if(!ext)reason='EXT_disjoint_timer_query_webgl2 unavailable'
  else if(!(gl.getQuery(ext.TIME_ELAPSED_EXT,ext.QUERY_COUNTER_BITS_EXT)>0))reason='No elapsed timer bits'
  else gl.getParameter(ext.GPU_DISJOINT_EXT) // Clear events before this session.

  function fail(message){
    reason??=message
    if(active){
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      gl.deleteQuery(active)
      active=null
    }
    for(const query of pending)gl.deleteQuery(query)
    pending.length=0
    samples.length=0
  }
  function begin(){
    if(reason)return
    if(gl.isContextLost())return fail('WebGL context lost')
    if(active)return fail('Overlapping GPU queries')
    if(pending.length>=16)return fail('GPU query queue full')
    active=gl.createQuery()
    if(!active)return fail('GPU query allocation failed')
    gl.beginQuery(ext.TIME_ELAPSED_EXT,active)
  }
  function end(){
    if(reason)return
    if(!active)return fail('Missing GPU query')
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    pending.push(active)
    active=null
  }
  function poll(){
    if(reason)return true
    if(gl.isContextLost())fail('WebGL context lost')
    // Poll in issue order on later animation frames. Never wait for a result.
    while(pending.length){
      const query=pending[0]
      const ready=gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)
      if(ready===false)break
      if(ready!==true){
        fail('GPU query unavailable')
        break
      }
      const ns=gl.getQueryParameter(query,gl.QUERY_RESULT)
      if(!Number.isSafeInteger(ns) || ns<=0){
        fail('Invalid GPU time')
        break
      }
      samples.push(ns/1e6)
      gl.deleteQuery(pending.shift())
    }
    // The flag covers all queries since the previous check, including pending ones.
    if(!reason && gl.getParameter(ext.GPU_DISJOINT_EXT)!==false)fail('GPU timer disjoint')
    return !active && !pending.length
  }
  function finish(){
    if(!poll())fail('GPU queries still pending')
    if(samples.length!==120)fail('Incomplete GPU sample set')
    return samples
  }
  return {renderer,device,get reason(){return reason},begin,end,poll,finish}
}
