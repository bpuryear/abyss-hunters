// BUILD=../Abyss-0.48.0.html OUT=results/rigging48 node tools/rigging49.mjs
// BUILD=dist/Abyss.html OUT=results/rigging49 REF=results/rigging48 node tools/rigging49.mjs
// REF checks byte-identical native broadside downloads from the same browser and host.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/rigging49')
const ref=process.env.REF&&resolve(process.env.REF)
assert.notEqual(out,ref,'Use separate reference and output directories')
const body=await readFile(build)
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const viewport={width:1280,height:720}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({viewport,deviceScaleFactor:1})
  p.setDefaultTimeout(90000)
  const errors=[],samples=[]
  const manifest={build:hash(body),chromium:browser.version(),viewport,quality:'economy',samples,errors}
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  const click=action=>p.locator('[data-act='+action+']:visible').last().evaluate(b=>b.click())
  await click('settings')
  await p.selectOption('#quality','economy')
  assert.equal(await p.inputValue('#quality'),'economy')
  await click('close')
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  await click('ocean')
  await click('pause')
  await p.waitForSelector('#sea:visible')
  await click('convoy')

  async function record(file,png,native){
    const state=await p.evaluate(()=>{
      const sea=document.querySelector('#sea'),gl=sea.getContext('webgl2')
      return {clock:document.querySelector('#clock').textContent,
        photo:!document.querySelector('#photoTools').hidden,
        paused:document.querySelector('[data-act=pause]').classList.contains('active'),
        width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
    })
    assert.match(state.clock,/^00:00/)
    assert.ok(state.paused)
    assert.equal(state.photo,native)
    assert.equal(state.width,native?1280:480)
    if(native)assert.equal(state.height,720)
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1280,720])
    const sample={file,...state,sha256:hash(png)}
    if(native&&ref)sample.reference=hash(await readFile(resolve(ref,file)))
    samples.push(sample)
    console.log(file,state.width,state.height,sample.sha256)
    await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
    assert.deepEqual(errors,[])
  }
  for(const [id,name] of [['G1','Fjord'],['G2','Bergen']]){
    await p.locator('[data-member='+id+']:visible').evaluate(b=>b.click())
    await p.clock.fastForward(32)
    for(const pose of ['beam','quarter']){
      // Explicitly retain the preset when the build offers the choice.
      await click('photo')
      assert.equal(await p.textContent('#subject'),name)
      await p.selectOption('#orbit',pose)
      assert.equal(await p.inputValue('#orbit'),pose)
      if(pose==='beam'){
        const file=id+'-beam.png'
        const [download]=await Promise.all([p.waitForEvent('download'),click('capture')])
        await download.saveAs(resolve(out,file))
        assert.equal(await download.failure(),null)
        await record(file,await readFile(resolve(out,file)),true)
      }
      await click(await p.isVisible('[data-act=keepPhoto]')?'keepPhoto':'leavePhoto')
      await p.clock.fastForward(32)
      assert.ok((await p.innerText('#watch')).toLowerCase().includes('watching '+name.toLowerCase()))
      const file=id+'-'+pose+'-economy.png'
      await record(file,await p.screenshot({path:resolve(out,file)}),false)
    }
  }
  assert.equal(new Set(samples.map(s=>s.sha256)).size,6,'Expected six distinct captures')
  for(const sample of samples)if(sample.reference)
    assert.equal(sample.sha256,sample.reference,'Native photo changed: '+sample.file)
  console.log('PASS',out,ref?'native broadside PNGs match reference':'native dimensions checked without reference')
}finally{await browser.close()}
