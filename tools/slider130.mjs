// Build a network-free matched-frame comparison from the two desktop runs.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {compareExterior} from './compare-exterior.mjs'
const dir='docs/evidence/core130/'
const runs=await Promise.all(['old','new'].map(async key=>JSON.parse(await readFile(dir+key+'/live.json'))))
const frames=[]
for(const [i,frame] of runs[0].steps.entries()){
 const {name,clock,angle,paused}=frame
 for(const key of ['clock','name','angle','paused'])assert.equal(frame[key],runs[1].steps[i][key])
 const images=await Promise.all(['old','new'].map(async key=>'data:image/jpeg;base64,'+(await readFile(dir+key+'/'+name+'.jpg')).toString('base64')))
 frames.push({name,clock,angle,paused,images})
}
await compareExterior(frames,'0.129','0.130')
