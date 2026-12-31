// Prova del lavoro in più persone sulla stessa cartella: il progetto risulta aperto su un altro
// computer, un file cambia fuori da Stella (avviso e ricarica) e un salvataggio dell'app non
// viene scambiato per un cambio di qualcun altro.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/shared.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, run, step, until } from './lib.mjs'

await run(
  async ({ win, project }) => {
    const changed = win.locator('.banner.data-changed')
    const file = join(project, 'templates/specimen.json')

    step('the project is open on another computer')
    const other = win.locator('.banner.open-elsewhere')
    check(await until(() => other.isVisible()), 'a notice says so')
    check(
      (await other.innerText()).includes('Studio-Anna (anna)'),
      'with the computer and the user'
    )
    await other.locator('.banner-close').click()
    check(await until(async () => !(await other.isVisible())), 'and it can be closed')

    step('saving in the app is not a change from outside')
    await win.locator('.area-tabs button', { hasText: 'Components' }).click()
    await win.getByRole('button', { name: 'Template', exact: true }).first().click()
    await win.locator('.canvas-stage svg').first().waitFor({ timeout: 30000 })
    await win.locator('.editor-toolbar button', { hasText: 'Text' }).first().click()
    const before = readFileSync(file, 'utf8')
    await win.keyboard.press(`${MOD}+S`)
    check(await until(() => readFileSync(file, 'utf8') !== before), 'the template is saved')
    await win.waitForTimeout(5000)
    check(!(await changed.isVisible()), 'no notice after the app saved')

    step('someone else changes a template')
    const t = JSON.parse(readFileSync(file, 'utf8'))
    t.cornerRadius = 5
    writeFileSync(file, JSON.stringify(t, null, 2))
    check(await until(() => changed.isVisible(), 10000), 'the notice appears')
    check((await changed.innerText()).includes('templates/specimen.json'), 'and names the file')

    step('reload')
    await changed.getByRole('button', { name: 'Reload' }).click()
    check(await until(async () => !(await changed.isVisible())), 'the notice goes away')
    await win.locator('.area-tabs button', { hasText: 'Components' }).click()
    await win.getByRole('button', { name: 'Template', exact: true }).first().click()
    check(
      await until(async () =>
        (
          await win.locator('.properties input').evaluateAll((els) => els.map((e) => e.value))
        ).includes('5')
      ),
      'the template shows the value written by the other person'
    )
  },
  (project) =>
    writeFileSync(
      join(project, '.stella-app'),
      JSON.stringify({
        pid: 1,
        dirty: false,
        host: 'Studio-Anna',
        user: 'anna',
        at: Date.now() + 20000
      })
    )
)
