// I punti aperti del progetto, letti e scritti in notes/points.json (si veda shared/model/openPoints)
import { mkdir, readFile, rm, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { POINTS_FILE, parsePoints, pointsJson, type OpenPoint } from '../../shared/model/openPoints'

export async function readPoints(folder: string): Promise<OpenPoint[]> {
  try {
    return parsePoints(await readFile(join(folder, POINTS_FILE), 'utf8'))
  } catch {
    return []
  }
}

/**
 * Scrive i punti; quelli nuovi, ancora senza autore, prendono `by`. Senza punti il file si toglie.
 * Restituisce l'elenco com'è stato scritto
 */
export async function writePoints(
  folder: string,
  points: OpenPoint[],
  by?: string
): Promise<OpenPoint[]> {
  const known = new Set((await readPoints(folder)).map((p) => p.id))
  const out = parsePoints(pointsJson(points)).map((p) =>
    by && !p.by && !known.has(p.id) ? { ...p, by } : p
  )
  const file = join(folder, POINTS_FILE)
  if (!out.length) {
    await rm(file, { force: true })
    return out
  }
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, pointsJson(out))
  return out
}
