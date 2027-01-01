// Misura (non prova): quanto ci mette un documento avanzato con molto testo che continua su più
// pagine ad aprirsi e a seguire la scrittura. Il progetto arriva da DOC_BENCH (una cartella con
// un set di pagine «Rulebook» già riempito).
//   DOC_BENCH=/tmp/doc-bench xvfb-run -a node scripts/e2e/docSpeed.mjs
import { cpSync } from 'node:fs'
import { join } from 'node:path'
import { run, step, until } from './lib.mjs'

const BENCH = process.env.DOC_BENCH
const SHOTS = process.env.E2E_SHOTS
if (!BENCH) throw new Error('DOC_BENCH is not set')

await run(
  async ({ win }) => {
    const shot = async (name) => SHOTS && win.screenshot({ path: join(SHOTS, name + '.png') })
    step('open the advanced document')
    if (!process.env.DOC_NAME)
      await win.getByRole('button', { name: 'Documents', exact: true }).first().click()
    await win.evaluate(() => {
      window.__long = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__long.push(Math.round(e.duration))
      }).observe({ entryTypes: ['longtask'] })
    })
    const busy = async () => {
      const list = await win.evaluate(() => window.__long.splice(0))
      return `${list.length} long tasks, ${list.reduce((a, b) => a + b, 0)} ms blocked, longest ${Math.max(0, ...list)} ms`
    }
    const t0 = Date.now()
    if (process.env.DOC_NAME)
      await win.locator(`.home-chip[title="${process.env.DOC_NAME}"]`).first().click()
    else await win.getByRole('button', { name: 'Open', exact: true }).nth(1).click()
    await until(async () => (await win.locator('.card-cell svg').count()) >= 3, 90000)
    console.log(`  first pages shown after ${Date.now() - t0} ms`)
    await win.waitForTimeout(6000)
    console.log('  opening: ' + (await busy()))
    await shot('doc-2')
    step('open the first page of text and type in it')
    await win.locator('.card-cell').nth(1).click()
    await win.waitForTimeout(3000)
    console.log('  choosing a page: ' + (await busy()))
    await shot('doc-3')
    const form = win.locator('.card-form')
    await form.locator('.write-field-open[data-column=text]').click()
    await win.waitForTimeout(5000)
    console.log('  opening the text: ' + (await busy()))
    await shot('doc-4')
    await win.mouse.click(700, 260)
    await win.waitForTimeout(2500)
    console.log('  entering a paragraph: ' + (await busy()))
    console.log(
      '  editables: ' +
        (await win
          .locator('[contenteditable=true], textarea')
          .evaluateAll((els) =>
            els
              .map(
                (e) => e.tagName + '.' + e.className + ':' + (e.textContent || e.value || '').length
              )
              .join(' | ')
          ))
    )
    await shot('doc-4b')
    await win.waitForTimeout(1500)
    await busy()
    const t1 = Date.now()
    for (const ch of 'A few words typed here. ') {
      await win.keyboard.type(ch)
      await win.waitForTimeout(120)
    }
    await win.waitForTimeout(2500)
    console.log(`  typing 24 letters (${Date.now() - t1} ms with the pauses): ` + (await busy()))
    await shot('doc-5')
    // a capo e una riga nuova: il gesto di chi scrive un regolamento
    for (let i = 0; i < 3; i++) {
      await win.keyboard.press('Enter')
      await win.waitForTimeout(700)
      const e = await busy()
      for (const ch of 'New line. ') {
        await win.keyboard.type(ch)
        await win.waitForTimeout(120)
      }
      await win.waitForTimeout(1500)
      console.log(`  new line ${i + 1}: Enter = ${e}; ten letters = ` + (await busy()))
    }
    await shot('doc-5b')
    step('leave the paragraph (the text is saved), then write in the code')
    await win.mouse.click(700, 520)
    await win.waitForTimeout(4000)
    console.log('  leaving the paragraph for another: ' + (await busy()))
    await win.keyboard.type('More')
    await win.mouse.click(700, 700)
    await win.waitForTimeout(4000)
    console.log('  a second paragraph changed: ' + (await busy()))
    await win.getByRole('button', { name: 'Show code', exact: true }).click()
    await win.waitForTimeout(3000)
    console.log('  showing the code: ' + (await busy()))
    const code = process.env.DOC_NAME
      ? win.locator('textarea').last()
      : win.locator('textarea').filter({ hasText: 'Section 1' }).last()
    await code.click()
    await win.waitForTimeout(1000)
    await busy()
    const cdp = process.env.DOC_PROFILE ? await win.context().newCDPSession(win) : null
    if (cdp) {
      await cdp.send('Profiler.enable')
      await cdp.send('Profiler.setSamplingInterval', { interval: 500 })
      await cdp.send('Profiler.start')
    }
    for (const ch of 'Words in the code. ') {
      await win.keyboard.type(ch)
      await win.waitForTimeout(120)
    }
    await win.waitForTimeout(4000)
    console.log('  typing 19 letters in the code: ' + (await busy()))
    if (cdp) {
      const { profile } = await cdp.send('Profiler.stop')
      const self = new Map()
      const dt = profile.timeDeltas
      const byId = new Map(profile.nodes.map((n) => [n.id, n]))
      profile.samples.forEach((id, i) => {
        const n = byId.get(id)
        const f = n.callFrame
        const k = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}`
        self.set(k, (self.get(k) || 0) + dt[i] / 1000)
      })
      const parent = new Map()
      for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id)
      const chains = new Map()
      profile.samples.forEach((id, i) => {
        const f = byId.get(id).callFrame
        if (f.functionName !== 'parse' && f.lineNumber !== 17441) return
        const names = []
        let at = id
        while (at !== undefined && names.length < 60) {
          const n = byId.get(at).callFrame.functionName
          if (n && n !== 'parse' && names[names.length - 1] !== n) names.push(n)
          at = parent.get(at)
        }
        const k = names
          .filter(
            (n) =>
              !/^(renderWithHooks|beginWork|performUnitOfWork|workLoop|renderRoot|performWork|updateFunctionComponent|updateMemo|mountMemo|flush|process|run|dispatch|batched|commit|recursively|react|mountLayoutEffect|updateSimpleMemo|updateMemoComponent)/i.test(
                n
              )
          )
          .slice(0, 7)
          .join(' < ')
        chains.set(k, (chains.get(k) || 0) + dt[i] / 1000)
      })
      for (const [k, v] of [...chains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12))
        console.log(`    CHAIN ${Math.round(v)} ms  ${k}`)
      const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 28)
      for (const [k, v] of top) console.log(`    ${Math.round(v)} ms  ${k}`)
    }
    await shot('doc-6')
    await win.getByRole('button', { name: 'Done', exact: true }).click()
    await win.waitForTimeout(6000)
    console.log('  closing the text, back to the pages: ' + (await busy()))
    await shot('doc-7')
  },
  (project) => cpSync(BENCH, project, { recursive: true })
)
