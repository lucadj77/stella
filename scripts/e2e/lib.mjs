// Base comune delle prove dell'interfaccia (scripts/e2e/*.mjs): avvia l'app compilata (out/) su una
// copia del progetto di esempio in una cartella temporanea e dà i controlli. Ogni prova esce con 1
// al primo controllo che non passa.
import { _electron } from 'playwright-core'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const REPO = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
export const require = createRequire(join(REPO, 'package.json'))
const electron = require('electron')

export const step = (s) => console.log('· ' + s)
export function check(ok, what) {
  if (!ok) throw new Error('failed: ' + what)
  console.log('  ok: ' + what)
}
export const MOD = process.platform === 'darwin' ? 'Meta' : 'Control'

/** Aspetta che `read` dia un valore vero, riprovando ogni mezzo secondo. */
export async function until(read, ms = 15000) {
  const end = Date.now() + ms
  for (;;) {
    const v = await Promise.resolve()
      .then(read)
      .catch(() => undefined)
    if (v || Date.now() > end) return v
    await new Promise((r) => setTimeout(r, 500))
  }
}

/**
 * Avvia l'app, apre la copia dell'esempio e chiama `body({ app, win, project, work })`.
 * `prepare(project)` gira prima dell'avvio, per aggiungere file alla copia.
 * Chiude e pulisce comunque; controlla alla fine che la pagina non abbia dato errori.
 */
export async function run(body, prepare) {
  const work = mkdtempSync(join(tmpdir(), 'stella-e2e-'))
  const project = join(work, 'Example')
  cpSync(join(REPO, 'resources/examples/en'), project, { recursive: true })
  if (prepare) prepare(project)
  const app = await _electron.launch({
    executablePath: electron,
    args: [
      // E2E_SCALE=2 prova come su uno schermo Retina
      ...(process.env.E2E_SCALE ? ['--force-device-scale-factor=' + process.env.E2E_SCALE] : []),
      join(REPO, 'out/main/index.js'),
      '--user-data-dir=' + join(work, 'ud'),
      '--no-sandbox'
    ],
    env: { ...process.env, HOME: work, LANG: 'en_US.UTF-8' }
  })
  let failed = false
  let win
  try {
    win = await app.firstWindow()
    const errors = []
    win.on('pageerror', (e) => errors.push(e.message))
    // E2E_SIZE=2200x1250 prova una finestra grande
    const [width, height] = (process.env.E2E_SIZE ?? '1440x900').split('x').map(Number)
    await win.setViewportSize({ width, height })
    await win.evaluate(() => {
      localStorage.setItem('language', 'en')
      localStorage.setItem('tour', 'off')
    })
    await win.reload()
    await app.evaluate(({ dialog }, p) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [p] })
    }, project)
    await win.getByText('Open project…').click()
    // E2E_READY: un altro progetto al posto dell'esempio si riconosce da un suo componente
    await win
      .locator(`.home-chip[title="${process.env.E2E_READY ?? 'Specimens'}"]`)
      .first()
      .waitFor({ timeout: 30000 })
    await body({ app, win, project, work })
    check(errors.length === 0, 'no errors in the page' + (errors.length ? ': ' + errors[0] : ''))
  } catch (e) {
    failed = true
    console.error(e.message)
    if (win && process.env.E2E_SHOTS)
      await win.screenshot({ path: join(process.env.E2E_SHOTS, 'failure.png') }).catch(() => {})
  } finally {
    // con modifiche non salvate la chiusura chiede conferma e non finisce: non la si aspetta oltre
    await Promise.race([
      app.close().catch(() => undefined),
      new Promise((done) => setTimeout(done, 5000))
    ])
    rmSync(work, { recursive: true, force: true })
  }
  process.exit(failed ? 1 : 0)
}
