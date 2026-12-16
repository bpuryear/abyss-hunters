// Run after the isolated Orca session exits and flushes its debug file.
// Retain only the helm interaction. Never publish raw desktop logs.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/helm-speech'
const log=await readFile(out+'/orca.log','utf8')
const lines=[...log.matchAll(/ - SPEECH OUTPUT: '(.+?)'(?: \{|$)/gm)].map(m=>m[1])
const start=lines.indexOf('Heading helm panel')
assert.ok(start>=0,'No heading focus in Orca output')
const end=lines.findIndex((line,i)=>i>start&&line.startsWith('Depth ')&&line.endsWith('clickable.'))
assert.ok(end>start,'No depth focus return in Orca output')
const speech=lines.slice(start,end+1)
let pos=0
function expect(text){
  const i=speech.findIndex((line,j)=>j>=pos&&line.includes(text))
  assert.ok(i>=0,'Missing Orca utterance: '+text)
  pos=i+1
}
for(const [key,actual,order,unit] of [['Heading',36,37,'degrees'],['Speed',9,10,'knots'],['Depth',38,39,'meters']]){
  if(!baseline)expect(key+' actual '+actual+' '+unit+', '+order+' '+unit+' ordered collapsed button')
  expect(key+' horizontal slider '+order+(baseline?'':' '+unit+' ordered'))
  expect(baseline?String(order+1):order+1+' '+unit+' ordered')
  if(!baseline)expect(key+' actual '+actual+' '+unit+', '+(order+1)+' '+unit+' ordered clickable')
}
if(process.argv.includes('--north')){
  const final=lines.indexOf('Heading actual 36 degrees, 359 degrees ordered clickable.',end+1)
  assert.ok(final>end,'No heading focus return after crossing north')
  speech.push(...lines.slice(end+1,final+1))
  expect('Heading horizontal slider 38 degrees ordered')
  for(const n of [359,0,1,0,359])expect(n+(n===1?' degree':' degrees')+' ordered')
}
await writeFile(out+'/speech.txt',speech.join('\n')+'\n')
console.log(speech.join('\n'))
