// Prova dell'immagine di presentazione dalla riga di comando (stella promo), sull'app costruita:
// il comando compone la scena, disegna le facce che servono e scrive un PNG della misura chiesta.
//   npm run build && xvfb-run -a node scripts/e2e/promoCli.mjs
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { REPO } from './lib.mjs'

const electron = createRequire(import.meta.url)('electron')
const project = mkdtempSync(join(tmpdir(), 'stella-promo-cli-'))
cpSync(join(REPO, 'resources/examples/en'), project, { recursive: true })
let failed = 0
const check = (ok, what) => {
  console.log(`${ok ? '  ok' : 'failed'}: ${what}`)
  if (!ok) failed++
}
const stella = (...args) =>
  spawnSync(electron, [REPO, '--no-sandbox', '--cli', 'promo', project, ...args], {
    encoding: 'utf8',
    timeout: 150000
  })
const size = (file) => {
  const png = readFileSync(file)
  return [png.readUInt32BE(16), png.readUInt32BE(20), png.length]
}
try {
  console.log('· the components, posed, from above')
  let r = stella()
  const first = join(project, 'export', 'promo.png')
  check(r.status === 0 && existsSync(first), 'export/promo.png is written')
  if (existsSync(first)) {
    const [w, h, bytes] = size(first)
    check(w === 2400 && h > 1000, 'at the default width')
    check(bytes > 200000, 'and it is not an empty surface')
  }

  console.log('· chosen sets laid out, tilted, with tokens as pawns')
  const out = join(project, 'shot.png')
  r = stella(
    ...['--mode', 'spread', '--sets', 'Specimens,Tokens', '--as', 'Tokens=pawn'],
    ...['--tilt', '48', '--turn', '-20', '--surface', 'felt', '--light', 'warm'],
    ...['--format', 'square', '--width', '1600', '--out', out]
  )
  check(r.status === 0 && existsSync(out), 'the picture is written where asked')
  if (existsSync(out)) {
    const [w, h] = size(out)
    check(w === 1600 && h === 1600, 'in the shape and width asked')
  }
  check(/\d+ pieces/.test(r.stdout), 'and the command says how many pieces it shows')

  console.log('· wrong choices are refused')
  r = stella('--surface', 'glass')
  check(r.status === 2 && /--surface/.test(r.stderr), 'an unknown surface')
  r = stella('--sets', 'Nothing')
  check(r.status === 2, 'an unknown set')
} finally {
  rmSync(project, { recursive: true, force: true })
}
if (failed) {
  console.error(`${failed} failed`)
  process.exit(1)
}
console.log('promo cli: all ok')
