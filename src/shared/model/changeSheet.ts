import type { LoadedSet, ProjectFile, Sheet } from '../project'

// «Cambia foglio dati…» di un set: il set si collega a un altro foglio del file dati, uno non
// collegato o uno già usato da un altro set (che allora ne condivide i dati). Il foglio di prima
// non si cancella: se nessun altro set lo usa resta nel file tra quelli non collegati, e un set
// può riprenderlo. Funzione pura.

export interface SheetLinks {
  file: ProjectFile
  sets: LoadedSet[]
  unusedSheets: string[]
  unusedData?: Sheet[]
}

/** Fogli a cui il set `index` può passare: quelli non collegati e quelli degli altri set */
export function sheetChoices(
  p: Pick<SheetLinks, 'sets' | 'unusedSheets'>,
  index: number
): { unused: string[]; used: { sheet: string; set: string }[] } {
  const own = p.sets[index]?.data?.name
  const used = new Map<string, { sheet: string; set: string }>()
  p.sets.forEach((s, i) => {
    const name = s.data?.name
    if (i === index || !name || name === own || used.has(name)) return
    used.set(name, { sheet: name, set: s.name })
  })
  return { unused: p.unusedSheets.filter((x) => x !== own), used: [...used.values()] }
}

/** Colonne usate dal template che il foglio non ha */
export function missingColumns(columns: string[], sheet: Pick<Sheet, 'headers'> | null): string[] {
  const have = new Set(sheet?.headers ?? [])
  return columns.filter((c) => !have.has(c))
}

/**
 * Il progetto con il set `index` collegato al foglio `to`. `left` è il foglio di prima se ora
 * nessun set lo usa: passa tra i non collegati con il nome che ha nel file (un set rinominato e
 * non ancora salvato non gli cambia più nome).
 */
export function changeSheet(
  p: SheetLinks,
  index: number,
  to: string
): (SheetLinks & { left: Sheet | null }) | null {
  const set = p.sets[index]
  if (!set || set.data?.name === to) return null
  const data =
    p.sets.find((s, i) => i !== index && s.data?.name === to)?.data ??
    p.unusedData?.find((x) => x.name === to) ??
    (p.unusedSheets.includes(to) ? { name: to, headers: [], rows: [] } : null)
  if (!data) return null
  const def = { ...p.file.sets[index] }
  if (data.name === set.name) delete def.sheet
  else def.sheet = data.name
  const before = set.data
  const shared = !!before && p.sets.some((s, i) => i !== index && s.data?.name === before.name)
  let left: Sheet | null = null
  if (before && !shared) {
    left = { ...before, name: before.origin ?? before.name }
    delete left.origin
  }
  const linked: LoadedSet = { ...set, ...def, data }
  if (!def.sheet) delete linked.sheet
  const unusedSheets = p.unusedSheets.filter((x) => x !== to)
  const unusedData = (p.unusedData ?? []).filter((x) => x.name !== to)
  return {
    file: { ...p.file, sets: p.file.sets.map((d, i) => (i === index ? def : d)) },
    sets: p.sets.map((s, i) => (i === index ? linked : s)),
    unusedSheets: left ? [...unusedSheets, left.name] : unusedSheets,
    unusedData: left ? [...unusedData, left] : unusedData,
    left
  }
}
