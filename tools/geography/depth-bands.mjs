// Run from repository root with Node 22.2+ after regenerating the geography atlas.
import {readFileSync,writeFileSync} from 'node:fs'
import {crc32} from 'node:zlib'
import assert from 'node:assert/strict'

const atlas=readFileSync('docs/evidence/geography/atlas.html','utf8')
const [regions,levels,images]=JSON.parse(atlas.match(/const \[regions,levels,images\]=(.*?);const coasts=/)[1])
assert.deepEqual(regions.map(r=>r[0]),['Reykjanes','Mindanao','Norway','Sicily'])
assert.deepEqual(levels,[0,200,1000,2000,3000,4000,5000,6000,7000,8000,9000,10000])
assert.equal(images.length,4)

const colors=['000000','6d9e9c','508487','3c7078','315f6b','274e5d','204150',
  '193742','16313c','122b36','102531','0c1f29','091a23']
function chunk(tag,data){
  const b=Buffer.alloc(12+data.length)
  b.writeUInt32BE(data.length)
  b.write(tag,4)
  data.copy(b,8)
  b.writeUInt32BE(crc32(b.subarray(4,-4)),b.length-4)
  return b
}
function recolor(image){
  // Grayscale and indexed PNG both use one byte per pixel at 8 bits.
  // Reuse the filtered, compressed scanlines exactly. Index zero is transparent.
  const png=Buffer.from(image,'base64')
  const header=png.subarray(16,29)
  assert.equal(header.readUInt32BE(0),720)
  assert.equal(header.readUInt32BE(4),520)
  assert.deepEqual([...header.subarray(8)],[8,0,0,0,0])
  assert.equal(png.toString('ascii',37,41),'IDAT')
  header[9]=3
  return 'data:image/png;base64,'+Buffer.concat([
    png.subarray(0,8),chunk('IHDR',header),chunk('PLTE',Buffer.from(colors.join(''),'hex')),
    chunk('tRNS',Buffer.of(0)),png.subarray(33)
  ]).toString('base64')
}
writeFileSync(process.argv[2]||'depth-bands.js',
  '// Natural Earth v5.1.2 overview only. Generated with tools/geography/depth-bands.mjs.\n'+
  'export const bandColors='+JSON.stringify(colors.map(c=>'#'+c))+'\nexport const depthBands='+JSON.stringify(images.map(recolor),null,2)+'\n')
