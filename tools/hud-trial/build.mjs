// Run after npm run offline. OLD must be the archived pre-shell build.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {plan} from './plan.mjs'

const out=process.env.OUT||'results/hud-trial'
const load=name=>readFile(new URL(name,import.meta.url),'utf8')
const builds=await Promise.all([process.env.OLD||'/tmp/pre-shell.html',process.env.BUILD||'dist/Abyss.html'].map(file=>readFile(file,'utf8')))
const hashes=builds.map(text=>createHash('sha256').update(text).digest('hex'))
assert.equal(hashes[0],JSON.parse(await readFile('docs/evidence/patrol-shell/before.json')).sha256,'Wrong pre-shell build')
assert.notEqual(...hashes)
const [report,repair]=JSON.parse(await readFile('docs/evidence/core203/play/report.json')).runs
const saves={report:report.raw,repair:repair.saved,
  history:'[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'}
const data={builds,hashes,saves,bridge:await load('frame.js'),slots:Array.from({length:10},(_,i)=>plan(i+1))}
const html=(await load('index.html')).replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
await mkdir(out,{recursive:true})
await writeFile(out+'/Watchkeeping.html',html)
console.log(out+'/Watchkeeping.html',hashes)
