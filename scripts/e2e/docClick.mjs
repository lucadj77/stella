// Misura (non prova): quanto ci mette un documento avanzato a seguire un clic su una pagina.
// Conta il tempo fino al fotogramma dopo il clic e quello di una schermata (che aspetta il
// disegno vero, immagini comprese). Il progetto arriva da DOC_BENCH.
//   DOC_BENCH=/tmp/doc-bench E2E_SIZE=2200x1250 xvfb-run -a node scripts/e2e/docClick.mjs
import { cpSync } from 'node:fs'
import { run, step, until } from './lib.mjs'

const BENCH = process.env.DOC_BENCH
if (!BENCH) throw new Error('DOC_BENCH is not set')

await run(
  async ({ win }) => {
    step('open the advanced document')
    if (!process.env.DOC_NAME)
      await win.getByRole('button', { name: 'Documents', exact: true }).first().click()
    const t0 = Date.now()
    if (process.env.DOC_NAME)
      await win.locator(`.home-chip[title="${process.env.DOC_NAME}"]`).first().click()
    else await win.getByRole('button', { name: 'Open', exact: true }).nth(1).click()
    await until(async () => (await win.locator('.card-cell svg').count()) >= 3, 90000)
    console.log(`  first pages shown after ${Date.now() - t0} ms`)
    await win.waitForTimeout(Number(process.env.DOC_SETTLE ?? 12000))
    if (process.env.E2E_SHOTS)
      await win.screenshot({ path: process.env.E2E_SHOTS + '/doc-click.png' })
    await win.evaluate(() => {
      window.__long = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__long.push(Math.round(e.duration))
      }).observe({ entryTypes: ['longtask'] })
    })
    step('click four pages, one after the other')
    const cdp = process.env.DOC_PROFILE ? await win.context().newCDPSession(win) : null
    let turn = 0
    for (const n of [1, 2, 3, 1]) {
      const prof = cdp && ++turn === 4
      if (prof) {
        await cdp.send('Profiler.enable')
        await cdp.send('Profiler.setSamplingInterval', { interval: 300 })
        await cdp.send('Profiler.start')
      }
      if (process.env.DOC_DOM)
        await win.evaluate(() => {
          window.__added = {}
          window.__mo?.disconnect()
          window.__mo = new MutationObserver((list) => {
            for (const m of list)
              for (const x of m.addedNodes) {
                if (x.nodeType !== 1) continue
                const path = []
                for (let e = x.parentElement; e && path.length < 40; e = e.parentElement) {
                  const c = typeof e.className === 'string' ? e.className : e.className?.baseVal
                  if (c) path.push(c.split(' ')[0])
                }
                const where = path
                  .filter((c) => /^(card-|doc-|set-|form|variant|preview|write|side|grid)/.test(c))
                  .slice(0, 4)
                  .join(' < ')
                window.__added[where] =
                  (window.__added[where] || 0) + 1 + x.querySelectorAll('*').length
              }
          })
          window.__mo.observe(document.body, { childList: true, subtree: true })
        })
      const a = Date.now()
      await win.locator('.card-cell').nth(n).click()
      await win.evaluate(
        () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
      )
      const frame = Date.now() - a
      await win.screenshot()
      const drawn = Date.now() - a
      await win.waitForTimeout(1500)
      if (prof) {
        const { profile } = await cdp.send('Profiler.stop')
        const byId = new Map(profile.nodes.map((x) => [x.id, x]))
        const parent = new Map()
        for (const x of profile.nodes) for (const c of x.children || []) parent.set(c, x.id)
        const self = new Map()
        const comp = new Map()
        profile.samples.forEach((id, i) => {
          const f = byId.get(id).callFrame
          const ms = profile.timeDeltas[i] / 1000
          const k = `${f.functionName || '(anon)'}:${f.lineNumber}`
          self.set(k, (self.get(k) || 0) + ms)
          // il componente React più vicino (nome con la maiuscola) che ha chiesto il lavoro
          let at = id
          const seen = new Set()
          while (at !== undefined) {
            const nm = byId.get(at).callFrame.functionName
            if (/^[A-Z][A-Za-z]+$/.test(nm) && !seen.has(nm)) {
              seen.add(nm)
              comp.set(nm, (comp.get(nm) || 0) + ms)
            }
            at = parent.get(at)
          }
        })
        const top = (m, n) =>
          [...m.entries()]
            .sort((x, y) => y[1] - x[1])
            .slice(0, n)
            .map(([k, v]) => `${Math.round(v)} ${k}`)
            .join(' | ')
        console.log('    SELF ' + top(self, 22))
        console.log('    UNDER ' + top(comp, 26))
      }
      if (process.env.DOC_DOM)
        console.log(
          '    ADDED ' +
            (await win.evaluate(() =>
              Object.entries(window.__added)
                .sort((x, y) => y[1] - x[1])
                .slice(0, 8)
                .map(([k, v]) => `${v} [${k}]`)
                .join(' | ')
            ))
        )
      const long = await win.evaluate(() => window.__long.splice(0))
      console.log(
        `  page ${n + 1}: next frame after ${frame} ms, drawn after ${drawn} ms, blocked ${long.reduce((x, y) => x + y, 0)} ms`
      )
    }
  },
  (project) => cpSync(BENCH, project, { recursive: true })
)
