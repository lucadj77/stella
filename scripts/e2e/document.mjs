// Prova dei documenti: apre il regolamento dell'esempio, controlla che la pagina mostri testo e
// figure, scrive nel primo paragrafo, salva e controlla che nel file sia cambiata solo quella riga.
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
