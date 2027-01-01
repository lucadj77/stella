// Prova dell'editor dei template: apre il template di un set, aggiunge un livello di testo,
// annulla e ripete, cambia una misura dalle proprietà, salva e controlla il file del template;
// poi torna alle carte e controlla che si disegnino ancora.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/template.mjs
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  const file = join(project, 'templates/specimen.json')
  const count = (layers) => layers.reduce((n, l) => n + 1 + count(l.children ?? []), 0)
  const onDisk = () => count(JSON.parse(readFileSync(file, 'utf8')).front)
  const start = onDisk()
  const rows = win.locator('.layers-list .layer-row')

  step('open the template of the Specimens')
  await win.locator('.area-tabs button', { hasText: 'Components' }).click()
  await win.getByRole('button', { name: 'Template', exact: true }).first().click()
  await win.locator('.canvas-stage svg').first().waitFor({ timeout: 30000 })
  const shown = await rows.count()
  check(shown > 10, 'the layers panel lists the layers')

  step('add a text layer, undo, redo')
  await win.locator('.editor-toolbar button', { hasText: 'Text' }).first().click()
  check(await until(async () => (await rows.count()) === shown + 1), 'the new layer is in the list')
  await win.locator('.canvas-stage').click({ position: { x: 5, y: 5 } })
  await win.keyboard.press(`${MOD}+Z`)
  check(await until(async () => (await rows.count()) === shown), 'undo removes it')
  await win.keyboard.press(`${MOD}+Shift+Z`)
  check(await until(async () => (await rows.count()) === shown + 1), 'redo brings it back')

  step('a sum written in a number field')
  await rows.first().click()
  const num = win
    .locator('.field:not(.disabled) input.num:not([disabled]):not(.bound):visible')
    .first()
  await num.click()
  await num.fill('12*3')
  await num.press('Enter')
  check(await until(async () => (await num.inputValue()) === '36'), 'becomes its result')
  await num.click()
  await num.fill('36/2 + 0,5')
  await num.press('Tab')
  check(await until(async () => (await num.inputValue()) === '18.5'), 'with the comma too')

  step('save and read the template file')
  await win.keyboard.press(`${MOD}+S`)
  check(await until(() => onDisk() === start + 1), 'the file has one more layer')

  step('back to the cards')
  await win.getByText('Cards', { exact: true }).click()
  await win.locator('.card-cell svg').first().waitFor({ timeout: 30000 })
  check(
    (await win.locator('.card-cell').count()) === 10,
    'the 10 cards are drawn with the new template'
  )
})
