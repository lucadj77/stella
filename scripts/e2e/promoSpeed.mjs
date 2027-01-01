// Misura (non prova): quanto è fluido spostare un pezzo nell'immagine promozionale. Stampa i
// fotogrammi al secondo e il fotogramma più lento mentre si trascina il pezzo più grande.
//   npx electron-vite build && xvfb-run -a node scripts/e2e/promoSpeed.mjs
import { run, step, until } from './lib.mjs'

await run(async ({ win }) => {
  const dialog = win.locator('.promo-dialog')
  await win.locator('button', { hasText: /^▾$/ }).first().click()
  await win.getByText('Promotional image…', { exact: true }).click()
  await dialog.waitFor()
  await until(() => dialog.locator('.promo-preview[data-ready=yes]').isVisible(), 60000)
  step('drag the largest piece across the picture')
  const boxes = await dialog.locator('[data-promo-item]').evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect()
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, area: r.width * r.height }
    })
  )
  const big = boxes.sort((a, b) => b.area - a.area)[0]
  await win.evaluate(() => {
    window.__frames = []
    let last = performance.now()
    const tick = (now) => {
      window.__frames.push(now - last)
      last = now
      window.__raf = requestAnimationFrame(tick)
    }
    window.__raf = requestAnimationFrame(tick)
  })
  await win.mouse.move(big.x, big.y)
  await win.mouse.down()
  const started = Date.now()
  for (let i = 1; i <= 120; i++) {
    await win.mouse.move(big.x + Math.sin(i / 10) * 120, big.y + Math.cos(i / 10) * 60)
  }
  const took = Date.now() - started
  await win.mouse.up()
  const frames = await win.evaluate(() => {
    cancelAnimationFrame(window.__raf)
    return window.__frames
  })
  const slow = Math.max(...frames.slice(2))
  console.log(
    `  120 moves in ${took} ms; ${frames.length} frames, ${Math.round((frames.length * 1000) / took)} fps, slowest frame ${Math.round(slow)} ms`
  )
})
