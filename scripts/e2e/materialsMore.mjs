// Prova di Materiali, seconda parte: le schede hanno la loro figura, la grafica di una scatola si
// lavora sotto Materiali, i set entrano piegati, un documento semplice fa da regolamento, il PDF
// della stessa scatola si riscrive, e la scatola eliminata porta via il template della grafica.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/materialsMore.mjs
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { check, REPO, run, step, until } from './lib.mjs'

const electron = createRequire(import.meta.url)('electron')

await run(
  async ({ win, project }) => {
    const home = win.locator('[data-materials=home]')
    const tile = (name) => home.locator('.home-tile', { hasText: name })
    const box = win.locator('.tuck-dialog')
    const sizeText = () => box.locator('[data-tuck=size]').innerText()

    step('the tile of a box shows its artwork')
    await win.locator('.area-tab', { hasText: 'Materials' }).click()
    await home.waitFor()
    check(
      await until(async () => (await tile('Deck box').locator('.manage-thumb').count()) === 1),
      'the artwork template is drawn on the tile'
    )

    step('the artwork is edited under Materials')
    await tile('Deck box').getByText('Open', { exact: true }).click()
    await box.waitFor()
    await box.locator('[data-tuck=draw]').click()
    await win.locator('[data-box-art-back]').waitFor()
    const active = await win.locator('.area-tab.on').innerText()
    check(active.trim() === 'Materials', 'the bar marks Materials: ' + active.trim())
    await win.locator('[data-box-art-back]').click()
    await box.waitFor()

    step('a set goes in folded')
    const flat = await sizeText()
    await box.locator('[data-tuck-set-fold="Specimens"]').selectOption('1')
    check(await until(async () => (await sizeText()) !== flat), 'the size changes: ' + flat)
    const folded = await sizeText()
    check(/ 45\.5 /.test(folded), 'the longer side is halved: ' + folded)
    await box.locator('[data-tuck-set-fold="Specimens"]').selectOption('0')
    check(await until(async () => (await sizeText()) === flat), 'and flat again it goes back')

    step('a simple document as a rulebook')
    await box.locator('[data-tuck-book="Rules"]').check()
    const pages = box.locator('[data-tuck-pages="Rules"]')
    check(await until(() => pages.isVisible()), 'it asks how many pages it has')
    check(Number(await pages.inputValue()) >= 1, 'with an estimate: ' + (await pages.inputValue()))
    await box.locator('[data-tuck-fold="Rules"]').selectOption('2')
    check(
      await until(async () => / 106\.5 /.test(await sizeText())),
      'the box grows to its A5 page folded in four: ' + (await sizeText())
    )
    const thin = await box.locator('[data-tuck-book-size="Rules"]').innerText()
    await pages.fill('40')
    check(
      await until(
        async () => (await box.locator('[data-tuck-book-size="Rules"]').innerText()) !== thin
      ),
      'and more pages make it thicker'
    )

    step('the PDF of the same box is written over')
    const savedText = () =>
      box
        .locator('[data-tuck=saved]')
        .innerText()
        .catch(() => '')
    await box.locator('[data-tuck=save]').click()
    check(await until(async () => !!(await savedText()), 30000), 'saved once')
    await box.locator('[data-tuck-book="Rules"]').uncheck()
    await box.locator('[data-tuck=save]').click()
    check(await until(async () => !!(await savedText()), 30000), 'and saved again')
    const pdfs = readdirSync(join(project, 'export')).filter((f) => f.endsWith('.pdf'))
    check(pdfs.length === 1 && pdfs[0] === 'Deck box box.pdf', 'one file: ' + pdfs.join(', '))

    step('a deleted box takes its artwork with it')
    await win.locator('.dialog-close').last().click()
    await box.waitFor({ state: 'detached' })
    await win.locator('.area-tab', { hasText: 'Materials' }).click()
    await home.waitFor()
    await tile('Deck box').click({ button: 'right' })
    await win.getByText('Delete', { exact: true }).click()
    await win
      .locator('button', { hasText: /^Delete$/ })
      .last()
      .click()
    check(await until(async () => (await tile('Deck box').count()) === 0), 'the tile goes')
    await win.keyboard.press('Control+s')
    const read = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
    check(await until(() => !read().boxes), 'stella.json has no boxes')
    check(
      await until(() => !existsSync(join(project, 'templates/Deck box.json'))),
      'and the template file is gone'
    )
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
  }
)
