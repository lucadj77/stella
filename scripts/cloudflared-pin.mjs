// Aggiorna la versione di cloudflared che Stella scarica per il link pubblico del tavolo in rete
// (src/main/table/tunnel.ts): prende l'ultima release ufficiale di Cloudflare, calcola l'impronta
// SHA-256 di ogni programma (per macOS quello dentro l'archivio .tgz) e le scrive nel codice.
// Da lanciare prima di ogni release di Stella: Cloudflare garantisce solo le versioni di cloudflared
// uscite da meno di un anno.
//   node scripts/cloudflared-pin.mjs            ultima versione
//   node scripts/cloudflared-pin.mjs 2026.10.4  una versione precisa

import { createHash } from 'crypto'
import { execFileSync } from 'child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

const FILE = 'src/main/table/tunnel.ts'
const ASSETS = [
  'cloudflared-darwin-arm64.tgz',
  'cloudflared-darwin-amd64.tgz',
  'cloudflared-windows-amd64.exe',
  'cloudflared-linux-amd64',
  'cloudflared-linux-arm64'
]

async function latest() {
  const r = await fetch('https://github.com/cloudflare/cloudflared/releases/latest')
  const m = /\/releases\/tag\/([^/?#]+)/.exec(r.url)
  if (!m) throw new Error(`ultima versione non trovata (${r.url})`)
  return m[1]
}

const version = process.argv[2] ?? (await latest())
const work = mkdtempSync(join(tmpdir(), 'cloudflared-'))
const sums = {}
try {
  for (const asset of ASSETS) {
    const url = `https://github.com/cloudflare/cloudflared/releases/download/${version}/${asset}`
    const r = await fetch(url)
    if (!r.ok) throw new Error(`${asset}: HTTP ${r.status}`)
    let data = Buffer.from(await r.arrayBuffer())
    if (asset.endsWith('.tgz')) {
      const dir = mkdtempSync(join(work, 'x-'))
      writeFileSync(join(dir, asset), data)
      execFileSync('tar', ['-xzf', join(dir, asset), '-C', dir])
      data = readFileSync(join(dir, 'cloudflared'))
    }
    sums[asset] = createHash('sha256').update(data).digest('hex')
    console.log(`${asset}  ${sums[asset]}`)
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}

let src = readFileSync(FILE, 'utf8')
src = src.replace(
  /export const CLOUDFLARED_VERSION = '[^']*'/,
  `export const CLOUDFLARED_VERSION = '${version}'`
)
for (const [asset, sum] of Object.entries(sums))
  src = src.replace(
    new RegExp(`('${asset.replace(/[.]/g, '\\.')}':\\s*)'[0-9a-f]{64}'`),
    `$1'${sum}'`
  )
writeFileSync(FILE, src)
console.log(`${FILE}: cloudflared ${version}`)
