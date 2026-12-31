import { watch, type FSWatcher } from 'fs'
import { readdir, stat } from 'fs/promises'
import { join } from 'path'

// I file del progetto aperto, sorvegliati per accorgersi quando li cambia qualcun altro: una
// persona che lavora sulla stessa cartella condivisa (Drive, Dropbox, un disco di rete), o un
// programma fuori da Stella. Il file dati ha la sua sorveglianza (watchData.ts), che lo sa anche
// ricaricare; qui stanno il file del progetto, i template, i documenti, le note e i tavoli.
//
// Le scritture di Stella non contano. Non passano tutte da un punto solo, quindi si riconoscono
// dal momento: mentre l'app sta eseguendo un comando che scrive (ownWrite) e per un attimo dopo,
// i cambi sono suoi e aggiornano le impronte senza avvisare.

/** Le cartelle sorvegliate, oltre al file del progetto nella radice */
const DIRS = ['templates', 'docs', 'notes', 'tables', 'tables/bot']
const ROOT_FILE = 'stella.json'
const DEBOUNCE_MS = 1500
/** Dopo un comando dell'app i suoi file possono arrivare sul disco con un po' di ritardo */
const OWN_GRACE_MS = 1500

type Prints = Map<string, string>

interface State {
  folder: string
  watchers: FSWatcher[]
  prints: Prints
  timer?: NodeJS.Timeout
  onChange: (files: string[]) => void
}

let current: State | null = null
let ownWrites = 0
let ownUntil = 0

/** Le impronte (data e dimensione) dei file sorvegliati: percorso relativo → impronta */
export async function projectPrints(folder: string): Promise<Prints> {
  const out: Prints = new Map()
  const add = async (rel: string): Promise<void> => {
    try {
      const s = await stat(join(folder, rel))
      if (s.isFile()) out.set(rel, `${s.mtimeMs}:${s.size}`)
    } catch {
      // sparito fra l'elenco e la lettura
    }
  }
  await add(ROOT_FILE)
  for (const dir of DIRS) {
    let names: string[]
    try {
      names = await readdir(join(folder, dir))
    } catch {
      continue
    }
    // i file che iniziano col punto e quelli a metà scrittura (.tmp) non sono del progetto
    for (const n of names) if (!n.startsWith('.') && !n.endsWith('.tmp')) await add(`${dir}/${n}`)
  }
  return out
}

/** I file cambiati, comparsi o spariti fra due letture delle impronte */
export function changedFiles(before: Prints, after: Prints): string[] {
  const out: string[] = []
  for (const [f, p] of after) if (before.get(f) !== p) out.push(f)
  for (const f of before.keys()) if (!after.has(f)) out.push(f)
  return out.sort()
}

const isOwn = (): boolean => ownWrites > 0 || Date.now() < ownUntil

/** Legge le impronte e, se non è l'app che sta scrivendo, dice che cosa è cambiato */
async function check(state: State, notify: boolean): Promise<void> {
  const now = await projectPrints(state.folder)
  if (current !== state) return
  const changed = changedFiles(state.prints, now)
  state.prints = now
  // un comando dell'app partito mentre si leggeva: i cambi sono suoi
  if (notify && changed.length && !isOwn()) state.onChange(changed)
}

function schedule(state: State): void {
  // mentre l'app scrive non si guarda: alla fine le impronte si rileggono comunque (ownWrite)
  if (isOwn()) return
  clearTimeout(state.timer)
  state.timer = setTimeout(() => void check(state, true), DEBOUNCE_MS)
}

/** Comincia a sorvegliare i file del progetto: `onChange` riceve quelli cambiati da fuori */
export async function watchProjectFiles(
  folder: string,
  onChange: (files: string[]) => void
): Promise<void> {
  stopWatchingProject()
  const state: State = { folder, watchers: [], prints: await projectPrints(folder), onChange }
  for (const dir of ['', ...DIRS]) {
    try {
      const w = watch(join(folder, dir), (_, name) => {
        if (current !== state) return
        // nella radice interessa solo il file del progetto
        if (dir === '' && name && name.toString() !== ROOT_FILE) return
        schedule(state)
      })
      w.on('error', () => undefined)
      state.watchers.push(w)
    } catch {
      // la cartella non c'è ancora (un progetto senza note o senza tavoli)
    }
  }
  current = state
}

export function stopWatchingProject(): void {
  if (!current) return
  clearTimeout(current.timer)
  for (const w of current.watchers) w.close()
  current = null
}

/**
 * Esegue un comando dell'app che può scrivere nel progetto: i cambi fatti nel frattempo, e subito
 * dopo, non sono di qualcun altro
 */
export async function ownWrite<T>(job: () => Promise<T> | T): Promise<T> {
  ownWrites++
  try {
    return await job()
  } finally {
    ownWrites--
    ownUntil = Date.now() + OWN_GRACE_MS
    // finita l'attesa, le impronte diventano quelle che il comando ha lasciato
    const state = current
    if (state) {
      clearTimeout(state.timer)
      state.timer = setTimeout(() => void check(state, false), OWN_GRACE_MS + 50)
    }
  }
}

/**
 * I comandi che possono scrivere nei file sorvegliati, dal nome del loro canale: quelli con un
 * verbo che scrive, tolti quelli che scrivono altrove (file di recupero, backup, playtest,
 * esportazioni, StellaSync, impostazioni dell'app). Tenerli fuori conta: ogni comando qui dentro
 * apre una finestra in cui un cambio fatto da qualcun altro passerebbe per un cambio dell'app.
 */
export const writesProject = (channel: string): boolean => {
  const [area, ...rest] = channel.split(':')
  if (
    /^(recovery|backup|sync|playtest|usage|update|recent|tts-cloud|tableNet|iconify|ai|app|example|printed|shell|folder|gsheets|promo)$/.test(
      area
    ) ||
    channel === 'export:run'
  )
    return false
  return /(save|delete|write|rename|move|restore|trash|create|import|add|set|copy|drop|extract|relocate|use)/i.test(
    rest.join(':')
  )
}
