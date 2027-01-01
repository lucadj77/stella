// Prova del componente da immagini già pronte: una cartella di immagini diventa un set con una
// carta per immagine e l'ultima come retro; poi le stesse immagini tagliate in griglia; infine le
// pagine di un PDF, lette come immagini con la loro misura vera.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/prototype.mjs
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync
} from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until, MOD } from './lib.mjs'

/** Un PDF di tre pagine grandi come una carta da poker (180 × 252 punti), ognuna col suo colore */
function cardsPdf() {
  const colors = ['0.85 0.2 0.2', '0.2 0.55 0.3', '0.2 0.3 0.8']
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${colors.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${colors.length} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ]
  colors.forEach((rgb, i) => {
    const body = `${rgb} rg 12 12 156 228 re f 1 1 1 rg BT /F1 40 Tf 70 110 Td (${i + 1}) Tj ET`
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 180 252] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${body.length} >>\nstream\n${body}\nendstream`
    )
  })
  let out = '%PDF-1.4\n'
  const at = []
  objects.forEach((o, i) => {
    at.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const a of at) out += `${String(a).padStart(10, '0')} 00000 n \n`
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

await run(
  async ({ win, project }) => {
    const file = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
    const open = async () => {
      await win.getByText('Search a function…').click()
      await win.keyboard.type('ready images')
      await win.getByText('Component from ready images').first().click()
      const dialog = win.locator('.proto-dialog')
      await dialog.waitFor()
      return dialog
    }
    const save = async () => {
      await win.keyboard.press(`${MOD}+s`)
      await until(() => win.getByRole('button', { name: 'Saved' }).isVisible(), 15000)
    }

    step('one card per image, the last one as the back')
    let dialog = await open()
    await dialog.locator('[data-proto=name]').fill('Proto')
    await dialog.locator('[data-proto=folder]').selectOption('images/proto')
    await dialog.locator('[data-proto=back]').check()
    const summary = dialog.locator('[data-proto=summary]')
    check(
      await until(async () => (await summary.innerText().catch(() => '')).startsWith('2 cards')),
      'two cards and a back: ' + (await summary.innerText().catch(() => 'no summary'))
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype.png') })
    await dialog.locator('[data-proto=create]').click()
    check(await until(async () => !(await dialog.isVisible())), 'the window closes')
    check(
      await until(async () => (await win.locator('.card-cell, .grid-card').count()) >= 2, 15000),
      'the new set shows its cards'
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-set.png') })
    await save()
    const set = file().sets.find((s) => s.name === 'Proto')
    check(!!set && set.template === 'Proto', 'the set is in stella.json with its template')
    const tpl = JSON.parse(readFileSync(join(project, 'templates', 'Proto.json'), 'utf8'))
    check(
      tpl.front.some((l) => l.type === 'image' && l.name === 'image'),
      'the template has the image layer'
    )
    check(
      tpl.back.some((l) => l.type === 'image' && l.src === 'images/proto/zz-back'),
      'and the back with the last image'
    )

    step('the same images as sheets, cut two by two')
    dialog = await open()
    await dialog.locator('[data-proto=name]').fill('Cut')
    await dialog.locator('[data-proto=folder]').selectOption('images/proto')
    await dialog.locator('[data-proto=mode]').selectOption('sheets')
    await dialog.locator('[data-proto=cols]').fill('2')
    await dialog.locator('[data-proto=rows]').fill('2')
    check(
      await until(async () => (await dialog.locator('.proto-cell').count()) === 4),
      'the preview shows the four cells'
    )
    // margini in millimetri, uno per lato: la casella in alto a sinistra si sposta e si stringe
    const cell = () =>
      dialog.evaluate((d) => {
        const c = d.querySelector('.proto-cell').style
        return [c.left, c.top, c.width, c.height].map((v) => Math.round(parseFloat(v) * 10) / 10)
      })
    const before = await cell()
    await dialog.locator('[data-proto=sheetW]').fill('100')
    await dialog.locator('[data-proto=margin-left]').fill('10')
    await dialog.locator('[data-proto=margin-top]').fill('5')
    await dialog.locator('[data-proto=gapX]').fill('10')
    let after = before
    check(
      await until(async () => (after = await cell())[0] === 10),
      'a left margin of 10 mm on a sheet 100 mm wide moves the cells by 10%: ' + after.join(' ')
    )
    check(after[2] === 40, 'and the cells are narrower by margin and space: ' + after[2])
    check(after[1] > 0 && after[1] !== after[0], 'the top margin is its own: ' + after[1])
    const box = () => dialog.locator('.proto-preview').boundingBox()
    const small = await box()
    await dialog.locator('[data-proto=zoom-in]').click()
    await dialog.locator('[data-proto=zoom-in]').click()
    const big = await box()
    check(
      big.height > small.height * 2,
      'the preview zooms in: ' + Math.round((big.height / small.height) * 100) + '%'
    )
    check(
      await dialog
        .locator('[data-proto=scroll]')
        .evaluate((e) => e.scrollHeight > e.clientHeight + 5),
      'and scrolls inside its frame'
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-zoom.png') })
    await dialog.locator('[data-proto=zoom-fit]').click()
    for (const f of ['margin-left', 'margin-top', 'gapX'])
      await dialog.locator(`[data-proto=${f}]`).fill('0')
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-sheet.png') })
    await dialog.locator('[data-proto=create]').click()
    check(await until(async () => !(await dialog.isVisible()), 30000), 'the window closes')
    // le carte mostrano i ritagli: il progetto deve conoscere le immagini appena scritte
    check(
      await until(async () => (await win.locator('.card-grid svg image').count()) >= 12),
      'the cards show the cut pictures: ' + (await win.locator('.card-grid svg image').count())
    )
    await save()
    const dir = join(project, 'assets', 'images', 'Cut')
    const pieces = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')) : []
    check(pieces.length === 12, 'twelve pieces are in the project: ' + pieces.length)
    check(
      file().sets.some((s) => s.name === 'Cut'),
      'and the second set is in stella.json'
    )

    step('the pages of a PDF become cards, at their real size')
    const pdf = join(project, '..', 'Poker cards.pdf')
    writeFileSync(pdf, cardsPdf())
    dialog = await open()
    await dialog.locator('[data-proto=pdf-file]').setInputFiles(pdf)
    const note = dialog.locator('[data-proto=pdf-note]')
    check(
      await until(() => note.isVisible(), 60000),
      'the pages are read: ' + (await note.innerText().catch(() => 'no note'))
    )
    check(
      (await dialog.locator('[data-proto=folder]').inputValue()) === 'images/Poker cards',
      'they are in a folder with the name of the PDF'
    )
    check((await dialog.locator('[data-proto=mode]').inputValue()) === 'cards', 'one card per page')
    check(
      (await dialog.locator('[data-proto=width]').inputValue()) === '63.5',
      'the width is the one of the page: ' +
        (await dialog.locator('[data-proto=width]').inputValue())
    )
    check(
      (await dialog.locator('[data-proto=name]').inputValue()) === 'Poker cards',
      'and the component takes the name of the PDF'
    )
    check(
      await until(async () =>
        (await summary.innerText().catch(() => '')).startsWith('3 cards of 63.5 × 88.9')
      ),
      'three cards of 63.5 × 88.9 mm: ' + (await summary.innerText().catch(() => 'no summary'))
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-pdf.png') })
    await dialog.locator('[data-proto=create]').click()
    check(await until(async () => !(await dialog.isVisible()), 30000), 'the window closes')
    check(
      await until(async () => (await win.locator('.card-grid svg image').count()) >= 3),
      'the cards show the pages'
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-pdf-set.png') })
    const pagesDir = join(project, 'assets', 'images', 'Poker cards')
    const pages = existsSync(pagesDir) ? readdirSync(pagesDir) : []
    check(
      pages.join(',') === 'page-01.png,page-02.png,page-03.png',
      'three pictures are in the project: ' + pages.join(', ')
    )
    // 180 punti a 300 punti per pollice fanno 750 pixel
    const png = readFileSync(join(pagesDir, 'page-01.png'))
    check(png.readUInt32BE(16) === 750 && png.readUInt32BE(20) === 1050, 'at 300 dpi')
  },
  (project) => {
    const from = join(project, 'assets', 'illustrations')
    const to = join(project, 'assets', 'images', 'proto')
    mkdirSync(to, { recursive: true })
    copyFileSync(join(from, 'chameleon.jpg'), join(to, 'card-1.jpg'))
    copyFileSync(join(from, 'flying-frog.jpg'), join(to, 'card-2.jpg'))
    copyFileSync(join(from, 'topaz-hummingbird.jpg'), join(to, 'zz-back.jpg'))
  }
)
