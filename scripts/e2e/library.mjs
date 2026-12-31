// Prova della libreria di stili e variabili in una cartella condivisa: si prendono due voci nel
// progetto, la libreria cambia e l'avviso propone di aggiornare, poi si manda una variabile del
// progetto alla libreria (con la sua immagine).
//   npx electron-vite build && xvfb-run -a node scripts/e2e/library.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, run, step, until } from './lib.mjs'

const library = (gold) =>
  JSON.stringify({
    version: 1,
    styles: { 'lib-title': 'bold size=14' },
    variables: { 'lib-gold': { type: 'color', color: gold } }
  })

await run(
  async ({ win, project, work }) => {
    const file = join(work, 'Base', 'stella-library.json')
    const dialog = win.locator('.library-dialog')
    const row = (name) => dialog.locator('.library-row', { hasText: name })

    step('open the library from the variables of the project')
    await win.locator('.home-chip[title="Specimens"]').click()
    await win.getByRole('button', { name: 'Styles and variables' }).click()
    await win.locator('.section-manage').first().click()
    await win.getByRole('button', { name: 'Library…' }).first().click()
    check(await until(() => row('lib-gold').isVisible()), 'the library lists its entries')
    check((await row('lib-title').innerText()).includes('not in the project'), 'as new ones')

    step('take a style and a variable')
    await row('lib-title').locator('input').check()
    await row('lib-gold').locator('input').check()
    await dialog.getByRole('button', { name: 'Take 2' }).click()
    check(
      await until(async () =>
        (await row('lib-gold').innerText()).includes('same as in the project')
      ),
      'they are in the project'
    )
    await dialog.getByRole('button', { name: 'Close' }).click()
    await win.keyboard.press('Escape')
    await win.keyboard.press(`${MOD}+S`)
    const saved = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
    check(
      await until(() => saved().variables?.['lib-gold']?.color === '#c9a227'),
      'the project file has the variable'
    )
    check(saved().styles?.['lib-title'] === 'bold size=14', 'and the style')
    check(!!saved().library?.Base?.variables?.['lib-gold'], 'and remembers where they come from')

    step('the library changes')
    writeFileSync(file, library('#ffd700'))
    await win.evaluate(() => window.dispatchEvent(new Event('focus')))
    const banner = win.locator('.banner.library-updates')
    check(await until(() => banner.isVisible()), 'a notice says so')
    check((await banner.innerText()).includes('lib-gold'), 'and names the variable')
    await banner.getByRole('button', { name: 'Review…' }).click()
    check(
      await until(() => row('lib-gold').locator('input').isChecked()),
      'the changed entry is already chosen'
    )
    await dialog.getByRole('button', { name: 'Take 1' }).click()
    check(
      await until(async () => !(await banner.isVisible())),
      'after updating the notice goes away'
    )

    step('send a variable of the project to the library')
    await dialog.getByRole('tab', { name: 'Send to the library' }).click()
    const own = dialog.locator('.library-row.state-absent').first()
    const name = (await own.locator('.library-name').innerText()).trim()
    await own.locator('input').check()
    await dialog.getByRole('button', { name: 'Send 1' }).click()
    const onDisk = () => JSON.parse(readFileSync(file, 'utf8'))
    check(
      await until(() => name in { ...onDisk().styles, ...onDisk().variables }),
      `the library file has ${name}`
    )
    check(onDisk().variables['lib-gold'].color === '#ffd700', 'and keeps what it had')

    step('send a template to the library')
    const tpl = (name) => dialog.locator('div.library-row', { hasText: name })
    await tpl('specimen').first().getByRole('button', { name: /^Send/ }).click()
    check(
      await until(() => !!onDisk().templates?.specimen?.print),
      'the library file lists the template'
    )
    check(
      existsSync(join(work, 'Base', onDisk().templates.specimen.file)),
      'and its package is in the shared folder'
    )
    check(
      await until(async () =>
        (await tpl('specimen').first().innerText()).includes('same as in the library')
      ),
      'the project and the library now have the same template'
    )

    step('the template changes in the library')
    const moved = onDisk()
    moved.templates.specimen.print = 'changed-elsewhere'
    writeFileSync(file, JSON.stringify(moved))
    await dialog.getByRole('button', { name: 'Close' }).click()
    await win.evaluate(() => window.dispatchEvent(new Event('focus')))
    check(
      await until(async () => (await banner.innerText().catch(() => '')).includes('specimen')),
      'the notice names the template'
    )
    await banner.getByRole('button', { name: 'Review…' }).click()
    check(
      await until(async () =>
        (await tpl('specimen').first().innerText()).includes('changed in the library')
      ),
      'the library shows it as changed'
    )
    await tpl('specimen').first().getByRole('button', { name: /^Take/ }).click()
    const importing = win.locator('.dialog', { hasText: 'specimen' }).last()
    await importing
      .getByRole('button', { name: /^Import/ })
      .last()
      .click()
    check(
      await until(async () => !(await banner.isVisible())),
      'after taking it the notice goes away'
    )
  },
  (project) => {
    const work = join(project, '..')
    mkdirSync(join(work, 'Base'), { recursive: true })
    mkdirSync(join(work, 'ud'), { recursive: true })
    writeFileSync(join(work, 'Base', 'stella-library.json'), library('#c9a227'))
    writeFileSync(
      join(work, 'ud', 'shared-folders.json'),
      JSON.stringify({ folders: { Base: join(work, 'Base') } })
    )
    const path = join(project, 'stella.json')
    const file = JSON.parse(readFileSync(path, 'utf8'))
    file.sharedFolders = ['Base']
    writeFileSync(path, JSON.stringify(file, null, 2))
    if (!existsSync(path)) throw new Error('no project file')
  }
)
