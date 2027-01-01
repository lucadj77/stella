// Prova delle scritte con i dati del progetto nella grafica di una scatola: {project.name} deve
// arrivare sul disegno da cui la finestra ricava il PDF, non solo nell'editor del template.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/boxFields.mjs
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { check, REPO, run, step, until } from './lib.mjs'

const electron = createRequire(import.meta.url)('electron')

await run(
  async ({ win }) => {
    step('a box whose artwork names the project')
    await win.locator('.area-tab', { hasText: 'Materials' }).click()
    await win
      .locator('[data-materials=home] .home-tile', { hasText: 'Deck box' })
      .getByText('Open', { exact: true })
      .click()
    const box = win.locator('.tuck-dialog')
    await box.waitFor()
    const drawn = () =>
      win.evaluate(() => document.querySelector('[data-tuck-panel="art"] svg')?.textContent ?? '')
    check(
      await until(async () => (await drawn()).includes('by Luca Di Gialleonardo'), 15000),
      'the drawing the PDF is made from has the author'
    )
    check((await drawn()).includes('Marvels simple 1.0'), 'and the name and version of the project')
  },
  (project) => {
    const r = spawnSync(
      electron,
      [REPO, '--no-sandbox', '--cli', 'box', project, 'Deck box', '--sets', 'Specimens'].concat(
        '--no-pdf',
        '--no-backup'
      ),
      { encoding: 'utf8', timeout: 150000 }
    )
    if (r.status !== 0) throw new Error('stella box failed: ' + r.stderr)
    const file = join(project, 'templates/Deck box.json')
    const tpl = JSON.parse(readFileSync(file, 'utf8'))
    const text = (name, y, value) => ({ type: 'text', name, x: 75, y, w: 60, h: 8, text: value })
    tpl.front.unshift(
      text('credit', 40, 'by {project.author}'),
      text('edition', 52, '{project.name} {project.version}')
    )
    writeFileSync(file, JSON.stringify(tpl, null, 2))
  }
)
