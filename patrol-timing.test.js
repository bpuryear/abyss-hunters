// Set TIMING_BASH to exercise a particular shell, including macOS Bash 3.2.
// Record arguments only. No browser, GPU or physical performance is tested.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

for(const [mode,warmup,seconds] of [['--smoke',5,12],['--hardware',60,300]]){
  test('patrol timing '+mode+' runs two balanced pairs per view',t=>{
    const dir=mkdtempSync(join(tmpdir(),'patrol timing '))
    t.after(()=>rmSync(dir,{recursive:true,force:true}))
    const log=join(dir,'calls'),out=join(dir,'trial output')
    // Source the launcher inside the selected shell. A function works even
    // on a noexec temp directory and never falls through to the real Node.
    const record=String.raw`node(){ printf '%s\0' "$@" '' >> "$CALLS"; }
      source "$0"`
    const result=spawnSync(process.env.TIMING_BASH||'bash',['-c',record,'tools/patrol-timing.sh',out,mode],{
      encoding:'utf8',env:{...process.env,CALLS:log},timeout:10000
    })
    assert.ifError(result.error)
    assert.equal(result.status,0,result.stderr)
    const calls=readFileSync(log,'utf8').split('\0\0')
    assert.equal(calls.pop(),'')
    const expected=[]
    for(const view of ['chart','external']){
      const folder=out+'/'+view
      for(const run of ['visible1','hidden1','hidden2','visible2']){
        expected.push(['tools/desktop-perf.mjs',mode,'--view='+view,'--warmup='+warmup,'--seconds='+seconds,
          ...(run.startsWith('hidden')?['--hideHud']:[]),
          '--capture='+folder+'/'+run+'.jpg','--out='+folder+'/'+run+'.json'])
      }
      expected.push(['tools/score154.mjs',folder,'--hud'])
    }
    assert.deepEqual(calls.map(line=>line.split('\0')),expected)
  })
}
