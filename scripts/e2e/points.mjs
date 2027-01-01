// Prova dei punti aperti: uno sul progetto dalla Panoramica, uno su un componente dal menu
// della carta; controlla il file notes/points.json, il pallino sulla carta e la chiusura.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/points.mjs
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  const file = join(project, 'notes', 'points.json')
  const saved = () => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).points : [])

  step('a point on the whole project, from the Overview')
  await win.locator('.area-tabs button', { hasText: 'Overview' }).click()
  await win.locator('.home-points').click()
  const dialog = win.locator('.points-dialog')
  await dialog.waitFor()
  check(await dialog.locator('[data-points=add]').isDisabled(), 'adding waits for a text')
  await dialog.locator('[data-points=text]').fill('Is the game too long with five players?')
  await dialog.locator('[data-points=add]').click()
  check(await until(() => saved().length === 1), 'the point is written in notes/points.json')
  check(saved()[0].set === undefined && saved()[0].at, 'on the whole project, with its date')
  check(
    await until(async () => (await dialog.locator('.points-row').count()) === 1),
    'and listed in the window'
  )
  await win.keyboard.press('Escape')
  check(
    await until(async () => (await win.locator('.home-points').innerText()).includes('(1)')),
    'the Overview button counts it'
  )

  step('a point on a component, from the menu of its card')
  await win.locator('.home-chip[title="Specimens"]').click()
  await win.locator('.card-cell svg').first().waitFor({ timeout: 30000 })
  await win.locator('.card-cell').nth(2).click({ button: 'right' })
  await win.getByText('Add an open point…').click()
  await dialog.waitFor()
  await dialog.locator('[data-points=text]').fill('Too strong with two players?')
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: join(process.env.E2E_SHOTS, 'points.png') })
  await dialog.locator('[data-points=add]').click()
  check(await until(() => saved().length === 2), 'the second point is saved')
  const on = saved().find((p) => p.set)
  check(on?.set === 'Specimens' && on.row === 3, 'on the third specimen')
  await win.keyboard.press('Escape')
  check(
    await until(
      async () => (await win.locator('.card-cell').nth(2).locator('.points-dot').count()) === 1
    ),
    'the card shows the dot'
  )
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: join(process.env.E2E_SHOTS, 'points-dot.png') })

  step('closing the point')
  await win.locator('.card-cell').nth(2).click({ button: 'right' })
  await win.getByText('Add an open point…').click()
  await dialog.locator(`[data-point="${on.id}"] input[type=checkbox]`).click()
  check(
    await until(() => !!saved().find((p) => p.id === on.id)?.done),
    'the point is closed in the file'
  )
  await win.keyboard.press('Escape')
  check(
    await until(
      async () => (await win.locator('.card-cell').nth(2).locator('.points-dot').count()) === 0
    ),
    'and the dot goes away'
  )
})
