import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const dir = 'docs/evidence/core83/'
const [tracking, fixed] = ['baseline/', ''].map(folder => {
  const path = dir + folder
  return JSON.parse(readFileSync(path + 'motion.json')).steps.map(step => ({
    ...step,
    image: 'data:image/png;base64,' + execFileSync('convert', [
      path + 'frame-' + step.elapsed + '.png', '-crop', '625x370+350+140', '+repage', 'png:-'
    ]).toString('base64')
  }))
})
const slides = fixed.map((s, i) => {
  const t = tracking[i]
  assert.equal(s.clock, t.clock)
  const shift = tag => Math.hypot(tag.dx, tag.dy).toFixed(1)
  const rows = s.tags.map(tag => {
    const other = t.tags.find(o => o.id === tag.id)
    assert.deepEqual(tag.world, other.world)
    return `<tr><th>${tag.text.split('\n')[0]}</th><td>${tag.metres.toFixed(1)} m</td><td>${shift(other)} px</td><td>${shift(tag)} px</td></tr>`
  }).join('')
  return `<section hidden><div><figure><figcaption>Tracking · 0.82</figcaption><img alt="Tracking at ${s.clock}" src="${t.image}"></figure>
  <figure><figcaption>Fixed · 0.83</figcaption><img alt="Fixed at ${s.clock}" src="${s.image}"></figure></div>
  <table><tr><th>Ship</th><th>World displacement</th><th>Tracking shift</th><th>Fixed shift</th></tr>${rows}</table></section>`
})
writeFileSync(process.argv[2] || '../Abyss-0.83.0-camera.html', `<!doctype html><meta charset=utf-8>
<title>Abyss · Reading motion</title><style>
body{margin:2vh auto;width:96%;max-width:1264px;color:#edf4f5;background:#101b23;font:16px/1.4 system-ui}
h1{font-size:24px;margin:0}p{color:#adc1cb;margin:8px 0}div{display:flex;gap:14px}
figure{margin:0;flex:1;min-width:0}img,table{width:100%}figcaption{padding:8px 0;color:#9bd6cc}
button{font:inherit;background:#243944;color:inherit;border:0;margin-right:6px;padding:6px 18px;cursor:pointer}
[aria-pressed=true]{background:#abe0d6;color:#101b23}td,th{text-align:right;padding:4px 8px;border-bottom:1px solid #2d434d;font-variant-numeric:tabular-nums}
th:first-child{text-align:left}</style>
<h1>Which ship has stopped?</h1>
<p>Outer reach · Crossing 371 · Choose a time or use ← and → to compare the same encounter. Watch Puffin against the frame.</p>
<nav>${fixed.map(s => '<button>' + s.clock + '</button>').join('')}</nav>
${slides.join('')}
<p>Shift measures label movement from 03:06 in original screenshot pixels. The fixed camera pulls back once. Distances on labels are relative to Sable, which keeps moving.</p>
<script>
const buttons = [...document.querySelectorAll('button')]
let current = 0
function show(i){
  current = Math.min(buttons.length - 1, Math.max(0, i))
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j === current))
  document.querySelectorAll('section').forEach((s,j)=>s.hidden = j !== current)
}
buttons.forEach((b,j)=>b.onclick=()=>show(j))
document.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
show(0)
</script>`)
