// File dei playtest nella cartella del progetto (vedi recorder.ts): niente rete qui, così il
// caricamento del progetto li legge anche nella versione web.

import { readFile, readdir, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { exists } from '../fs'
import {
  PLAYTEST_DIR,
  buildRecord,
  playtestJsonl,
  playtestMarkdown,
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
      await rm(file, { force: true })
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
