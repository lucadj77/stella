// Prova dell'area Materiali: una scatola e un'immagine promozionale restano nel progetto con il
// loro nome e le loro scelte, si riaprono come erano, si duplicano e si eliminano, e il progetto
// salvato le tiene in stella.json.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/materials.mjs
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { check, REPO, run, step, until } from './lib.mjs'

const electron = createRequire(import.meta.url)('electron')

await run(async ({ win, project }) => {
  const tab = win.locator('.area-tab', { hasText: 'Materials' })
  const home = win.locator('[data-materials=home]')
  const tile = (name) => home.locator('.home-tile', { hasText: name })

  step('the Materials area, after Playtest')
  const tabs = await win.locator('.area-tab').allInnerTexts()
  check(tabs.map((x) => x.trim()).at(-1) === 'Materials', 'is the last tab: ' + tabs.join(' | '))
  await tab.click()
  await home.waitFor()
  check(
    (await home.locator('.home-new').count()) === 2,
    'with a tile for a new box and a new image'
  )

  step('a new box stays in the project when the window closes')
  await home.locator('.home-new', { hasText: 'New box or band' }).click()
  const box = win.locator('.tuck-dialog')
  await box.waitFor()
  await box.locator('[data-tuck=name]').fill('Travel box')
  await box.locator('[data-tuck=kind]').selectOption('lid')
  await box.locator('[data-tuck=slackD]').fill('4')
  await win.locator('.dialog-close').last().click()
  await box.waitFor({ state: 'detached' })
  check(await until(() => tile('Travel box').isVisible()), 'its tile is there')
  check(
    (await tile('Travel box').innerText()).includes('Box with a lid'),
    'and says what kind of box it is'
  )

  step('reopened, it is as it was left')
  await tile('Travel box').getByText('Open', { exact: true }).click()
  await box.waitFor()
  check(
    (await box.locator('[data-tuck=kind]').inputValue()) === 'lid',
    'the kind is the one chosen'
  )
  check((await box.locator('[data-tuck=slackD]').inputValue()) === '4', 'and so is the extra depth')
  await box.locator('[data-tuck=name]').fill('Big box')
  await win.locator('.dialog-close').last().click()
  await box.waitFor({ state: 'detached' })
  check(await until(() => tile('Big box').isVisible()), 'a new name renames it')
  check((await home.locator('.home-tile', { hasText: 'Travel box' }).count()) === 0, 'in place')

  step('a window closed without touching anything leaves nothing')
  await home.locator('.home-new', { hasText: 'New box or band' }).click()
  await box.waitFor()
  await win.locator('.dialog-close').last().click()
  await box.waitFor({ state: 'detached' })
  check(
    (await home.locator('.home-list').first().locator('.home-tile:not(.home-new)').count()) === 1,
    'no second box'
  )

  step('a promotional image stays too')
  await home.locator('.home-new', { hasText: 'New promotional image' }).click()
  const promo = win.locator('.promo-dialog')
  await promo.waitFor()
  await promo.locator('[data-promo=name]').fill('Cover shot')
  await promo.locator('[data-promo=surface]').selectOption('slate')
  await win.locator('.dialog-close').last().click()
  await promo.waitFor({ state: 'detached' })
  check(await until(() => tile('Cover shot').isVisible()), 'its tile is there')
  await tile('Cover shot').getByText('Open', { exact: true }).click()
  await promo.waitFor()
  check(
    (await promo.locator('[data-promo=surface]').inputValue()) === 'slate',
    'reopened, the surface is the one chosen'
  )
  await win.locator('.dialog-close').last().click()
  await promo.waitFor({ state: 'detached' })
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: join(process.env.E2E_SHOTS, 'materials.png') })

  step('duplicate and delete')
  await tile('Cover shot').click({ button: 'right' })
  await win.getByText('Duplicate', { exact: true }).click()
  check(await until(() => tile('Cover shot 2').isVisible()), 'the copy takes a number')
  await tile('Cover shot 2').click({ button: 'right' })
  await win.getByText('Delete', { exact: true }).click()
  await win
    .locator('button', { hasText: /^Delete$/ })
    .last()
    .click()
  check(
    await until(async () => (await tile('Cover shot 2').count()) === 0),
    'and goes away when deleted'
  )

  step('saved with the project')
  await win.keyboard.press('Control+s')
  const read = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8'))
  check(await until(() => read().boxes?.[0]?.name === 'Big box'), 'stella.json keeps the box')
  const file = read()
  check(file.boxes[0].spec.kind === 'lid' && file.boxes[0].spec.slackD === 4, 'with its choices')
  check(
    file.promos?.length === 1 && file.promos[0].scene.surface === 'slate',
    'and the image with its scene'
  )
  check(file.promos[0].scene.items.length > 0, 'pieces included')
  check(
    String(file.promos[0].scene.thumb ?? '').startsWith('data:image/jpeg'),
    'and a small picture for its tile'
  )
  check((await tile('Cover shot').locator('img.home-promo-thumb').count()) === 1, 'shown on it')

  step('the saved image drawn again from the command line')
  const stella = (...args) =>
    spawnSync(electron, [REPO, '--no-sandbox', '--cli', 'promo', project, ...args], {
      encoding: 'utf8',
      timeout: 150000
    })
  let r = stella('--list')
  check(r.status === 0 && /Cover shot: /.test(r.stdout), 'the command lists it: ' + r.stdout.trim())
  r = stella('Cover shot', '--width', '800')
  const png = join(project, 'export', 'Cover shot.png')
  check(r.status === 0 && existsSync(png), 'and draws it in export/Cover shot.png')
  if (existsSync(png)) {
    const data = readFileSync(png)
    check(data.readUInt32BE(16) === 800, 'as wide as asked: ' + data.readUInt32BE(16))
  }
  r = stella('Cover shot', '--mode', 'spread')
  check(r.status !== 0 && /composes a new image/.test(r.stderr), 'a new composition is refused')
  r = stella('Nothing')
  check(r.status !== 0 && /Cover shot/.test(r.stderr), 'a wrong name lists the saved ones')
})
