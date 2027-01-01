// Prova della scatola per il mazzo: la finestra calcola la fustella sulle carte dei set scelti,
// mette sui lati componenti, immagini e scritte formattate, la divide in due pezzi se non entra
// nel foglio e salva un PDF con le pagine alla misura scelta.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/tuckbox.mjs
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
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

  step('another component, a picture and formatted texts on the sides')
  await dialog.locator('[data-tuck=count]').fill('54')
  await dialog.locator('[data-tuck=sheet]').selectOption('a4')
  check(
    (await dialog.locator('[data-tuck=side]').inputValue()) === 'front',
    'the side chooser starts from the front'
  )
  const sets = await dialog.locator('[data-tuck=picture-set] option').allInnerTexts()
  check(sets.length >= 2, 'the front can take a component of any set: ' + sets.join(', '))
  const other = sets.find((x) => x !== 'Specimens')
  await dialog.locator('[data-tuck=picture-set]').selectOption(other)
  const rows = await dialog.locator('[data-tuck=picture-row] option').count()
  await dialog.locator('[data-tuck=picture-row]').selectOption(String(Math.min(1, rows - 1)))
  const frontOf = () => preview.locator('image').first().getAttribute('href')
  const before = await frontOf()
  check(
    await until(
      async () =>
        (await preview.getAttribute('data-ready')) === 'yes' && (await frontOf()) !== before,
      20000
    ),
    'the front shows the component chosen'
  )
  await dialog.locator('[data-tuck=side]').selectOption('back')
  await dialog.locator('[data-tuck=picture]').selectOption('image')
  const tile = win.locator('.asset-tile:has(img)').first()
  await tile.waitFor()
  await tile.click()
  check(
    await until(
      () => dialog.locator('[data-tuck=side-fields] .tuck-image-name').isVisible(),
      10000
    ),
    'the back takes a picture of the project: ' +
      (await dialog
        .locator('[data-tuck=side-fields] .tuck-image-name')
        .innerText()
        .catch(() => '?'))
  )
  await dialog.locator('[data-tuck=picture-fill]').check()
  await dialog.locator('[data-tuck=title]').fill('Marvels')
  await dialog.locator('[data-tuck=size-title]').fill('14')
  const fontChoices = await dialog.locator('[data-tuck=font-title] option').count()
  check(fontChoices >= 2, 'the fonts of the project can be chosen: ' + (fontChoices - 1))
  await dialog.locator('[data-tuck=font-title]').selectOption({ index: 1 })
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are drawn again'
  )
  // davanti, dietro, due fianchi, coperchio e fondo: ogni lato è un'immagine
  check((await preview.locator('image').count()) === 6, 'six sides carry a picture')
  check((await preview.locator('[data-box=glue]').count()) >= 1, 'the glue flap is hatched')
  check(
    (await preview.locator('[data-box=note]').allTextContents()).some((x) => /glue/.test(x)),
    'and says where the glue goes'
  )
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox.png') })

  step('a title, a subtitle and a direction on a side')
  await dialog.locator('[data-tuck=side]').selectOption('front')
  await dialog.locator('[data-tuck=side-title]').fill('Marvels')
  await dialog.locator('[data-tuck=side-subtitle]').fill('A game of wonders')
  check(
    await until(
      async () =>
        (await preview.getAttribute('data-ready')) === 'yes' &&
        (await preview.locator('image').count()) === 7,
      20000
    ),
    'the front now carries its picture and its texts above it'
  )
  check(
    (await dialog.locator('[data-tuck=place]').inputValue()) === 'above',
    'the texts start above the picture, and can go on it'
  )
  const turnOf = () =>
    preview.locator('image').evaluateAll((els) => els.map((e) => e.getAttribute('transform') ?? ''))
  const straight = (await turnOf()).filter((x) => /rotate\(90 /.test(x)).length
  await dialog.locator('[data-tuck=turn]').selectOption('90')
  check(
    await until(
      async () =>
        (await preview.getAttribute('data-ready')) === 'yes' &&
        (await turnOf()).filter((x) => /rotate\(90 /.test(x)).length === straight + 2,
      20000
    ),
    'turned, picture and texts of that side turn together'
  )
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox-side.png') })
  await dialog.locator('[data-tuck=turn]').selectOption('0')
  await dialog.locator('[data-tuck=side-subtitle]').fill('')
  await dialog.locator('[data-tuck=side-title]').fill('')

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
  const splitPdf = readFileSync(join(project, 'export', 'Marvels box.pdf')).toString('latin1')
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
    (await preview.locator('[data-tuck-part=lid] image').count()) === 5,
    'the lid carries the cover and the title on its four walls'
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
    (await preview.locator('[data-tuck-part=hinged] [data-box=fold]').count()) === 14,
    'and the folds of walls, double sides, lid and flaps'
  )
  const hingedSides = await dialog.locator('[data-tuck=side] option').allInnerTexts()
  check(hingedSides.length === 6, 'its sides can be chosen: ' + hingedSides.join(', '))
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
  await dialog.locator('[data-tuck=title]').fill('Marvels')
  check(
    await until(async () => (await preview.getAttribute('data-ready')) === 'yes', 20000),
    'the sides are ready'
  )
  await dialog.locator('[data-tuck=save]').click()
  check(
    await until(
      async () =>
        /Marvels box 2/.test(
          await dialog
            .locator('[data-tuck=saved]')
            .innerText()
            .catch(() => '')
        ),
      30000
    ),
    'the window says where it is'
  )
  const file = join(project, 'export', 'Marvels box 2.pdf')
  check(existsSync(file), 'the file is in the export folder')
  const pdf = readFileSync(file)
  check(pdf.subarray(0, 5).toString() === '%PDF-', 'and it is a PDF')
  // A4 in punti: 595 × 842
  const box = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/.exec(pdf.toString('latin1'))
  check(
    !!box && Math.abs(Number(box[1]) - 595) < 2 && Math.abs(Number(box[2]) - 842) < 2,
    'with one A4 page: ' + (box ? box[1] + ' × ' + box[2] : 'no page size found')
  )
})
