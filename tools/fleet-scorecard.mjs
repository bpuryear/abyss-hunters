// node tools/check-naval.mjs tools/atlantic12/models > /tmp/silhouettes.json
// node tools/fleet-scorecard.mjs /tmp/silhouettes.json
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {navalRegister,waveTwo,waveFour,auxiliaryDecks,norwegianPair,atlanticStudies,pacificStudies,mediterraneanStudies,europeanStudies,coastalStudies,canadianStudies,northernStudies,frenchStudies,frenchSurface,northernPatrol,northernSubs,waveSixSurface,portugueseStudies,supportStudies,coastalSix,balticDecks,balticNorth,yardShips} from '../naval-register.js'
import {regions,fleets,transitRegion,vesselFor} from '../regions.js'
import yard from '../models/yard.json' with {type:'json'}
import refit from '../models/refit.json' with {type:'json'}
import anchors from '../models/anchors.json' with {type:'json'}
import figures from '../models/deck-pair.json' with {type:'json'}
import outfit from '../models/outfit.json' with {type:'json'}
import {plumeTriangles} from '../models/funnels.js'
import {pennant} from '../models/pennant.js'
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
     'before_hull','hull','distant_hull','near_draws','distant_draws','hull_buffer_bytes','hull_gzip_bytes',
     'before_side_IoU','side_IoU','top_IoU','fittings','distant_fittings','fittings_gzip_bytes',
     'independent_motions','near_total','distant_total','outfit_triangles','mount','smoke_triangles'])
for(const unit of navalRegister){
  const id=unit.model,transit='transit-'+id
  const region=transitRegion(transit)
  const slot=fleets[region].findIndex(x=>x.model===id)
  const actor=slots[slot]
  const record=packed[id]??yard[id],now=get(rows,id)
  const site=anchors[id],smoke=plumeTriangles(id)
  const ornament=site?.figure?figures[site.figure].triangles+figures[site.figure+'_top'].triangles:
    site?.mount?outfit[site.coverMesh].triangles:0
  const extra=site?outfit[site.lightMesh??'lamp'].triangles+34+(site.mount?outfit[site.baseMesh??'plinth'].triangles+ornament:0):0
  const gear=record.deck??refit[id]
  const clothTriangles=record.pin?pennant(record.pin).mesh.geometry.index.count/3:0
  const old=get(additions.rows,id)??get(eras.rows,id)
  assert.ok(now.sha256&&(yardShips.includes(unit)||old?.sha256),'Run check-naval.mjs with the path to the Blender exports')
  const source=balticNorth.includes(unit)?334:balticDecks.includes(unit)?330:coastalSix.includes(unit)?326:supportStudies.includes(unit)?323:portugueseStudies.includes(unit)?320:waveSixSurface.includes(unit)?314:northernSubs.includes(unit)?308:northernPatrol.includes(unit)?302:frenchSurface.includes(unit)?296:frenchStudies.includes(unit)?272:northernStudies.includes(unit)?269:canadianStudies.includes(unit)?267:coastalStudies.includes(unit)?266:europeanStudies.includes(unit)?263:mediterraneanStudies.includes(unit)?260:pacificStudies.includes(unit)?257:atlanticStudies.includes(unit)?254:norwegianPair.includes(unit)?249:auxiliaryDecks.includes(unit)?243:waveFour.includes(unit)?237:yardShips.includes(unit)?228:waveTwo.includes(unit)?218:get(initial.rows,id)?203:207
  const edition=old?'refit':'new'
  assert.equal(regions[region].year,unit.year)
  assert.equal(now.triangles,record.triangles)
  assert.equal(now.distant,record.distant)
  assert.equal(!!record.pin,waveTwo.includes(unit))
  if(actor)assert.equal(vesselFor({region},actor).model,id)
  for(const key of slots.slice(5))assert.equal(vesselFor({region,transit},key),unit)
  csv([id,transit,unit.name,unit.nation,unit.role,unit.year,regions[region].name,unit.length,unit.beam,
    source,edition,'Art',actor??'-',actor?fleets[region][slot].name:'-','Coastal drill',record.pin?'pennant':'-',
    old?.triangles??'-',now.triangles,now.distant,(record.pin?3:2)+(site?2:0)+Number(smoke>0),gear.distant?2:1,record.vertices*24+record.triangles*6,
    Buffer.from(record.data,'base64').length,old?.side??'-',now.side,now.top,gear.triangles,gear.distant,
    Buffer.from(gear.data,'base64').length,gear.tracks.filter(t=>t.amplitude!==0).length+Number(!!site)+Number(!!site?.mount)+Number(!!site?.figure),
    now.triangles+gear.triangles+clothTriangles+extra+smoke,now.distant+gear.distant,extra,site?.mount?'yes':'-',smoke])
}
