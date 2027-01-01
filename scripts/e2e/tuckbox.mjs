// Prova della scatola per il mazzo: la finestra calcola la fustella sulle carte dei set scelti,
// mette sui lati componenti, immagini e scritte formattate, la divide in due pezzi se non entra
// nel foglio e salva un PDF con le pagine alla misura scelta.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/tuckbox.mjs
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  step('an advanced document, to put in the box as the rulebook')
  await win.locator('.area-tabs button', { hasText: 'Documents' }).click()
  await win.locator('[data-path=new-advanced-document]').first().click()
  const adv = win.locator('.dialog').last()
  await adv.locator('input').first().fill('Rulebook')
  await adv.locator('button.primary').click()
  check(
    await until(() => win.getByText('Rulebook', { exact: false }).first().isVisible(), 15000),
    'the document is in the project'
  )
  await win.locator('.area-tabs button', { hasText: 'Overview' }).click()

  step('open it from the Export menu')
  await win.locator('button', { hasText: /^▾$/ }).first().click()
  await win.getByText('Box or band…', { exact: true }).click()
  const dialog = win.locator('.tuck-dialog')
  await dialog.waitFor()
  const preview = dialog.locator('[data-tuck=preview]')
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the picture of the first card is ready'
  )
  check((await preview.locator('image').count()) >= 1, 'and it is on the box')
  check((await preview.locator('[data-box=fold]').count()) === 12, 'with the twelve folds')
  const size = await dialog.locator('[data-tuck=size]').innerText()
  check(/Inside: [\d.]+ × [\d.]+ × [\d.]+ mm/.test(size), 'the inside measures are shown: ' + size)

  step('a deck too thick for the sheet')
  await dialog.locator('[data-tuck=count]').fill('400')
  check(
    await until(() => dialog.locator('[data-tuck=tiles]').isVisible()),
    'the window says it goes on several sheets: ' +
      (await dialog
        .locator('[data-tuck=tiles]')
        .innerText()
        .catch(() => '?'))
  )
  const tileSheets = Number(await preview.getAttribute('data-pages'))
  check(tileSheets > 2, `more than two sheets: ${tileSheets}`)
  check(
    (await preview.locator('[data-box=tile-tab]').count()) >= tileSheets - 1,
    'with the strips to glue them back together'
  )
  const letters = await preview.locator('[data-box=tile-note]').allTextContents()
  check(
    letters.some((x) => /^A · glue/.test(x)) && letters.some((x) => /^A goes here/.test(x)),
    'a strip and the edge it takes carry the same letter'
  )
  check(await dialog.locator('[data-tuck=toolarge]').isHidden(), 'no size is too large any more')
  await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000)
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-tiles.png') })
  await dialog.locator('[data-tuck=save]').click()
  check(
    await until(() => dialog.locator('[data-tuck=saved]').isVisible(), 30000),
    'the sheets are saved'
  )
  const tilesPdf = readFileSync(join(project, 'export', 'Marvels simple box.pdf')).toString(
    'latin1'
  )
  const tilePages = Number(/\/Count\s+(\d+)/.exec(tilesPdf)?.[1] ?? 0)
  check(tilePages === tileSheets, `the PDF has as many pages as the sheets shown: ${tilePages}`)
  await dialog.locator('[data-tuck=sheet]').selectOption('fit')
  check(
    await until(async () => !(await dialog.locator('[data-tuck=tiles]').isVisible())),
    'a sheet as large as the box takes it in one piece'
  )

  step('the cards in piles side by side')
  const sizeNow = async () =>
    /Inside: ([\d.]+) × ([\d.]+) × ([\d.]+) mm/
      .exec(await dialog.locator('[data-tuck=size]').innerText())
      .slice(1)
      .map(Number)
  const [pw0, , pd0] = await sizeNow()
  await dialog.locator('[data-tuck=arrange]').selectOption('piles')
  const [pw1, , pd1] = await sizeNow()
  check(
    pw1 > pw0 * 1.8 && pd1 < pd0,
    `two piles: wider and less deep (${pw0}×${pd0} → ${pw1}×${pd1})`
  )
  await dialog.locator('[data-tuck=piles]').fill('3')
  const [pw2] = await sizeNow()
  check(pw2 > pw1, 'three piles: wider still')
  await dialog.locator('[data-tuck=arrange]').selectOption('stack')

  step('the preview zooms')
  const sheetW = async () => (await preview.locator('svg').first().boundingBox()).width
  const zw0 = await sheetW()
  await dialog.locator('[data-tuck=zoom-in]').click()
  await dialog.locator('[data-tuck=zoom-in]').click()
  check((await sheetW()) > zw0 * 1.3, 'the plus button makes the sheet larger')
  await dialog.locator('[data-tuck=zoom-fit]').click()

  step('the rulebook in the box')
  const insideOf = async () =>
    /Inside: ([\d.]+) × ([\d.]+) × ([\d.]+) mm/
      .exec(await dialog.locator('[data-tuck=size]').innerText())
      .slice(1)
      .map(Number)
  const [bw0, bh0, bd0] = await insideOf()
  await dialog.locator('[data-tuck-book=Rulebook]').check()
  const [bw1, bh1, bd1] = await insideOf()
  check(
    bw1 > bw0 && bh1 > bh0 && bd1 > bd0,
    `flat, the box grows to its page: ${bw1}×${bh1}×${bd1}`
  )
  await dialog.locator('[data-tuck-fold=Rulebook]').selectOption('2')
  const [bw2, bh2, bd2] = await insideOf()
  check(
    bw2 < bw1 && bh2 < bh1 && bd2 > bd1,
    `folded in four it is smaller and thicker: ${bw2}×${bh2}×${bd2}`
  )
  check(
    /mm thick/.test(await dialog.locator('[data-tuck-book-size=Rulebook]').innerText()),
    'and the window says how much room it takes'
  )
  await dialog.locator('[data-tuck-book=Rulebook]').uncheck()
  const [bw3, , bd3] = await insideOf()
  check(bw3 === bw0 && bd3 === bd0, 'without it the box is as before')

  step('two sets in the same box')
  const one = await dialog.locator('[data-tuck=count]').getAttribute('placeholder')
  const boxes = dialog.locator('[data-tuck=sets] input[type=checkbox]')
  check((await boxes.count()) >= 2, 'every set with components can go in')
  await dialog.locator('[data-tuck=count]').fill('')
  for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check()
  const all = await dialog.locator('[data-tuck=count]').getAttribute('placeholder')
  check(Number(all) > Number(one), `the cards add up: ${one} → ${all}`)
  check(
    await dialog.locator('[data-tuck=mixed]').isVisible(),
    'and the window says the box is made for the largest'
  )

  step('a box too wide for the sheet comes in two pieces')
  for (let i = 1; i < (await boxes.count()); i++) await boxes.nth(i).uncheck()
  await dialog.locator('[data-tuck=sheet]').selectOption('a4')
  await dialog.locator('[data-tuck=count]').fill('200')
  check(
    await until(() => dialog.locator('[data-tuck=split]').isVisible()),
    'the window says so: ' +
      (await dialog
        .locator('[data-tuck=split]')
        .innerText()
        .catch(() => '?'))
  )
  check((await preview.locator('[data-tuck-part=tab]').count()) === 1, 'the first piece has tab A')
  check((await preview.locator('[data-tuck-part=edge]').count()) === 1, 'the second takes it')
  check((await preview.locator('[data-box=join]').count()) === 1, 'the tab is drawn')
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are ready'
  )
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-split.png') })
  await dialog.locator('[data-tuck=save]').click()
  check(
    await until(() => dialog.locator('[data-tuck=saved]').isVisible(), 30000),
    'the two pieces are saved'
  )
  const splitPdf = readFileSync(join(project, 'export', 'Marvels simple box 2.pdf')).toString(
    'latin1'
  )
  const pagesOf = (text) =>
    Number(
      /\/Type\s*\/Pages[^>]*\/Count\s+(\d+)/.exec(text)?.[1] ??
        /\/Count\s+(\d+)/.exec(text)?.[1] ??
        0
    )
  const shownPages = Number(await preview.getAttribute('data-pages'))
  check(pagesOf(splitPdf) === shownPages, `the PDF has the sheets shown: ${pagesOf(splitPdf)}`)

  step('a room of its own for width, height and depth')
  await dialog.locator('[data-tuck=count]').fill('54')
  const sizeOf = async () =>
    /Inside: ([\d.]+) × ([\d.]+) × ([\d.]+) mm/
      .exec(await dialog.locator('[data-tuck=size]').innerText())
      .slice(1)
      .map(Number)
  const [w0, h0, d0] = await sizeOf()
  await dialog.locator('[data-tuck=slackW]').fill('3')
  await dialog.locator('[data-tuck=slackH]').fill('2')
  await dialog.locator('[data-tuck=slackD]').fill('5')
  const [w1, h1, d1] = await sizeOf()
  check(
    Math.abs(w1 - w0 - 1.5) < 0.01 &&
      Math.abs(h1 - h0 - 0.5) < 0.01 &&
      Math.abs(d1 - d0 - 3.5) < 0.01,
    `each measure takes its own: ${w0}×${h0}×${d0} → ${w1}×${h1}×${d1}`
  )

  step('a box with a lid')
  await dialog.locator('[data-tuck=kind]').selectOption('lid')
  check(
    await until(async () => (await preview.locator('[data-tuck-part=lid]').count()) === 1),
    'the lid is on the sheet'
  )
  check((await preview.locator('[data-tuck-part=base]').count()) === 1, 'and the bottom too')
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are ready'
  )
  check(
    (await preview.locator('[data-tuck-part=lid] image').count()) === 1,
    'the lid carries its part of the artwork'
  )
  check(
    (await preview.locator('[data-tuck-part=lid] [data-box=glue]').count()) === 4,
    'with four glue tabs'
  )
  const flat = await dialog.locator('[data-tuck=size]').innerText()
  check(/flat: [\d.]+ × [\d.]+ mm \+ flat: /.test(flat), 'both pieces are measured: ' + flat)
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-lid.png') })

  step('a band around the deck')
  await dialog.locator('[data-tuck=kind]').selectOption('band')
  check(
    await until(async () => (await preview.locator('[data-tuck-part=band]').count()) === 1),
    'the band is on the sheet'
  )
  await dialog.locator('[data-tuck=band]').fill('30')
  check(
    await until(async () => / × 30 mm/.test(await dialog.locator('[data-tuck=size]').innerText())),
    'as high as asked'
  )
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are ready'
  )
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-band.png') })

  step('a mailer box: the lid joined to the bottom, closed without glue')
  await dialog.locator('[data-tuck=kind]').selectOption('hinged')
  check(
    await until(async () => (await preview.locator('[data-tuck-part=hinged]').count()) === 1),
    'it is one piece on the sheet'
  )
  check(
    (await preview.locator('[data-tuck-part=hinged] [data-box=glue]').count()) === 0,
    'with no glue tab'
  )
  check(
    (await preview.locator('[data-tuck-part=hinged] [data-box=fold]').count()) === 16,
    'and the folds of walls, double sides, lid and flaps'
  )
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are ready'
  )
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-hinged.png') })
  await dialog.locator('[data-tuck=kind]').selectOption('tuck')
  await dialog.locator('[data-tuck=slackW]').fill('1.5')
  await dialog.locator('[data-tuck=slackH]').fill('1.5')
  await dialog.locator('[data-tuck=slackD]').fill('1.5')

  step('save the PDF')
  await dialog.locator('[data-tuck=count]').fill('54')
  await dialog.locator('[data-tuck=sheet]').selectOption('a4')
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the artwork is ready'
  )
  await dialog.locator('[data-tuck=save]').click()
  check(
    await until(
      async () =>
        /box 3/.test(
          await dialog
            .locator('[data-tuck=saved]')
            .innerText()
            .catch(() => '')
        ),
      30000
    ),
    'the window says where it is'
  )
  const file = join(project, 'export', 'Marvels simple box 3.pdf')
  check(existsSync(file), 'the file is in the export folder')
  const pdf = readFileSync(file)
  check(pdf.subarray(0, 5).toString() === '%PDF-', 'and it is a PDF')
  // A4 in punti: 595 × 842
  const box = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/.exec(pdf.toString('latin1'))
  check(
    !!box && Math.abs(Number(box[1]) - 595) < 2 && Math.abs(Number(box[2]) - 842) < 2,
    'with one A4 page: ' + (box ? box[1] + ' × ' + box[2] : 'no page size found')
  )

  step('the artwork is a template, drawn in the template editor')
  await dialog.locator('[data-tuck=name]').fill('Deck box')
  await dialog.locator('[data-tuck=draw]').click()
  await dialog.waitFor({ state: 'detached' })
  const bar = win.locator('[data-box-art]')
  check(await until(() => bar.isVisible(), 15000), 'the editor opens on the box artwork')
  const guide = win.locator('.net-guide')
  check((await guide.locator('.net-cut').count()) === 1, 'with the outline to cut')
  const foldsShown = await guide.locator('.net-fold').count()
  check(foldsShown >= 1, 'and the folds, as a guide')
  const layers = async () =>
    win.evaluate(() => [...document.querySelectorAll('.layer-row, [data-layer]')].length)
  const before = await layers()
  await bar.locator('[data-box-art-side]').selectOption('left')
  await bar.locator('[data-box-art-text]').click()
  check(await until(async () => (await layers()) > before), 'a text is added on the left side')
  // la scritta nuova è girata di un quarto sul fianco: tirando un suo lato si aggancia alla piega
  await win.getByText('left side', { exact: true }).first().click()
  const handle = win.locator('.handle.h-s').first()
  check(await until(() => handle.isVisible()), 'the new text is selected, with its handles')
  const hb = await handle.boundingBox()
  await win.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2)
  await win.mouse.down()
  // il lato «sotto» di un livello girato di un quarto si muove in orizzontale sulla tela: lo
  // si porta fuori dal fianco, un pixel alla volta, finché una linea della fustella lo prende
  let snappedNow = false
  for (let d = 3; d <= 60 && !snappedNow; d++) {
    await win.mouse.move(hb.x + hb.width / 2 + d, hb.y + hb.height / 2)
    snappedNow = d > 8 && (await win.locator('.snap-guide').count()) > 0
  }
  await win.mouse.up()
  check(snappedNow, 'resizing a turned layer snaps its side to a line of the net')
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-editor.png') })
  await win.keyboard.press('Control+s')

  step('back to the box: the preview and the PDF carry the artwork')
  await bar.locator('[data-box-art-back]').click()
  await dialog.waitFor()
  check(
    (await dialog.locator('[data-tuck=name]').inputValue()) === 'Deck box',
    'the box is the one that was kept'
  )
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'its artwork is drawn again'
  )
  check((await preview.locator('image').count()) >= 1, 'and it is on the box')
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-art.png') })
  const saved = JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
  check(saved.boxes?.[0]?.spec?.art === 'Deck box', 'the project remembers which template it is')
  const tplFile = JSON.parse(readFileSync(join(project, 'templates', 'Deck box.json'), 'utf8'))
  check(
    tplFile.net?.box === 'Deck box' && tplFile.net.pieces.length === 1,
    'and the template file carries the net'
  )

  step('a larger box: the artwork follows')
  const wBefore = tplFile.width
  await dialog.locator('[data-tuck=count]').fill('120')
  await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000)
  await dialog.locator('.dialog-close, [aria-label=Close]').first().click()
  await dialog.waitFor({ state: 'detached' })
  await win.keyboard.press('Control+s')
  check(
    await until(() => {
      const now = JSON.parse(readFileSync(join(project, 'templates', 'Deck box.json'), 'utf8'))
      return now.width > wBefore
    }, 10000),
    'the template grows with the net'
  )
})
