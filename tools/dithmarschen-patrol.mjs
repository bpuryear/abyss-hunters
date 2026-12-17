// BUILD=dist/Abyss.html QUALITY=high RIG=1 OUT=results/dithmarschen-patrol node tools/dithmarschen-patrol.mjs
// Omit RIG for the baseline build. SMALL=1 QUALITY=economy checks reduced detail at 960×600.
// SCALE=120 selects larger UI. FHD=1 uses 1920×1080. CLIP=1 records six seconds after restore.
import {patrol} from './period-patrol.mjs'

await patrol({
  model:'dithmarschen',name:'Dithmarschen class',region:0,year:1943,transit:'transit-flower',
  unit:'C05',subject:/Kelda/i,contact:/Kelda\s+Dithmarschen class/i,
  beamZoom:-300,sternZoom:180,format:'jpg',
  track:['ForeGun','PortScrew','PortLight','Derrick','PortFlak']
})
