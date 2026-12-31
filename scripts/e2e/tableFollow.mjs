// Prova della partita a turni da una cartella condivisa: la partita salvata viene riscritta da
// fuori (come farebbe un altro computer) e il tavolo aperto ne prende le mosse; se le due storie
// non combaciano, questa prosegue con un altro nome.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/tableFollow.mjs
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { REPO, check, run, step, until, MOD } from './lib.mjs'

const FIX = join(REPO, 'scripts/e2e/fixtures')

await run(
  async ({ win, project }) => {
    const games = join(project, 'games')
    const files = () => readdirSync(games).filter((f) => f.endsWith('.json'))
    const read = (f) => JSON.parse(readFileSync(join(games, f), 'utf8'))

    step('a game with one move, saved')
    await win.evaluate(() => localStorage.setItem('table.followEvery', '700'))
    await win.locator('.area-tabs button', { hasText: 'Playtest' }).click()
    await win.getByRole('button', { name: 'Open', exact: true }).click()
    await win.getByRole('button', { name: 'Start the game' }).waitFor({ timeout: 30000 })
    await win.getByRole('button', { name: 'Start the game' }).click()
    await win.getByRole('button', { name: 'Next step' }).waitFor()
    await win.getByRole('button', { name: 'Next step' }).click()
    const log = win.locator('.table-log li')
    const market = await win.locator('.table-stage .table-cell').nth(0).boundingBox()
    const cell = await win.locator('.table-stage .table-cell').nth(4).boundingBox()
    const before = await log.count()
    await win.mouse.move(market.x + market.width / 2, market.y + market.height / 2)
    await win.mouse.down()
    await win.mouse.move(cell.x + cell.width / 2, cell.y + cell.height / 2, { steps: 12 })
    await win.mouse.up()
    await until(async () => (await log.count()) > before)
    const moved = await log.count()
    await win.keyboard.press(`${MOD}+s`)
    check(await until(() => existsGame(files)), 'the game is in the games folder')
    const name = files()[0]
    const full = readFileSync(join(games, name), 'utf8')
    check(!!read(name).glance?.round, 'the file says the round, for the list of saved games')

    step('the other computer is one move ahead')
    // qui si torna indietro di una mossa: il file di prima, rimesso, è «più avanti» di questo tavolo
    await win.locator('.table-bar button', { hasText: '↶' }).click()
    await until(async () => (await log.count()) < moved)
    await until(() => read(name).actions.length < JSON.parse(full).actions.length, 8000)
    await win.waitForTimeout(3200)
    writeFileSync(join(games, name), full)
    check(
      await until(async () => (await log.count()) === moved, 12000),
      'the move played elsewhere arrives on this table'
    )
    check(
      await until(
        () =>
          win
            .getByText(/played on another computer/)
            .first()
            .isVisible(),
        4000
      ),
      'and the table says so'
    )

    step('two stories from the same game')
    await win.waitForTimeout(3200)
    const other = JSON.parse(full)
    other.actions[other.actions.length - 1].at = new Date(Date.now() + 60000).toISOString()
    other.actions.push({ ...other.actions[other.actions.length - 1] })
    writeFileSync(join(games, name), JSON.stringify(other))
    check(
      await until(
        () =>
          win
            .getByText(/two computers at the same time/)
            .first()
            .isVisible(),
        12000
      ),
      'the table says the game was played in two places'
    )
    check(
      await until(() => files().length === 2, 8000),
      'and this one goes on in a file of its own: ' + files().join(', ')
    )
    check(read(name).actions.length === other.actions.length, 'the other story is left as it was')
  },
  (project) => {
    mkdirSync(join(project, 'tables/bot'), { recursive: true })
    copyFileSync(join(FIX, 'Marvels.table'), join(project, 'tables/Marvels.table'))
  }
)

function existsGame(files) {
  try {
    return files().length === 1
  } catch {
    return false
  }
}
