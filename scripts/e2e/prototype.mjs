// Prova del componente da immagini già pronte: una cartella di immagini diventa un set con una
// carta per immagine e l'ultima come retro; poi le stesse immagini tagliate in griglia.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/prototype.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until, MOD } from './lib.mjs'

await run(
  async ({ win, project }) => {
    const file = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
    const open = async () => {
      await win.getByText('Search a function…').click()
      await win.keyboard.type('ready images')
      await win.getByText('Component from ready images').first().click()
      const dialog = win.locator('.proto-dialog')
      await dialog.waitFor()
      return dialog
    }
    const save = async () => {
      await win.keyboard.press(`${MOD}+s`)
      await until(() => win.getByRole('button', { name: 'Saved' }).isVisible(), 15000)
    }

    step('one card per image, the last one as the back')
    let dialog = await open()
    await dialog.locator('[data-proto=name]').fill('Proto')
    await dialog.locator('[data-proto=folder]').selectOption('images/proto')
    await dialog.locator('[data-proto=back]').check()
    const summary = dialog.locator('[data-proto=summary]')
    check(
      await until(async () => (await summary.innerText().catch(() => '')).startsWith('2 cards')),
      'two cards and a back: ' + (await summary.innerText().catch(() => 'no summary'))
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype.png') })
    await dialog.locator('[data-proto=create]').click()
    check(await until(async () => !(await dialog.isVisible())), 'the window closes')
    check(
      await until(async () => (await win.locator('.card-cell, .grid-card').count()) >= 2, 15000),
      'the new set shows its cards'
    )
    await win.screenshot({ path: join(process.env.E2E_SHOTS ?? '/tmp', 'prototype-set.png') })
    await save()
    const set = file().sets.find((s) => s.name === 'Proto')
    check(!!set && set.template === 'Proto', 'the set is in stella.json with its template')
    const tpl = JSON.parse(readFileSync(join(project, 'templates', 'Proto.json'), 'utf8'))
    check(
      tpl.front.some((l) => l.type === 'image' && l.name === 'image'),
      'the template has the image layer'
    )
    check(
      tpl.back.some((l) => l.type === 'image' && l.src === 'images/proto/zz-back'),
      'and the back with the last image'
    )

    step('the same images as sheets, cut two by two')
    dialog = await open()
    await dialog.locator('[data-proto=name]').fill('Cut')
    await dialog.locator('[data-proto=folder]').selectOption('images/proto')
    await dialog.locator('[data-proto=mode]').selectOption('sheets')
    await dialog.locator('[data-proto=cols]').fill('2')
    await dialog.locator('[data-proto=rows]').fill('2')
    check(
      await until(async () => (await dialog.locator('.proto-cell').count()) === 4),
      'the preview shows the four cells'
    )
    await dialog.locator('[data-proto=create]').click()
    check(await until(async () => !(await dialog.isVisible()), 30000), 'the window closes')
    // le carte mostrano i ritagli: il progetto deve conoscere le immagini appena scritte
    check(
      await until(async () => (await win.locator('.card-grid svg image').count()) >= 12),
      'the cards show the cut pictures: ' + (await win.locator('.card-grid svg image').count())
    )
    await save()
    const dir = join(project, 'assets', 'images', 'Cut')
    const pieces = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')) : []
    check(pieces.length === 12, 'twelve pieces are in the project: ' + pieces.length)
    check(
      file().sets.some((s) => s.name === 'Cut'),
      'and the second set is in stella.json'
    )
  },
  (project) => {
    const from = join(project, 'assets', 'illustrations')
    const to = join(project, 'assets', 'images', 'proto')
    mkdirSync(to, { recursive: true })
    copyFileSync(join(from, 'chameleon.jpg'), join(to, 'card-1.jpg'))
    copyFileSync(join(from, 'flying-frog.jpg'), join(to, 'card-2.jpg'))
    copyFileSync(join(from, 'topaz-hummingbird.jpg'), join(to, 'zz-back.jpg'))
  }
)
