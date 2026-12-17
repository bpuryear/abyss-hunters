// BUILD=dist/Abyss.html RIG=1 OUT=results/matsu-patrol node tools/matsu-patrol.mjs
// Omit RIG for the baseline build. SMALL=1 QUALITY=economy checks reduced detail at 960×600.
// SCALE=120 selects larger UI. FHD=1 uses 1920×1080. CLIP=1 records six seconds after restore.
import {patrol} from './period-patrol.mjs'

await patrol({
  model:'matsu',name:'Matsu class',region:1,year:1944,transit:'transit-essex',
  unit:'C06',subject:/Tern/i,contact:/Tern\s+Matsu class/i,
  beamZoom:-490,sternZoom:-240
})
