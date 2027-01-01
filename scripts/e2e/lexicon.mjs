// Prova del controllo del lessico: un documento con una parola scritta in due modi e una parola
// quasi uguale a un'altra; la scelta entra nel lessico del progetto (stella.json) e la riga sparisce.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/lexicon.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, run, step, until, MOD } from './lib.mjs'

await run(
  async ({ win, project }) => {
    const lexicon = () => JSON.parse(readFileSync(join(project, 'stella.json'), 'utf8')).lexicon

    step('open the check from the search of the functions')
    await win.getByText('Search a function…').click()
    await win.keyboard.type('wording')
    await win.getByText('Check the wording').first().click()
    const dialog = win.locator('.lexicon-dialog')
    await dialog.waitFor()
    const row = (word) => dialog.locator(`[data-lexicon-row="${word}"]`)
    check(await until(() => row('quartz').isVisible()), 'the word without its capital is listed')
    check(
      (await row('quartz').innerText()).includes('Wording test'),
      'with the document where it is'
    )
    check(await row('Cabniet').isVisible(), 'and the word one typo away from a common one')
    if (process.env.E2E_SHOTS)
      await win.screenshot({ path: join(process.env.E2E_SHOTS, 'lexicon.png') })

    step('choose the word to use')
    await row('quartz').locator('[data-lexicon=use]').click()
    check(
      await until(() =>
        dialog.locator('[data-lexicon-kind=avoid] [data-lexicon-row="quartz"]').isVisible()
      ),
      'the line moves among the words the project does not use'
    )
    check(
      await dialog.locator('[data-lexicon-word="Quartz"]').isVisible(),
      'and the word is in the wording of the project'
    )

    step('a word not to use, written by hand')
    await dialog.locator('[data-lexicon=add]').click()
    const last = dialog.locator('.lexicon-word').last()
    await last.locator('input').nth(0).fill('discard')
    await last.locator('input').nth(1).fill('throw away')
    await last.locator('input').nth(1).blur()
    check(await until(() => row('throw away').isVisible()), 'its uses are listed')

    step('save: the wording is in stella.json')
    await win.keyboard.press('Escape')
    await win.keyboard.press(`${MOD}+S`)
    check(
      await until(() => (lexicon() ?? []).some((e) => e.term === 'Quartz')),
      'the chosen word is saved'
    )
    check(
      lexicon().some((e) => e.term === 'discard' && e.avoid.includes('throw away')),
      'with the word not to use'
    )
  },
  (project) => {
    writeFileSync(
      join(project, 'docs', 'Wording test.md'),
      [
        '# Wording test',
        '',
        'Each player takes 2 Quartz. Then you may spend 1 Quartz to draw.',
        'At the end, the player with more quartz wins.',
        '',
        'Put the card in your cabinet. A cabinet holds five cards. Each cabinet is private.',
        'Score the Cabniet last.',
        '',
        'You may discard a card, or throw away two.'
      ].join('\n')
    )
  }
)
