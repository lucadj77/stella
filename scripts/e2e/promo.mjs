// Prova dell'immagine promozionale: la apre dal menu del progetto, controlla la posa dei soli
// componenti, sposta e toglie un pezzo, passa alla disposizione di un tavolo di gioco, salva il
// PNG e ne controlla misura e contenuto; poi la apre dal tavolo, con i pezzi come stanno.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/promo.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, REPO, check, run, step, until } from './lib.mjs'

const FIX = join(REPO, 'scripts/e2e/fixtures')

await run(
  async ({ win, project }) => {
    const dialog = win.locator('.promo-dialog')
    const items = dialog.locator('[data-promo-item]')
    const ready = () => dialog.locator('.promo-preview[data-ready=yes]').isVisible()
    const shot = async (name) => {
      if (process.env.E2E_SHOTS)
        await win.screenshot({ path: join(process.env.E2E_SHOTS, name + '.png') })
    }

    step('open it from the Export menu')
    await win.locator('button', { hasText: /^▾$/ }).first().click()
    await win.getByText('Promotional image…', { exact: true }).click()
    await dialog.waitFor()
    check(await until(async () => (await items.count()) >= 6), 'the components are posed')
    check(await until(ready, 60000), 'and drawn')
    const sets = new Set(
      await items.evaluateAll((els) => els.map((e) => e.dataset.promoItem.split(':')[0]))
    )
    check(sets.size >= 3, 'with pieces of several sets')
    // le proporzioni vere: nell'anteprima il rapporto fra un tabellone e una carta è quello in mm
    const sizes = await items.evaluateAll((els) =>
      els.map((e) => {
        const img = e.querySelector('image')
        return { set: e.dataset.promoItem.split(':')[0], w: Number(img?.getAttribute('width')) }
      })
    )
    const widths = [...new Set(sizes.map((s) => Math.round(s.w)))]
    check(widths.length >= 2, 'in their real proportions (pieces of different sizes)')
    await shot('promo-components')

    step('the components of chosen sets, laid out and aligned')
    await dialog.locator('[data-promo=mode]').selectOption('spread')
    await dialog.locator('[data-promo=sets] label', { hasText: 'Specimens' }).waitFor()
    for (const label of await dialog.locator('[data-promo=sets] label').all())
      if (!(await label.innerText()).includes('Specimens')) await label.locator('input').uncheck()
    check(
      await until(async () => {
        const names = await items.evaluateAll((els) =>
          els.map((e) => e.dataset.promoItem.split(':')[0])
        )
        return names.length >= 5 && names.every((n) => n === 'Specimens')
      }),
      'only the chosen set, one piece per row of the sheet'
    )
    const turned = await items.evaluateAll((els) =>
      els.filter((e) => !/rotate\(0\)/.test(e.querySelector('g')?.getAttribute('transform') ?? ''))
    )
    check(turned.length === 0, 'all straight')
    check(await until(ready, 60000), 'and drawn')
    await shot('promo-spread')
    await dialog.locator('[data-promo=mode]').selectOption('components')
    for (const box of await dialog.locator('[data-promo=sets] input').all()) await box.check()
    check(await until(ready, 60000), 'back to the posed components')

    step('move a piece, flip it, remove it')
    const first = items.last()
    const at = await first.boundingBox()
    const before = await first.getAttribute('transform')
    await win.mouse.move(at.x + at.width / 2, at.y + at.height / 2)
    await win.mouse.down()
    await win.mouse.move(at.x + at.width / 2 + 60, at.y + at.height / 2 + 30, { steps: 5 })
    await win.mouse.up()
    check((await items.last().getAttribute('transform')) !== before, 'a dragged piece moves')
    const count = await items.count()
    await dialog.locator('[data-promo=flip]').click()
    check(await until(ready, 30000), 'a flipped piece shows its back')
    await dialog.locator('[data-promo=remove]').click()
    check((await items.count()) === count - 1, 'a removed piece leaves the picture')
    await dialog.locator('[data-promo=add]').click()
    check((await items.count()) === count, 'and one can be added')

    step('several pieces together')
    const places = () => items.evaluateAll((els) => els.map((el) => el.getAttribute('transform')))
    const was = await places()
    await dialog.locator('.promo-preview').focus()
    await win.keyboard.press(`${MOD}+a`)
    check(
      (await dialog.locator('.promo-item.selected').count()) === was.length,
      'all the pieces can be chosen at once'
    )
    await win.keyboard.press('Shift+ArrowRight')
    const now = await places()
    check(
      now.every((p, i) => p !== was[i]),
      'and they move together'
    )
    await win.keyboard.press('Shift+ArrowLeft')
    await win.keyboard.press('Escape')

    step('the arrangement of a game table')
    await dialog.locator('[data-promo=mode]').selectOption('table')
    check(await until(async () => (await items.count()) >= 5), 'the pieces of the table are shown')
    check(await until(ready, 60000), 'and drawn')
    check(
      (await dialog.locator('.promo-preview').locator('text, button').count()) === 0,
      'without texts or buttons of the table'
    )
    await dialog.locator('[data-promo=surface]').selectOption('felt')
    await shot('promo-table')

    step('save the picture')
    await dialog.locator('[data-promo=save]').click()
    const file = join(project, 'export', 'promo.png')
    check(await until(() => existsSync(file)), 'export/promo.png is written')
    const png = readFileSync(file)
    check(png.readUInt32BE(16) === 2400, 'at the width asked')
    check(Math.abs(png.readUInt32BE(20) - 1350) <= 1, 'in the shape asked (16:9)')
    check(png.length > 200000, 'and it is not an empty surface')
    if (process.env.E2E_SHOTS) copyFileSync(file, join(process.env.E2E_SHOTS, 'promo-saved.png'))
    await dialog.locator('[data-promo=save]').click()
    check(
      await until(() => existsSync(join(project, 'export', 'promo-2.png'))),
      'a second picture does not replace the first'
    )

    step('a tilted and turned shot, on marble with a warm lamp')
    await dialog.locator('[data-promo=surface]').selectOption('marble')
    await dialog.locator('[data-promo=light]').selectOption('warm')
    await dialog.locator('[data-promo=shot]').click()
    const photo = dialog.locator('.promo-shot')
    const drawn = async () => Number(await photo.getAttribute('data-drawn'))
    check(await until(async () => (await drawn()) > 0, 30000), 'the shot is drawn')
    const flat = await photo.evaluate((c) => c.toDataURL('image/jpeg', 0.3).length)
    await dialog.locator('[data-promo=tilt]').fill('48')
    await dialog.locator('[data-promo=turn]').fill('-28')
    const redraws = await drawn()
    check(
      await until(async () => (await drawn()) > redraws, 30000),
      'and drawn again when it changes'
    )
    await win.waitForTimeout(600)
    const tilted = await photo.evaluate((c) => c.toDataURL('image/jpeg', 0.3).length)
    check(tilted !== flat && tilted > 20000, 'the tilted shot is another picture')
    await shot('promo-shot')
    await dialog.locator('[data-promo=drag-move]').click()
    const box = await photo.boundingBox()
    const panned = await drawn()
    await win.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await win.mouse.down()
    await win.mouse.move(box.x + box.width / 2 - 50, box.y + box.height / 2 - 20, { steps: 4 })
    await win.mouse.up()
    check(await until(async () => (await drawn()) > panned, 30000), 'the view can be moved')
    await win.waitForTimeout(600)
    const moved = await photo.evaluate((c) => c.toDataURL('image/jpeg', 0.3).length)
    check(moved !== tilted, 'and the picture follows')
    await shot('promo-shot-moved')
    // su una finestra grande (E2E_SCALE, E2E_SIZE) segue l'immagine a misura piena: la si aspetta
    if (process.env.E2E_SCALE)
      await until(
        () =>
          win.evaluate(() =>
            performance.getEntriesByName('promo-shot').some((e) => e.detail.width > 1400)
          ),
        40000
      )
    const timings = await win.evaluate(() =>
      performance.getEntriesByName('promo-shot').map((e) => e.detail)
    )
    console.log(
      '  shot timings (ms): ' +
        timings
          .map(
            (m) =>
              `${m.fast ? 'draft' : m.width > 1400 ? 'full@' + m.width : 'fine'}${m.fresh ? '*' : ''} ${m.ms}`
          )
          .join(', ')
    )
    check(
      timings.some((m) => m.fast && !m.fresh),
      'while the view moves a quick draft is drawn, from what is already prepared'
    )
    await dialog.locator('[data-promo=save]').click()
    const third = join(project, 'export', 'promo-3.png')
    check(await until(() => existsSync(third)), 'the shot is saved')
    const shotPng = readFileSync(third)
    check(
      shotPng.readUInt32BE(16) === 2400 && shotPng.readUInt32BE(20) === 1350,
      'at the same size as the view from above'
    )
    if (process.env.E2E_SHOTS)
      copyFileSync(third, join(process.env.E2E_SHOTS, 'promo-shot-saved.png'))

    step('reopened, it remembers the arrangement')
    await win.locator('.dialog-close').last().click()
    await dialog.waitFor({ state: 'detached' })
    await win.locator('button', { hasText: /^▾$/ }).first().click()
    await win.getByText('Promotional image…', { exact: true }).click()
    await dialog.waitFor()
    check(
      (await dialog.locator('[data-promo=mode]').inputValue()) === 'table' &&
        (await dialog.locator('[data-promo=surface]').inputValue()) === 'marble' &&
        (await dialog.locator('.promo-shot').count()) === 1,
      'mode, surface and shot are as they were left'
    )
    await win.locator('.dialog-close').last().click()

    step('from the game table, with the pieces as they lie')
    await win.locator('.area-tabs button', { hasText: 'Playtest' }).click()
    await win.getByRole('button', { name: 'Open', exact: true }).click()
    await win.getByRole('button', { name: 'Start the game' }).waitFor({ timeout: 30000 })
    await win.locator('details.table-menu > summary').click()
    await win.locator('[data-promo=open]').click()
    await dialog.waitFor()
    check(await until(async () => (await items.count()) >= 5), 'the position of the table is shown')
    check(await until(ready, 60000), 'and drawn')
    await shot('promo-position')
  },
  (project) => {
    mkdirSync(join(project, 'tables'), { recursive: true })
    // il tavolo delle prove, con in più pedine, un meeple, un cubetto e un dischetto sul tabellone
    writeFileSync(
      join(project, 'tables/Marvels.table'),
      readFileSync(join(FIX, 'Marvels.table'), 'utf8').replace(
        /^die Die .*$/m,
        (line) =>
          `${line}\npiece pawn:#c0392b 60,250\npiece pawn:#2f6fde 250,40\npiece meeple:#27ae60 330,250\npiece cube:#f1c40f 20,120\npiece disc:#8e44ad 395,150`
      )
    )
  }
)
