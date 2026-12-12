import { readdir } from 'fs/promises'
import { join } from 'path'
import { exists } from '../fs'

// Separato da ttc.ts, che porta con sé i cataloghi delle icone: serve anche a chi riconosce una
// cartella trascinata nella schermata di avvio (project/launcher.ts)

/**
 * Una cartella è un progetto Tabletop Creator (o Card Creator, il suo predecessore, che si
 * importa allo stesso modo) se ha data/blueprints o un file .tcp (.cc per Card Creator)
 */
export async function isTtcProject(folder: string): Promise<boolean> {
  if (await exists(join(folder, 'data', 'blueprints'))) return true
  try {
    return (await readdir(folder)).some((n) => n.endsWith('.tcp') || n.endsWith('.cc'))
  } catch {
    return false
  }
}

/** Progetto di Card Creator: i set stanno in data/cardsets e c'è il file .cc */
export async function isCardCreatorProject(folder: string): Promise<boolean> {
  if (await exists(join(folder, 'data', 'cardsets'))) return true
  try {
    return (await readdir(folder)).some((n) => n.endsWith('.cc'))
  } catch {
    return false
  }
}
