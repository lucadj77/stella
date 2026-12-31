// Prova dei playtest al tavolo vero: compila il modulo «Annota una partita al tavolo vero»,
// salva e controlla il riassunto mostrato e i file scritti in playtest/.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/playtest.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until } from './lib.mjs'

await run(async ({ win, project }) => {
  step('open the form from the Playtest area')
  await win.locator('.area-tabs button', { hasText: 'Playtest' }).click()
  await win.getByRole('button', { name: 'Note a game at a real table…' }).click()
  const form = win.locator('.physical-form')
  await form.waitFor()
  const save = win.getByRole('button', { name: 'Save the playtest' })
  check(await save.isDisabled(), 'saving waits for a player name')

  step('fill it in and save')
  await form.locator('input[type=number]').nth(0).fill('40')
  await form.getByPlaceholder('What did you want to find out').fill('Is the market too slow?')
  await form.getByPlaceholder('Player 1').fill('Anna')
  await form.getByPlaceholder('Player 2').fill('Bruno')
  await form.getByPlaceholder('Points').nth(0).fill('12')
  await form.getByPlaceholder('Points').nth(1).fill('15')
  await form.getByText('went first').nth(1).click()
  await form.locator('textarea').nth(1).fill('- the die decides too much\n- nobody trades')
  if (process.env.E2E_SHOTS)
    await win.screenshot({ path: join(process.env.E2E_SHOTS, 'physical.png') })
  await save.click()

  step('the summary opens and the files are in playtest/')
  check(
    await until(() => win.getByText('Is the market too slow?').first().isVisible()),
    'the summary shows the goal'
  )
  check(await win.getByText('Bruno went first.').first().isVisible(), 'and who went first')
  const dir = join(project, 'playtest')
  const files = readdirSync(dir)
  const md = files.find((f) => f.endsWith('real table.md'))
  check(md && files.includes(md.replace(/\.md$/, '.jsonl')), 'summary and log are written')
  const text = readFileSync(join(dir, md), 'utf8')
  check(
    text.includes('(40 minutes)') && text.includes('Bruno went first'),
    'the summary has length and first player'
  )
  check(text.includes('| Points | 12 | 15 |'), 'and the points')
  check(text.includes('- the die decides too much\n- nobody trades'), 'and the notes as a list')
  const head = JSON.parse(
    readFileSync(join(dir, md.replace(/\.md$/, '.jsonl')), 'utf8').split('\n')[0]
  )
  check(head.data?.Specimens?.rows.length === 10, 'the log keeps the data of the sets')
})
