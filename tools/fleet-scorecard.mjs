// node tools/check-naval.mjs tools/atlantic12/models > /tmp/silhouettes.json
// node tools/fleet-scorecard.mjs /tmp/silhouettes.json
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {navalRegister,waveTwo} from '../naval-register.js'
import {regions,fleets,transitRegion,vesselFor} from '../regions.js'
import packed from '../models/naval.json' with {type:'json'}
import initial from '../docs/evidence/atlantic12/metrics.json' with {type:'json'}
import eras from '../docs/evidence/eras/metrics.json' with {type:'json'}
import additions from '../docs/evidence/wave2/metrics.json' with {type:'json'}

const rows=JSON.parse(readFileSync(process.argv[2],'utf8')).rows
const get=(rows,id)=>rows.find(r=>r.id===id)
const slots=['C04','C05','C06','Sable','C07','P5','P6','P7','P8','P9']
const csv=fields=>console.log(fields.map(x=>String(x).includes(',')?JSON.stringify(x):x).join(','))
csv(['model','selection','name','nation','role','year','region','length_m','beam_m',
     'source_PR','edition','owner','scheduled_actor','scheduled_name','crossing','pin',
     'before_near','near','distant','near_draws','distant_draws','hull_buffer_bytes','hull_gzip_bytes',
     'before_side_IoU','side_IoU','top_IoU'])
for(const unit of navalRegister){
  const id=unit.model,transit='transit-'+id
  const region=transitRegion(transit)
  const slot=fleets[region].findIndex(x=>x.model===id)
  const actor=slots[slot]
  const record=packed[id],now=get(rows,id)
  const old=get(additions.rows,id)??get(eras.rows,id)
  assert.ok(now.sha256&&old.sha256,'Run check-naval.mjs with the path to the Blender exports')
  const source=waveTwo.includes(unit)?218:get(initial.rows,id)?203:207
  const edition=record.pin?(old.sha256===now.sha256?'finish':'mesh + finish'):'retained'
  assert.equal(regions[region].year,unit.year)
  assert.equal(now.triangles,record.triangles)
  assert.equal(now.distant,record.distant)
  assert.equal(!!record.pin,waveTwo.includes(unit))
  if(actor)assert.equal(vesselFor({region},actor).model,id)
  for(const key of slots.slice(5))assert.equal(vesselFor({region,transit},key),unit)
  csv([id,transit,unit.name,unit.nation,unit.role,unit.year,regions[region].name,unit.length,unit.beam,
    source,edition,'Art',actor??'-',actor?fleets[region][slot].name:'-','Coastal drill',record.pin?'pennant':'-',
    old.triangles,now.triangles,now.distant,record.pin?2:1,1,record.vertices*24+record.triangles*6,
    Buffer.from(record.data,'base64').length,old.side,now.side,now.top])
}
