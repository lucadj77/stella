// Prova del tavolo di gioco: apre un tavolo scritto a mano (fixtures/Marvels.table), muove una
// carta a mano e annulla, fa giocare una partita intera a due bot e lancia le partite fra bot.
// È la rete sotto TableView.tsx: va fatta passare prima e dopo ogni riordino di quel file.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/table.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { REPO, check, run, step, until } from './lib.mjs'

const FIX = join(REPO, 'scripts/e2e/fixtures')

await run(
  async ({ win, project }) => {
    const log = win.locator('.table-log li')
    const pieces = win.locator('.table-stage [data-piece]')

    step('open the game table')
    await win.locator('.area-tabs button', { hasText: 'Playtest' }).click()
    await win.getByRole('button', { name: 'Open', exact: true }).click()
    await win.getByRole('button', { name: 'Start the game' }).waitFor({ timeout: 30000 })
    check(
      await until(async () => (await pieces.count()) >= 7),
      'board, deck, die and market are on the table'
    )
    check(
      (await win.locator('.table-stage .table-cell').count()) === 22,
      'market and cabinets have their cells'
    )

    step('start the game and move a card by hand')
    await win.getByRole('button', { name: 'Start the game' }).click()
    await win.getByRole('button', { name: 'Next step' }).waitFor()
    await win.getByRole('button', { name: 'Next step' }).click()
    const before = await log.count()
    // la prima carta del mercato nella prima cella del gabinetto del giocatore 1
    const market = await win.locator('.table-stage .table-cell').nth(0).boundingBox()
    const cell = await win.locator('.table-stage .table-cell').nth(4).boundingBox()
    const card = { x: market.x, y: market.y, width: market.width, height: market.height }
    await win.mouse.move(card.x + card.width / 2, card.y + card.height / 2)
    await win.mouse.down()
    await win.mouse.move(cell.x + cell.width / 2, cell.y + cell.height / 2, { steps: 12 })
    await win.mouse.up()
    check(await until(async () => (await log.count()) > before), 'the move is in the list of moves')
    const after = await log.count()

    step('undo the move')
    await win.locator('.table-bar button', { hasText: '↶' }).click()
    check(await until(async () => (await log.count()) < after), 'the move is gone from the list')

    step('two bots play a whole game')
    await win.locator('details.table-menu > summary').click()
    await win.getByRole('button', { name: 'New game' }).click()
    await win.locator('details.table-menu > summary').click()
    await win.getByText('Names and colors').click()
    for (const i of [0, 1])
      await win.locator('select.table-bot-select').nth(i).selectOption({ label: 'Bot: Collector' })
    await win.locator('details.table-menu > summary').click()
    await win.getByRole('button', { name: 'Start the game' }).click()
    check(
      await until(() => win.getByText('Game over').first().isVisible(), 60000),
      'the game reaches its end'
    )
    check((await log.count()) >= 12, 'the bots moved in every round')

    step('the goal of the session goes in the summary of the playtest')
    await win.locator('[data-side-tab=notes]').click()
    await win.locator('[data-table=goal]').fill('Is the Collector too strong?')
    await win.locator('details.table-menu > summary').click()
    await win.getByRole('button', { name: 'End game…' }).click()
    const summary = () => {
      const dir = join(project, 'playtest')
      if (!existsSync(dir)) return ''
      return readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => readFileSync(join(dir, f), 'utf8'))
        .join('\n')
    }
    check(
      await until(() => summary().includes('## Goal of the session'), 15000),
      'the summary has the heading of the goal'
    )
    check(summary().includes('Is the Collector too strong?'), 'and the goal as written')
    await win
      .locator('[data-side-tab=moves]')
      .click()
      .catch(() => undefined)

    step('bot-only games')
    await win.locator('details.table-menu > summary').click()
    await win.getByRole('button', { name: 'Bot-only games…' }).click()
    const sim = win.locator('.table-sim-backdrop')
    await sim.getByRole('button', { name: 'Play', exact: true }).click()
    const report = await until(async () => {
      const text = await sim.innerText()
      return /\d+ games, \d+ played to the end/.test(text) && text
    }, 90000)
    if (process.env.E2E_SHOTS) console.log(report)
    const [, games, ended] = /(\d+) games, (\d+) played to the end/.exec(report || '') ?? []
    check(Number(games) > 0 && games === ended, `all the ${games} games are played to the end`)
    check(/Wins/.test(report), 'the report shows the wins')

    step('the same seed plays the same games')
    const single = sim.locator('details.table-sim-games')
    await single.waitFor({ timeout: 90000 })
    const numbers = () => sim.locator('.table-sim-table').first().innerText()
    const first = await numbers()
    await sim.getByRole('button', { name: 'keep this seed' }).click()
    const seed = await sim.locator('label', { hasText: 'Seed' }).locator('input').inputValue()
    check(/^\d+$/.test(seed), `the seed of the series is kept (${seed})`)
    await sim.getByRole('button', { name: 'Play', exact: true }).click()
    await single.waitFor({ timeout: 90000 })
    check((await numbers()) === first, 'the second series gives the same numbers')

    step('the story of one game')
    await single.locator('summary').click()
    check((await single.locator('tbody tr').count()) === Number(games), 'every game is listed')
    await single.getByRole('button', { name: 'Story 1', exact: true }).click()
    const lines = single.locator('.table-sim-story li')
    check(await until(async () => (await lines.count()) > 5), 'the story lists the moves')
    const told = await lines.first().innerText()
    check(/^Round 1 · /.test(told) && / → \d/.test(told), `with round, seat and points (${told})`)
    if (process.env.E2E_SHOTS) {
      await single.locator('.table-sim-story').scrollIntoViewIfNeeded()
      await win.screenshot({ path: process.env.E2E_SHOTS + '/story.png' })
    }
  },
  (project) => {
    mkdirSync(join(project, 'tables/bot'), { recursive: true })
    copyFileSync(join(FIX, 'Marvels.table'), join(project, 'tables/Marvels.table'))
    copyFileSync(join(FIX, 'Collector.bot'), join(project, 'tables/bot/Collector.bot'))
  }
)
