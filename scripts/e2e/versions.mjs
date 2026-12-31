// Prova dell'elenco dei cambi da un backup: si fa un backup con un nome, si cambia una carta,
// e «Confronta… › Elenca i cambi…» dice a parole che cosa è cambiato e chi ha fatto il backup.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/versions.mjs
import { check, run, step, until } from './lib.mjs'

await run(async ({ win }) => {
  step('make a backup with a name')
  const made = await win.evaluate(() => window.api.createBackup('before the test'))
  check(made.label === 'before the test', 'the backup has its name')

  step('change a card')
  await win.locator('.home-chip[title="Specimens"]').click()
  await win.locator('.card-cell svg').first().waitFor({ timeout: 30000 })
  await win.locator('.card-cell').first().click()
  const name = win.locator('.card-form textarea, .card-form input[type=text]').nth(0)
  const before = await name.inputValue()
  await name.fill(before + ' II')
  await win.waitForTimeout(500)

  step('list the changes since the backup')
  const compare = win.getByRole('button', { name: 'Compare…', exact: true })
  if (!(await compare.isVisible()))
    await win
      .locator('button', { hasText: /^More ▾$/ })
      .first()
      .click()
  await compare.click()
  const dialog = win.locator('.dialog', { hasText: 'Compare with another version' })
  await dialog.getByText('before the test').click()
  await dialog.getByRole('button', { name: 'List the changes…' }).click()
  const list = win.locator('.changes-dialog')
  check(await until(() => list.isVisible(), 20000), 'the list opens')
  step('the changed card, before and after')
  const pairs = list.locator('[data-changes="pairs"]')
  check(await until(() => pairs.isVisible()), 'the changed cards are shown side by side')
  check((await pairs.locator('[data-pair="changed"]').count()) === 1, 'one changed card')
  check(
    await until(async () => (await pairs.locator('.pair-card > svg').count()) === 2, 20000),
    'drawn as it was and as it is now'
  )
  check(
    (await pairs.locator('.pair-mark').count()) >= 1,
    'the changed field is outlined on the cards'
  )
  const pairText = await pairs.innerText()
  check(
    pairText.includes(before) && pairText.includes(`${before} II`),
    'with the old and new value'
  )
  await win.waitForTimeout(800)
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: process.env.E2E_SHOTS + '/changes-pairs.png' })
  await list.locator('[data-changes="tab-list"]').click()
  const text = await list.innerText()
  check(text.includes('Components (1)'), 'one component changed')
  check(text.includes(`${before} → ${before} II`), 'with the value before and after')
  check(/Backup made by .+/.test(text), 'and it says who made the backup')
  check(!text.includes('Templates'), 'templates are not listed: none changed')

  step('copy as text')
  await list.getByRole('button', { name: 'Copy as text' }).click()
  check(
    await until(() => list.getByRole('button', { name: 'Copied' }).isVisible()),
    'the button confirms the copy'
  )
})
