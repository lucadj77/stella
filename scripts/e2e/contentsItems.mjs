// Prova dei materiali nel contenuto della scatola: dalla finestra Modifica… aggiunge cubetti,
// una matita, un pennarello, un paravento e un «Altro» con un'immagine del progetto, e controlla
// che compaiano nella pagina con la loro figura e nel file come righe `item:`.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/contentsItems.mjs
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  const file = join(project, 'docs/Rules.md')
  const shot = (name) =>
    process.env.E2E_SHOTS && win.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png` })

  step('open the rules and add the contents of the box with pictures')
  await win.locator('.area-tabs button', { hasText: 'Documents' }).click()
  await win.getByRole('button', { name: 'Open', exact: true }).first().click()
  const page = win.locator('.doc-page').first()
  await page.waitFor({ timeout: 30000 })
  await win.getByRole('button', { name: '+ Add' }).click()
  await win.getByText('Contents of the box, with pictures', { exact: true }).click()
  const tiles = page.locator('.doc-contents-tile')
  check(await until(async () => (await tiles.count()) >= 2), 'one tile for each set')
  const sets = await tiles.count()

  step('add materials from Edit…')
  await win.getByRole('button', { name: 'Edit…' }).click()
  const dialog = win.locator('.contents-dialog')
  await dialog.waitFor()
  const add = async (kind) => {
    if (!(await dialog.locator('[data-contents=add-grid]').isVisible()))
      await dialog.locator('[data-contents=add]').click()
    await dialog.locator(`[data-contents=add-grid] [data-item=${kind}]`).click()
  }
  await dialog.locator('[data-contents=add]').click()
  check(
    (await dialog.locator('[data-contents=add-grid] button').count()) === 15,
    'the standard materials are offered'
  )
  await shot('contents-add-grid')
  for (const kind of ['cube', 'meeple', 'pencil', 'marker', 'screen', 'other']) await add(kind)
  const items = dialog.locator('.contents-entry:has([data-contents=item-remove])')
  check((await items.count()) === 6, 'one line for each material')
  await items.nth(0).locator('[data-contents=item-count]').fill('20')
  await items.nth(0).locator('[data-contents=item-color]').fill('#d64541')
  await items.nth(1).locator('[data-contents=item-count]').fill('5')
  check(
    (await items.nth(2).locator('.contents-label').inputValue()) === '{pencil|pencils}',
    'the name follows the count'
  )
  await items.nth(5).locator('.contents-label').fill('hourglass')
  await items.nth(5).locator('[data-contents=item-image]').click()
  const tile = win.locator('.asset-grid .asset-tile').first()
  await until(() => tile.isVisible())
  await tile.click()
  check(
    await until(() =>
      items
        .nth(5)
        .locator('[data-contents=item-image]')
        .innerText()
        .then((t) => /Change/.test(t))
    ),
    'the image is chosen'
  )
  // il meeple si toglie di nuovo
  await items.nth(1).locator('[data-contents=item-remove]').click()
  check((await items.count()) === 5, 'a material can be removed')
  await shot('contents-dialog-items')
  await dialog.locator('[data-contents=save]').click()

  step('the page shows the materials')
  check(await until(async () => (await tiles.count()) === sets + 5), 'one tile per material')
  const text = await page.locator('.doc-contents-pictures').innerText()
  for (const s of ['20 cubes', '1 pencil', '1 marker', '1 player screen', '1 hourglass'])
    check(text.includes(s), `the page lists ${s}`)
  check(
    await until(async () => (await tiles.last().locator('svg image').count()) === 1),
    'the other material shows its image'
  )
  await tiles.last().scrollIntoViewIfNeeded()
  await shot('contents-page-items')

  step('save and read the file')
  await win.keyboard.press(`${MOD}+S`)
  check(
    await until(() => {
      const now = readFileSync(file, 'utf8')
      return (
        now.includes('item: 20 cube #d64541 = {cube|cubes}') &&
        now.includes('item: 1 screen = {player screen|player screens}') &&
        /item: 1 other image=\S.* = hourglass/.test(now) &&
        !now.includes('meeple')
      )
    }),
    'the materials are in the file'
  )

  step('faces, figures in colours and zoom')
  await win.getByRole('button', { name: 'Edit…' }).click()
  await dialog.waitFor()
  const entry = (set) => dialog.locator(`.contents-entry[data-entry="${set}"]`)
  await entry('Specimens').locator('[data-contents=faces]').selectOption('overlap')
  await entry('Specimens').locator('[data-contents=top]').selectOption('back')
  check(
    (await entry('Board').locator('[data-contents=faces]').count()) === 0,
    'a component without a back offers no faces'
  )
  await entry('Board').locator('[data-contents=zoom]').fill('50')
  await entry('Specimens').locator('[data-contents=offset]').fill('60')
  await dialog.locator('[data-contents=text-size]').fill('80')
  await dialog.locator('[data-contents=captions-wrap]').check()
  await add('pawn')
  const pawn = items.last()
  await pawn.locator('[data-contents=item-count]').fill('4')
  await pawn.locator('[data-contents=item-figures]').fill('4')
  await pawn.locator('.contents-label').click()
  check((await pawn.locator('[data-contents=item-color]').count()) === 4, 'one colour per figure')
  const colors = await pawn
    .locator('[data-contents=item-color]')
    .evaluateAll((l) => l.map((x) => x.value))
  check(new Set(colors).size === 4, 'four different colours')
  await shot('contents-dialog-faces')
  const boardBefore = (await tiles.nth(2).locator('svg').first().boundingBox()).width
  await dialog.locator('[data-contents=save]').click()
  check(
    await until(
      async () => (await tiles.first().locator('.doc-contents-overlap svg').count()) >= 2
    ),
    'front and back overlap'
  )
  check(
    await until(async () => (await tiles.last().locator('svg').count()) === 4),
    'four pawns drawn'
  )
  const overlap = await tiles.first().locator('.doc-contents-overlap').boundingBox()
  const face = await tiles.first().locator('.doc-contents-overlap svg').first().boundingBox()
  check(Math.abs(overlap.width / face.width - 1.6) < 0.05, 'the back sticks out by 60%')
  const caption = await tiles.last().locator('figcaption').boundingBox()
  const figures = await tiles.last().locator('.doc-contents-figures').boundingBox()
  check(caption.width <= Math.max(figures.width, 60) + 1, 'the text stays within the picture')
  const boardAfter = (await tiles.nth(2).locator('svg').first().boundingBox()).width
  check(boardAfter < boardBefore * 0.75, 'the board is smaller')
  await tiles.first().scrollIntoViewIfNeeded()
  await shot('contents-page-faces')
  await win.keyboard.press(`${MOD}+S`)
  check(
    await until(() => {
      const now = readFileSync(file, 'utf8')
      return (
        now.includes('faces: Specimens = both overlap back 60%') &&
        now.includes('captions: wrap') &&
        now.includes('text: 80%') &&
        now.includes('zoom: Board = 50%') &&
        /item: 4 pawn #\w+,#\w+,#\w+,#\w+ = \{pawn\|pawns\}/.test(now)
      )
    }),
    'faces, zoom and colours are in the file'
  )

  step('edit again: the materials come back as written')
  await win.getByRole('button', { name: 'Edit…' }).click()
  await dialog.waitFor()
  check((await items.count()) === 6, 'the materials are in the dialog again')
  check(
    (await items.nth(0).locator('[data-contents=item-count]').inputValue()) === '20',
    'with their count'
  )
  await items.nth(4).locator('button').first().click()
  await items.nth(3).locator('button').first().click()
  await dialog.locator('[data-contents=save]').click()
  await win.keyboard.press(`${MOD}+S`)
  // i materiali si rinumerano nell'ordine della finestra: si riscrivono le righe, non `order:`
  check(
    await until(() => {
      const now = readFileSync(file, 'utf8')
      const other = now.indexOf('item: 1 other')
      return other > 0 && other < now.indexOf('item: 1 marker') && !now.includes('order: #')
    }),
    'the materials are written in the new order'
  )
  check(
    await until(async () => /hourglass/.test(await tiles.nth(sets + 2).innerText())),
    'the page follows the new order'
  )
})
