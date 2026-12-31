// Prova della scatola per il mazzo: la finestra calcola la fustella sulle carte di un set, avvisa
// se non entra nel foglio e salva un PDF con la pagina alla misura scelta.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/tuckbox.mjs
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  step('open it from the Export menu')
  await win.locator('button', { hasText: /^▾$/ }).first().click()
  await win.getByText('Deck box…', { exact: true }).click()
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
    await until(() => dialog.locator('[data-tuck=toolarge]').isVisible()),
    'the warning says it does not fit'
  )
  check(await dialog.locator('[data-tuck=save]').isDisabled(), 'and the PDF cannot be saved')
  await dialog.locator('[data-tuck=sheet]').selectOption('fit')
  check(
    await until(async () => !(await dialog.locator('[data-tuck=toolarge]').isVisible())),
    'a sheet as large as the box takes it'
  )

  step('save the PDF')
  await dialog.locator('[data-tuck=count]').fill('54')
  await dialog.locator('[data-tuck=sheet]').selectOption('a4')
  await dialog.locator('[data-tuck=title]').fill('Marvels')
  await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'tuckbox.png') })
  await dialog.locator('[data-tuck=save]').click()
  check(
    await until(() => dialog.locator('[data-tuck=saved]').isVisible(), 30000),
    'the window says where it is'
  )
  const file = join(project, 'export', 'Specimens box.pdf')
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
