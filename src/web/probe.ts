import { Capacitor } from '@capacitor/core'
import { Folders, NativeFolder, nativeStats, pickNativeFolder } from './fs/native'

// «Prova accesso»: solo nel prototipo per tablet e telefono (tappa M1). Un pulsante in un angolo
// apre un pannello, fatto senza React per non toccare l'interfaccia dell'app, che prova a
// elencare, leggere e scrivere le cartelle (dell'app, scelte con il selettore, ricordate) e
// scrive un rapporto da copiare. Testi solo in italiano: è uno strumento di prova per l'autore.

const lines: string[] = []
let out: HTMLPreElement | null = null

function log(s = ''): void {
  lines.push(s)
  if (out) {
    out.textContent = lines.join('\n')
    out.scrollTop = out.scrollHeight
  }
}

const ms = (t0: number): string => `${Math.round(performance.now() - t0)} ms`
const kb = (n: number): string => `${(n / 1024).toFixed(1)} KB`
/** Una chiamata al plugin che non risponde in `secs` secondi diventa un errore TimeoutError */
function limit<T>(p: Promise<T>, secs: number, what: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const e = new Error(`${what}: nessuna risposta in ${secs} s`)
      e.name = 'TimeoutError'
      reject(e)
    }, secs * 1000)
  })
  return Promise.race([p, late]).finally(() => clearTimeout(timer))
}

const err = (e: unknown): string =>
  `${(e as DOMException)?.name ?? 'Errore'}: ${(e as Error)?.message ?? String(e)}`

interface Found {
  files: { path: string; size: number; cloud: boolean }[]
  dirs: number
  cloud: number
  errors: string[]
  shown: number
}

/** Le voci fino a 4 livelli e 600 voci: quanto basta per un progetto */
async function walk(folder: NativeFolder, found: Found, depth = 0): Promise<void> {
  if (depth > 4 || found.files.length + found.dirs > 600) return
  let entries
  try {
    const t0 = performance.now()
    entries = await limit(folder.list(), 60, 'elenco')
    const took = performance.now() - t0
    if (took > 2000) log(`  elenco lento: ${folder.path || '/'} (${ms(t0)})`)
  } catch (e) {
    found.errors.push(`${folder.path || '/'}: ${err(e)}`)
    return
  }
  if (performance.now() - found.shown > 3000) {
    found.shown = performance.now()
    log(`  … ${found.files.length} file, ${found.dirs} cartelle finora (${folder.path || '/'})`)
  }
  for (const e of entries) {
    const path = folder.path ? `${folder.path}/${e.name}` : e.name
    if (e.dir) {
      found.dirs++
      await walk(new NativeFolder(folder.root, path, e.name), found, depth + 1)
    } else {
      found.files.push({ path, size: e.size, cloud: !!e.cloud })
      if (e.cloud) found.cloud++
    }
  }
}

/** I file da leggere: prima quelli di un progetto, poi immagini, al massimo 25 */
function sample(files: Found['files']): Found['files'] {
  const score = (p: string): number =>
    /(^|\/)stella\.json$/.test(p)
      ? 0
      : /\.xlsx$/i.test(p)
        ? 1
        : /templates\/.*\.json$/.test(p)
          ? 2
          : /\.(png|jpe?g|svg|webp)$/i.test(p)
            ? 3
            : 4
  return [...files].sort((a, b) => score(a.path) - score(b.path)).slice(0, 25)
}

async function probe(folder: NativeFolder, label: string): Promise<void> {
  log(`\n== ${label} (${folder.name || folder.root})`)
  log('Elenco in corso…')
  const found: Found = { files: [], dirs: 0, cloud: 0, errors: [], shown: performance.now() }
  let t0 = performance.now()
  await walk(folder, found)
  log(
    `Elenco: ${found.files.length} file, ${found.dirs} cartelle, ${found.cloud} non scaricati, in ${ms(t0)}`
  )
  for (const e of found.errors.slice(0, 5)) log(`  ERRORE elenco ${e}`)
  const projects = found.files.filter((f) => /(^|\/)stella\.json$/.test(f.path))
  log(
    `Progetti Stella trovati: ${projects.length}${
      projects.length
        ? ' (' +
          projects
            .map((p) => p.path.replace(/\/?stella\.json$/, '') || '/')
            .slice(0, 5)
            .join(', ') +
          ')'
        : ''
    }`
  )

  let ok = 0
  let bytes = 0
  t0 = performance.now()
  for (const f of sample(found.files)) {
    const t1 = performance.now()
    try {
      const { data } = await limit(
        Folders.read({ root: folder.root, path: f.path }),
        120,
        'lettura'
      )
      const n = Math.floor((data.length * 3) / 4)
      bytes += n
      ok++
      if (f.cloud) log(`  scaricato e letto: ${f.path} (${kb(n)}, ${ms(t1)})`)
    } catch (e) {
      log(`  ERRORE lettura ${f.path}: ${err(e)}`)
    }
  }
  if (ok) log(`Lettura: ${ok} file, ${kb(bytes)} in ${ms(t0)}`)

  // scrittura: un file di prova, riletto e poi cancellato
  const name = '.stella-prova-accesso.txt'
  const text = `Prova di accesso di Stella ${new Date().toISOString()}`
  t0 = performance.now()
  try {
    const file = await folder.getFileHandle(name, { create: true })
    const w = await file.createWritable()
    await w.write(text)
    await w.close()
    const back = await (await file.getFile()).text()
    log(
      `Scrittura: ${back === text ? 'OK, riletto uguale' : 'ATTENZIONE, riletto diverso'} (${ms(t0)})`
    )
    await folder.removeEntry(name)
    log('Cancellazione del file di prova: OK')
  } catch (e) {
    log(`Scrittura: ERRORE ${err(e)}`)
  }
}

