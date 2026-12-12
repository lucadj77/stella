// File dei playtest nella cartella del progetto (vedi recorder.ts): niente rete qui, così il
// caricamento del progetto li legge anche nella versione web.

import { mkdir, readFile, readdir, rename, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { exists } from '../fs'
import { deletedPath } from '../project/deleted'
import { MessageError, msg } from '../../shared/messages'
import { isValidNoteName } from '../../shared/project'
import {
  PLAYTEST_DIR,
  buildRecord,
  playtestJsonl,
  playtestMarkdown,
  tableRecordFromJsonl,
  type PlaytestCatalog,
  type PlaytestEvent,
  type PlaytestLang
} from '../../shared/playtest'

/** File degli eventi della registrazione in corso: non va completato come interrotto */
let activeFile: string | null = null

export function setActiveEventsFile(file: string | null): void {
  activeFile = file
}

export async function finish(
  folder: string,
  name: string,
  game: string,
  events: PlaytestEvent[],
  catalog: PlaytestCatalog,
  lang: PlaytestLang,
  recorder: string,
  ended = new Date().toISOString()
): Promise<string> {
  const dir = join(folder, PLAYTEST_DIR)
  const record = buildRecord(game, events, catalog, lang, ended)
  await writeFile(join(dir, `${name}.jsonl`), playtestJsonl(record, recorder))
  const text = playtestMarkdown(record, `${name}.jsonl`, lang)
  await writeFile(join(dir, `${name}.md`), text)
  return text
}

/**
 * Registrazioni rimaste a metà (Stella chiusa senza "Fine test"): si completano con gli eventi
 * arrivati fino a quel momento
 */
export async function completeInterrupted(folder: string, recorder: string): Promise<void> {
  const dir = join(folder, PLAYTEST_DIR)
  let files: string[]
  try {
    files = (await readdir(dir)).filter((f) => f.startsWith('.') && f.endsWith('.events.jsonl'))
  } catch {
    return
  }
  for (const f of files) {
    const file = join(dir, f)
    if (activeFile === file) continue
    try {
      const lines = (await readFile(file, 'utf8')).split('\n').filter((l) => l.trim())
      const meta = JSON.parse(lines[0]).meta
      const events: PlaytestEvent[] = []
      for (const l of lines.slice(1))
        try {
          events.push(JSON.parse(l))
        } catch {
          // riga tagliata dall'uscita improvvisa
        }
      const last = events[events.length - 1]?.at
      await finish(folder, meta.name, meta.game, events, meta.catalog, meta.lang, recorder, last)
      await keepEvents(file, meta.name, last)
    } catch {
      // file illeggibile: resta dov'è
    }
  }
}

/** Riassunti dei playtest del progetto, dal più recente */
export async function readPlaytests(folder: string): Promise<{ name: string; text: string }[]> {
  const dir = join(folder, PLAYTEST_DIR)
  let files: string[]
  try {
    files = (await readdir(dir)).filter(
      (f) => !f.startsWith('.') && f.toLowerCase().endsWith('.md')
    )
  } catch {
    return []
  }
  const all = await Promise.all(
    files.map(async (f) => ({ name: f.slice(0, -3), text: await readFile(join(dir, f), 'utf8') }))
  )
  return all.sort((a, b) => b.name.localeCompare(a.name))
}

/** I log dei playtest del progetto (.jsonl), dal più recente */
export async function readPlaytestLogs(folder: string): Promise<{ name: string; text: string }[]> {
  const dir = join(folder, PLAYTEST_DIR)
  let files: string[]
  try {
    files = (await readdir(dir)).filter(
      (f) => !f.startsWith('.') && f.toLowerCase().endsWith('.jsonl')
    )
  } catch {
    return []
  }
  const all = await Promise.all(
    files.map(async (f) => ({ name: f.slice(0, -6), text: await readFile(join(dir, f), 'utf8') }))
  )
  return all.sort((a, b) => b.name.localeCompare(a.name))
}

/** Percorso del log o del riassunto di un playtest, se esiste */
export async function playtestFile(
  folder: string,
  name: string,
  ext: 'jsonl' | 'md'
): Promise<string | null> {
  if (/[\\/]/.test(name) || name.startsWith('.')) return null
  const file = join(folder, PLAYTEST_DIR, `${name}.${ext}`)
  return (await exists(file)) ? file : null
}

export const playtestDir = (folder: string): string => join(folder, PLAYTEST_DIR)

/** File nascosto con gli eventi grezzi di una registrazione finita: serve a rigenerare il riassunto */
export const rawEventsFile = (folder: string, name: string): string =>
  join(folder, PLAYTEST_DIR, `.${name}.raw.jsonl`)

/**
 * A registrazione finita il file degli eventi resta, con la fine segnata e un altro nome: se il
 * modo di descrivere le mosse cambia, il riassunto si rigenera senza rigiocare
 */
export async function keepEvents(file: string, name: string, ended?: string): Promise<void> {
  // niente appendFile: il codice di questa cartella gira anche nella versione web, che non l'ha
  const stop = JSON.stringify({ at: ended ?? new Date().toISOString(), ev: 'stop' })
  const target = join(file, '..', `.${name}.raw.jsonl`)
  await writeFile(target, (await readFile(file, 'utf8')).trimEnd() + '\n' + stop + '\n')
  if (target !== file) await rm(file, { force: true })
}

/**
 * Riscrive log e riassunto dagli eventi grezzi, con i nomi attuali dei componenti (il catalogo
 * di adesso) e la lingua scelta; null se gli eventi non ci sono (registrazioni più vecchie)
 */
export async function regeneratePlaytest(
  folder: string,
  name: string,
  catalog: PlaytestCatalog,
  lang: PlaytestLang,
  recorder: string
): Promise<string | null> {
  if (/[\\/]/.test(name) || name.startsWith('.')) return null
  let text: string
  try {
    text = await readFile(rawEventsFile(folder, name), 'utf8')
  } catch {
    // un playtest del tavolo di Stella non ha eventi grezzi: il riassunto si riscrive dal log
    try {
      const log = join(folder, PLAYTEST_DIR, `${name}.jsonl`)
      const record = tableRecordFromJsonl(await readFile(log, 'utf8'))
      if (!record) return null
      const md = playtestMarkdown(record, `${name}.jsonl`, lang)
      await writeFile(join(folder, PLAYTEST_DIR, `${name}.md`), md)
      return md
    } catch {
      return null
    }
  }
  const lines = text.split('\n').filter((l) => l.trim())
  const meta = JSON.parse(lines[0]).meta
  const events: PlaytestEvent[] = []
  for (const l of lines.slice(1))
    try {
      events.push(JSON.parse(l))
    } catch {
      // riga tagliata
    }
  const ended = events[events.length - 1]?.at
  // gli ordini dei mazzi letti all'inizio della registrazione valgono ancora per quel tavolo
  const full = { ...catalog, deckOrders: meta.catalog?.deckOrders ?? catalog.deckOrders }
  return finish(folder, name, meta.game, events, full, lang, recorder, ended)
}

/** Scrive un playtest già pronto (il tavolo di Stella fa da sé log e riassunto) */
export async function writePlaytest(
  folder: string,
  name: string,
  jsonl: string,
  md: string
): Promise<void> {
  if (/[\\/]/.test(name) || name.startsWith('.')) throw new Error(`bad name ${name}`)
  const dir = join(folder, PLAYTEST_DIR)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, `${name}.jsonl`), jsonl)
  await writeFile(join(dir, `${name}.md`), md)
}

