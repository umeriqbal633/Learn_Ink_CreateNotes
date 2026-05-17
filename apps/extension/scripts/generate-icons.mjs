/**
 * Generates PNG icon files for the Chrome extension.
 * Creates solid purple (#7c3aed) squares at 16, 32, 48, 128px.
 * Uses only Node.js built-ins (zlib for compression).
 *
 * Run: node scripts/generate-icons.mjs
 */

import { deflateSync } from 'zlib'
import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dir, '..', 'icons')

// Icon colors: violet-600 gradient (using a rounded corner appearance via color zones)
const PRIMARY = { r: 124, g: 58, b: 237 }   // #7c3aed
const DARKER  = { r: 79,  g: 70, b: 229 }   // #4f46e5

// ─── Minimal PNG encoder ──────────────────────────────────────────────────────

function crc32(buf) {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    table[i] = c
  }
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF]
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

function makePNG(size) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR: width, height, bit depth=8, color type=2 (RGB)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2

  // Generate pixel rows — gradient from PRIMARY (top-left) to DARKER (bottom-right)
  const rowLen = size * 3
  const raw = Buffer.alloc(size * (rowLen + 1))
  for (let y = 0; y < size; y++) {
    const off = y * (rowLen + 1)
    raw[off] = 0 // filter = None
    const t = (y / Math.max(size - 1, 1))
    for (let x = 0; x < size; x++) {
      const s = (x / Math.max(size - 1, 1))
      const mix = (t + s) / 2
      raw[off + 1 + x * 3 + 0] = Math.round(PRIMARY.r + (DARKER.r - PRIMARY.r) * mix)
      raw[off + 1 + x * 3 + 1] = Math.round(PRIMARY.g + (DARKER.g - PRIMARY.g) * mix)
      raw[off + 1 + x * 3 + 2] = Math.round(PRIMARY.b + (DARKER.b - PRIMARY.b) * mix)
    }
  }

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ─── Write icons ──────────────────────────────────────────────────────────────

mkdirSync(OUT, { recursive: true })

for (const size of [16, 32, 48, 128]) {
  const png = makePNG(size)
  const file = join(OUT, `icon${size}.png`)
  writeFileSync(file, png)
  console.log(`✓ icons/icon${size}.png  (${png.length} bytes)`)
}

console.log('\nIcons generated in apps/extension/icons/')
console.log('Run "pnpm build" to include them in the dist package.')
