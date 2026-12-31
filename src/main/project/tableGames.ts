import { mkdir, readFile, readdir, stat } from 'fs/promises'
import { join } from 'path'
import { writeFileSafe } from '../fs'
import { MessageError, msg } from '../../shared/messages'
import { isValidNoteName } from '../../shared/project'
import { glanceOf, type GameGlance } from '../../shared/tableFollow'

// Le partite salvate del tavolo di gioco: un file JSON ciascuna in games/, con lo stato di
// partenza e la lista delle azioni, da riaprire e continuare.

export const TABLE_GAMES_DIR = 'games'

export interface TableGameFile extends GameGlance {
  name: string
  /** Ultima modifica, ISO */
  savedAt: string
}

/** Le partite salvate, le più recenti prima */
export async function listTableGames(folder: string): Promise<TableGameFile[]> {
  const dir = join(folder, TABLE_GAMES_DIR)
  let files: string[]
  try {
    files = (await readdir(dir)).filter((f) => f.toLowerCase().endsWith('.json'))
  } catch {
    return []
  }
  const out = await Promise.all(
    files.map(async (f) => ({
      name: f.slice(0, -5),
      savedAt: new Date((await stat(join(dir, f))).mtimeMs).toISOString(),
      // di chi è il turno e quante mosse, per chi gioca a turni da una cartella condivisa
      ...glanceOf(await readFile(join(dir, f), 'utf8').catch(() => ''))
    }))
  )
  return out.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

export async function readTableGame(folder: string, name: string): Promise<string> {
  if (!isValidNoteName(name)) throw new MessageError(msg('document.invalidName', { name }))
  return readFile(join(folder, TABLE_GAMES_DIR, `${name}.json`), 'utf8')
}

export async function saveTableGame(folder: string, name: string, text: string): Promise<void> {
  if (!isValidNoteName(name)) throw new MessageError(msg('document.invalidName', { name }))
  const dir = join(folder, TABLE_GAMES_DIR)
  await mkdir(dir, { recursive: true })
  await writeFileSafe(join(dir, `${name}.json`), text)
}
