// Prova dei documenti: apre il regolamento dell'esempio, controlla che la pagina mostri testo e
// figure, aggiunge il contenuto della scatola, scrive nel primo paragrafo, salva e controlla che nel file sia cambiata solo quella riga.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/document.mjs
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  const file = join(project, 'docs/Rules.md')
  const before = readFileSync(file, 'utf8').split('\n')

  step('open the rules')
  await win.locator('.area-tabs button', { hasText: 'Documents' }).click()
  await win.getByRole('button', { name: 'Open', exact: true }).first().click()
  const page = win.locator('.doc-page').first()
  await page.waitFor({ timeout: 30000 })
  check(
    await until(async () => (await page.locator('.doc-figure svg').count()) > 0),
    'the page draws the card of the anatomy'
  )
  check(
    (await page.innerText()).includes('COMPONENTS') ||
      (await page.innerText()).includes('Components'),
    'the page shows the titles'
  )

  step('add the contents of the box')
  await win.getByRole('button', { name: '+ Add' }).click()
  await win.getByText('Contents of the box', { exact: true }).click()
  const contents = page.locator('.doc-contents')
  check(await until(() => contents.isVisible()), 'the list is on the page')
  const listed = await contents.innerText()
  check(/10 Specimens/.test(listed) && /1 Die/.test(listed), 'it counts the cards and the die')
  await win.keyboard.press(`${MOD}+S`)
  check(
    await until(() => readFileSync(file, 'utf8').includes('```components')),
    'the block is in the file'
  )

  step('add the contents of the box with pictures')
  await win.getByRole('button', { name: '+ Add' }).click()
  await win.getByText('Contents of the box, with pictures', { exact: true }).click()
  const tiles = page.locator('.doc-contents-tile')
  check(await until(async () => (await tiles.count()) >= 2), 'one tile for each set')
  check(
    await until(async () => (await tiles.first().locator('svg').count()) > 0),
    'each tile draws a component'
  )
  check(/10 Specimens/.test(await tiles.first().innerText()), 'with the same count under it')
  await tiles.first().scrollIntoViewIfNeeded()
  if (process.env.E2E_SHOTS) await win.screenshot({ path: process.env.E2E_SHOTS + '/contents.png' })
  await win.keyboard.press(`${MOD}+S`)
  check(
    await until(() => readFileSync(file, 'utf8').includes('pictures: yes')),
    'the option is in the file'
  )

  step('edit the block: order, type, width and text beside')
  await win.getByRole('button', { name: 'Edit…' }).click()
  const dialog = win.locator('.contents-dialog')
  await dialog.waitFor()
  const line = (set) => dialog.locator(`.contents-line[data-set="${set}"]`)
  for (let i = 0; i < 6 && (await line('Die').locator('button').first().isEnabled()); i++)
    await line('Die').locator('button').first().click()
  await dialog.locator('[data-contents=kinds]').click()
  check(
    (await line('Specimens').locator('.contents-label').inputValue()) === 'cards Specimens',
    'the type is written before the name'
  )
  await line('Tokens').locator('.contents-label').fill('{coin|coins} of the realm')
  await dialog.locator('[data-contents=width]').fill('60')
  await dialog.locator('[data-contents=wrap]').selectOption('right')
  await dialog.locator('[data-contents=save]').click()
  check(
    await until(async () => /1 die Die/.test(await tiles.first().innerText())),
    'the die comes first, with its type'
  )
  check(
    /40 coins of the realm/.test(await page.locator('.doc-contents-pictures').innerText()),
    'the words follow the count'
  )
  const boxOf = await page.locator('.doc-contents-pictures').boundingBox()
  const pageBox = await page.boundingBox()
  check(boxOf.width < pageBox.width * 0.6, 'the block is narrower than the line')
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: process.env.E2E_SHOTS + '/contents-edited.png' })
  await win.keyboard.press(`${MOD}+S`)
  check(
    await until(() => {
      const now = readFileSync(file, 'utf8')
      return ['order: Die', 'width: 60%', 'wrap: right', 'Specimens = cards Specimens'].every((x) =>
        now.includes(x)
      )
    }),
    'order, width and wrap are in the file'
  )
  before.splice(0, before.length, ...readFileSync(file, 'utf8').split('\n'))

  step('write in the first paragraph')
  const para = page.getByText('A collecting game for 2-4 naturalists')
  await para.click()
  await win.keyboard.press('End')
  await win.keyboard.type(' E2E')
  check(
    await until(async () => (await page.innerText()).includes('E2E')),
    'the page shows the new text'
  )

  step('save and read the file')
  // senza uscire dal paragrafo: ⌘S deve salvare anche il testo che si sta scrivendo
  await win.keyboard.press(`${MOD}+S`)
  const after = await until(() => {
    const now = readFileSync(file, 'utf8').split('\n')
    return now.some((l) => l.includes('E2E')) && now
  })
  check(after, 'the new text is in docs/Rules.md')
  const changed = after.filter((l, i) => l !== before[i]).length
  check(after.length === before.length && changed === 1, 'only that line of the file changed')
})