/** I file di un playtest: riassunto, log ed eventuali eventi grezzi */
const playtestFiles = (folder: string, name: string): string[] => [
  join(folder, PLAYTEST_DIR, `${name}.md`),
  join(folder, PLAYTEST_DIR, `${name}.jsonl`),
  rawEventsFile(folder, name)
]

/** Cambia nome a un playtest (riassunto, log, eventi grezzi) */
export async function renamePlaytest(folder: string, from: string, to: string): Promise<void> {
  if (!isValidNoteName(from)) return
  if (!isValidNoteName(to)) throw new MessageError(msg('document.invalidName', { name: to }))
  if (from === to) return
  if (await exists(join(folder, PLAYTEST_DIR, `${to}.md`)))
    throw new MessageError(msg('document.exists', { name: to }))
  const src = playtestFiles(folder, from)
  const dst = playtestFiles(folder, to)
  for (let i = 0; i < src.length; i++) if (await exists(src[i])) await rename(src[i], dst[i])
}

/** Sposta un playtest in deleted/ (riassunto, log, eventi grezzi) */
export async function trashPlaytest(folder: string, name: string): Promise<void> {
  if (!isValidNoteName(name)) return
  const exts = ['.playtest.md', '.playtest.jsonl', '.playtest.raw.jsonl']
  const files = playtestFiles(folder, name)
  for (let i = 0; i < files.length; i++)
    if (await exists(files[i])) await rename(files[i], await deletedPath(folder, name, exts[i]))
}
