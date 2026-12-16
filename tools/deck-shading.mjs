// node tools/deck-shading.mjs — CPU generation time and raw texel storage.
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { RedFormat, RGFormat, RGBFormat, RGBAFormat, UnsignedByteType } from 'three'
import { navalRegister } from '../naval-register.js'
import { navalModel } from '../models/naval.js'
import { deckMap } from '../models/deck-shading.js'

const runs = 7
const channels = new Map([[RedFormat, 1], [RGFormat, 2], [RGBFormat, 3], [RGBAFormat, 4]])
const samples = []
const rows = []

function timings(times) {
  const sorted = [...times].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const median = (sorted[mid] + sorted[sorted.length - 1 - mid]) / 2
  return {
    medianMs: +median.toFixed(3),
    p95Ms: +sorted[Math.ceil(sorted.length * .95) - 1].toFixed(3),
  }
}

for (const unit of navalRegister) {
  if (unit.kind !== 'ship') continue
  const { model } = unit
  const root = navalModel(unit)
  try {
    const geometry = root.children[0].geometry
    const buffers = () => [geometry.index?.array, ...Object.values(geometry.attributes).map(a => a.array)]
    const original = structuredClone(buffers())
    const times = []
    let reference
    for (let i = 0; i <= runs; i++) {
      const start = performance.now()
      const texture = deckMap(geometry)
      const elapsed = performance.now() - start
      try {
        assert.ok(texture?.isDataTexture, model)
        const { width, height, data } = texture.image
        assert.ok([width, height].every(n => Number.isSafeInteger(n) && n > 0), model)
        assert.equal(texture.type, UnsignedByteType, model)
        assert.ok(data instanceof Uint8Array, model)
        assert.equal(data.length, width * height * channels.get(texture.format), model)
        assert.deepEqual(buffers(), original, model + ' hull buffers changed')
        if (i === 0) {
          reference = { width, height, data: data.slice() }
        } else {
          assert.deepEqual({ width, height, data }, reference, model + ' deck map changed')
          times.push(elapsed)
        }
      } finally {
        texture?.dispose?.()
      }
    }
    samples.push(...times)
    rows.push({ model, width: reference.width, height: reference.height,
      bytes: reference.data.byteLength, ...timings(times) })
  } finally {
    root.traverse(object => {
      object.geometry?.dispose()
      object.material?.dispose()
      object.skeleton?.dispose()
    })
  }
}

assert.ok(rows.length)
console.log(JSON.stringify({
  ships: rows.length, runsPerShip: runs, ...timings(samples),
  totalBytes: rows.reduce((total, row) => total + row.bytes, 0), rows,
}, null, 2))
