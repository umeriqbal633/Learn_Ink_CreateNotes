/**
 * Creates a ZIP file of dist/ ready for Chrome Web Store submission.
 * Run: pnpm package
 *
 * Output: learnink-extension-v{version}.zip
 */

import { createWriteStream, readFileSync, readdirSync, statSync } from 'fs'
import { join, relative, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dir, '..')
const DIST = join(ROOT, 'dist')

const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.json'), 'utf8'))
const version = manifest.version
const outFile = join(ROOT, `learnink-extension-v${version}.zip`)

// Minimal ZIP implementation using Node.js built-ins
import { deflateRawSync } from 'zlib'

function str2buf(s) { return Buffer.from(s, 'utf8') }
function u16le(n) { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b }
function u32le(n) { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b }

function crc32(data) {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    table[i] = c
  }
  let crc = 0xFFFFFFFF
  for (let i = 0; i < data.length; i++) crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 0xFF]
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function getDosDateTime() {
  const now = new Date()
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  return { date, time }
}

function* walkDir(dir, base = dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      yield* walkDir(full, base)
    } else {
      yield full
    }
  }
}

const localHeaders = []
const centralHeaders = []
let offset = 0
const chunks = []

const { date: dosDate, time: dosTime } = getDosDateTime()

for (const filePath of walkDir(DIST)) {
  const name = relative(DIST, filePath).replace(/\\/g, '/')
  const data = readFileSync(filePath)
  const compressed = deflateRawSync(data, { level: 9 })
  const useCompressed = compressed.length < data.length
  const fileData = useCompressed ? compressed : data
  const method = useCompressed ? 8 : 0
  const crc = crc32(data)
  const nameBuf = str2buf(name)

  // Local file header
  const localHeader = Buffer.concat([
    Buffer.from([0x50, 0x4b, 0x03, 0x04]), // signature
    u16le(20),           // version needed
    u16le(0),            // flags
    u16le(method),       // compression method
    u16le(dosTime),      // mod time
    u16le(dosDate),      // mod date
    u32le(crc),          // crc-32
    u32le(fileData.length), // compressed size
    u32le(data.length),  // uncompressed size
    u16le(nameBuf.length),
    u16le(0),            // extra field length
    nameBuf,
  ])

  localHeaders.push({ name, offset, crc, method, compressed: fileData.length, uncompressed: data.length })
  chunks.push(localHeader, fileData)
  offset += localHeader.length + fileData.length
}

// Central directory
const centralOffset = offset
for (const h of localHeaders) {
  const nameBuf = str2buf(h.name)
  const central = Buffer.concat([
    Buffer.from([0x50, 0x4b, 0x01, 0x02]),
    u16le(20), u16le(20), u16le(0),
    u16le(h.method),
    u16le(dosTime), u16le(dosDate),
    u32le(h.crc),
    u32le(h.compressed), u32le(h.uncompressed),
    u16le(nameBuf.length), u16le(0), u16le(0),
    u16le(0), u16le(0), u32le(0),
    u32le(h.offset),
    nameBuf,
  ])
  centralHeaders.push(central)
  chunks.push(central)
}

const centralSize = centralHeaders.reduce((s, h) => s + h.length, 0)

// End of central directory
const eocd = Buffer.concat([
  Buffer.from([0x50, 0x4b, 0x05, 0x06]),
  u16le(0), u16le(0),
  u16le(localHeaders.length), u16le(localHeaders.length),
  u32le(centralSize), u32le(centralOffset),
  u16le(0),
])
chunks.push(eocd)

const ws = createWriteStream(outFile)
for (const chunk of chunks) ws.write(chunk)
ws.end()

ws.on('finish', () => {
  const size = (readFileSync(outFile).length / 1024).toFixed(1)
  console.log(`\n✅ ${outFile}`)
  console.log(`   ${size} KB — ready for Chrome Web Store submission`)
})
