// Prova dei pezzi della libreria condivisa: un livello del template va nella libreria della
// cartella condivisa, poi se ne inserisce una copia nel template.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/pieces.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(
  async ({ win, work }) => {
    const file = join(work, 'Base', 'stella-library.json')
    const rows = win.locator('.layers-list .layer-row')
    const dialog = win.locator('.pieces-dialog')
    const open = async () => {
      const toggle = win.locator('.editor-toolbar .area-toggle')
      if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click()
      await win.locator('.editor-toolbar button', { hasText: 'Library' }).first().click()
      await dialog.waitFor()
    }

    step('open the template and select a layer')
    await win.locator('.area-tabs button', { hasText: 'Components' }).click()
    await win.getByRole('button', { name: 'Template', exact: true }).first().click()
    await win.locator('.canvas-stage svg').first().waitFor({ timeout: 30000 })
    const shown = await rows.count()
    await rows.first().click()

    step('send it to the library of the shared folder')
    await open()
    check(
      await until(() => dialog.locator('[data-pieces=empty]').isVisible()),
      'the library has no pieces yet'
    )
    await dialog.locator('[data-pieces=name]').fill('Badge')
    await dialog.locator('[data-pieces=send]').click()
    check(
      await until(() => dialog.locator('[data-pieces=sent]').isVisible()),
      'the window says it is in the library'
    )
    const lib = JSON.parse(readFileSync(file, 'utf8'))
    check(Array.isArray(lib.pieces?.Badge?.layers), 'the piece is in the file of the shared folder')
    check(lib.styles['lib-title'] === 'bold size=14', 'and the rest of the library is still there')
    if (process.env.E2E_SHOTS) await win.screenshot({ path: process.env.E2E_SHOTS + '/pieces.png' })

    step('insert a copy in the template')
    await dialog.locator('[data-piece-name="Badge"] [data-pieces=insert]').click()
    check(await until(async () => !(await dialog.isVisible())), 'the window closes')
    check(
      await until(async () => (await rows.count()) > shown),
      'the template has the new layers: ' + (await rows.count()) + ' rows, ' + shown + ' before'
    )
  },
  (project) => {
    const work = join(project, '..')
    mkdirSync(join(work, 'Base'), { recursive: true })
    mkdirSync(join(work, 'ud'), { recursive: true })
    writeFileSync(
      join(work, 'Base', 'stella-library.json'),
      JSON.stringify({ version: 1, styles: { 'lib-title': 'bold size=14' }, variables: {} })
    )
    writeFileSync(
      join(work, 'ud', 'shared-folders.json'),
      JSON.stringify({ folders: { Base: join(work, 'Base') } })
    )
    const path = join(project, 'stella.json')
    const file = JSON.parse(readFileSync(path, 'utf8'))
    file.sharedFolders = ['Base']
    writeFileSync(path, JSON.stringify(file, null, 2))
  }
)