async function pick(): Promise<void> {
  try {
    const f = await pickNativeFolder()
    if (!f) return log('\nSelettore annullato')
    await probe(f, 'Cartella scelta')
  } catch (e) {
    log(`\nSelettore: ERRORE ${err(e)}`)
  }
}

async function remembered(): Promise<void> {
  try {
    const { saved } = await Folders.roots()
    log(`\n== Cartelle ricordate: ${saved.length}`)
    for (const s of saved) {
      try {
        await Folders.stat({ root: s.id, path: '' })
        log(`  ${s.name}: accessibile`)
      } catch (e) {
        log(`  ${s.name}: NON accessibile (${err(e)})`)
      }
    }
    for (const s of saved) await probe(new NativeFolder(s.id, '', s.name), 'Cartella ricordata')
  } catch (e) {
    log(`Cartelle ricordate: ERRORE ${err(e)}`)
  }
}

function header(): void {
  log(`Prova accesso di Stella ${__APP_VERSION__} — ${new Date().toLocaleString('it-IT')}`)
  log(`Sistema: ${Capacitor.getPlatform()} — ${navigator.userAgent}`)
  log(
    `Schermo: ${screen.width}×${screen.height}, finestra ${innerWidth}×${innerHeight}, densità ${devicePixelRatio}`
  )
  log(
    `Dati passati dal plugin finora: ${nativeStats.reads} letture (${kb(nativeStats.readBytes)}, ${Math.round(nativeStats.readMs)} ms), ${nativeStats.writes} scritture (${kb(nativeStats.writeBytes)})`
  )
}

function button(label: string, run: () => Promise<void> | void): HTMLButtonElement {
  const b = document.createElement('button')
  b.textContent = label
  b.style.cssText =
    'font:16px system-ui;padding:10px 14px;min-height:44px;border-radius:10px;border:1px solid #888;background:#fff;color:#111'
  b.onclick = async () => {
    b.disabled = true
    try {
      await run()
    } finally {
      b.disabled = false
    }
  }
  return b
}

function open(): void {
  const panel = document.createElement('div')
  panel.style.cssText =
    'position:fixed;inset:env(safe-area-inset-top) 0 0 0;z-index:100000;background:#f4f1ea;color:#111;display:flex;flex-direction:column;gap:10px;padding:12px;font:15px system-ui'
  const bar = document.createElement('div')
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px'
  out = document.createElement('pre')
  out.style.cssText =
    'flex:1;overflow:auto;margin:0;padding:10px;background:#fff;border-radius:10px;white-space:pre-wrap;font:13px ui-monospace,monospace;user-select:text;-webkit-user-select:text'
  bar.append(
    button('Cartella dell’app', () =>
      probe(new NativeFolder('app', '', 'Stella'), 'Cartella dell’app')
    ),
    button('Apri cartella…', pick),
    button('Cartelle ricordate', remembered),
    button('Google Drive (API)', () =>
      log(
        '\nGoogle Drive tramite API: in attesa delle credenziali Google, arriva in una versione successiva'
      )
    ),
    button('Copia il rapporto', async () => {
      try {
        await navigator.clipboard.writeText(lines.join('\n'))
        log('\n(rapporto copiato)')
      } catch {
        const range = document.createRange()
        range.selectNodeContents(out!)
        getSelection()?.removeAllRanges()
        getSelection()?.addRange(range)
        log('\n(copia non riuscita: il testo è selezionato, copialo a mano)')
      }
    }),
    button('Chiudi', () => {
      panel.remove()
      out = null
    })
  )
  panel.append(bar, out)
  document.body.append(panel)
  if (!lines.length) header()
  else out.textContent = lines.join('\n')
}

/** Il pulsante «Prova accesso» in basso a sinistra, sopra l'app */
export function installProbe(): void {
  const b = document.createElement('button')
  b.textContent = 'Prova accesso'
  b.style.cssText =
    'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;font:14px system-ui;padding:10px 14px;min-height:44px;border-radius:22px;border:0;background:#2b2b2b;color:#fff;opacity:.85'
  b.onclick = open
  document.body.append(b)
}
