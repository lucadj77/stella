// Prova delle scatole dalla riga di comando (stella box), sull'app costruita: il comando crea la
// scatola nel progetto, scrive il template con la sua grafica e la fustella, e salva il PDF.
//   npm run build && xvfb-run -a node scripts/e2e/boxCli.mjs
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { REPO } from './lib.mjs'

const electron = createRequire(import.meta.url)('electron')
const project = mkdtempSync(join(tmpdir(), 'stella-box-cli-'))
cpSync(join(REPO, 'resources/examples/en'), project, { recursive: true })
let failed = 0
const check = (ok, what) => {
  console.log(`${ok ? '  ok' : 'failed'}: ${what}`)
  if (!ok) failed++
}
const stella = (...args) =>
  spawnSync(electron, [REPO, '--no-sandbox', '--cli', 'box', project, ...args, '--no-backup'], {
    encoding: 'utf8',
    timeout: 150000
  })
const json = (file) => JSON.parse(readFileSync(join(project, file), 'utf8'))
try {
  console.log('· a new box, sized on a set')
  let r = stella()
  check(r.status === 0 && /no boxes/.test(r.stdout), 'at first the project has no boxes')
  r = stella('Deck box', '--sets', 'Specimens', '--count', '54')
  check(r.status === 0, 'the command ends well')
  check(/inside 64\.5 × 89\.5 × [\d.]+ mm/.test(r.stdout), 'it says the inside measures')
  const box = json('stella.json').boxes?.[0]
  check(box?.name === 'Deck box' && box.spec.art === 'Deck box', 'the box is in the project')
  const tpl = json('templates/Deck box.json')
  check(tpl.net?.pieces?.[0]?.panels?.length === 6, 'its template carries the net with six sides')
  check(
    tpl.front.some((l) => /card:Specimens/.test(l.src ?? '')),
    'and starts with the first card on the front'
  )
  const pdf = join(project, 'export', 'Deck box box.pdf')
  check(existsSync(pdf), 'the PDF is in the export folder')
  if (existsSync(pdf)) {
    const data = readFileSync(pdf)
    check(
      data.subarray(0, 5).toString() === '%PDF-' && data.length > 200000,
      'with the artwork on it'
    )
  }

  console.log('· the artwork edited by hand stays when the box changes')
  tpl.front.unshift({ type: 'text', name: 'motto', text: 'Hello', x: 70, y: 40, w: 30, h: 8 })
  writeFileSync(join(project, 'templates/Deck box.json'), JSON.stringify(tpl, null, 2))
  r = stella('Deck box', '--count', '120', '--no-pdf')
  check(r.status === 0 && /Box updated/.test(r.stdout), 'the same name updates the box')
  const wider = json('templates/Deck box.json')
  check(wider.width > tpl.width, 'the template grows with the deck')
  check(
    wider.front.some((l) => l.name === 'motto'),
    'and keeps the layer added by hand'
  )
  check(json('stella.json').boxes.length === 1, 'there is still one box')
  r = stella('Deck box')
  check(
    r.status === 0 && existsSync(pdf) && !existsSync(join(project, 'export', 'Deck box box 2.pdf')),
    'and the PDF is written again over the same file'
  )

  console.log('· other kinds, and wrong choices')
  r = stella(
    'Gift box',
    '--sets',
    'Specimens,Patrons',
    '--kind',
    'lid',
    '--room',
    '2,2,3',
    '--dry-run'
  )
  check(
    r.status === 0 && /lid\.|base\./.test(r.stdout),
    'a box with a lid lists the sides of both pieces'
  )
  check(json('stella.json').boxes.length === 1, 'and --dry-run writes nothing')
  r = stella('Other', '--sets', 'Nothing')
  check(r.status === 2, 'an unknown set is refused')
  r = stella('Other')
  check(r.status === 2 && /--sets/.test(r.stderr), 'a new box needs its sets')
  r = stella()
  check(/Deck box: tuck/.test(r.stdout), 'the list shows the box')
} finally {
  rmSync(project, { recursive: true, force: true })
}
if (failed) {
  console.log(`${failed} failed`)
  process.exit(1)
}
console.log('all ok')
