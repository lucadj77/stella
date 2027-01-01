// La libreria di una cartella condivisa (docs/specifica.md, 3.5): stili e variabili da riusare in
// più progetti, in un file accanto alle immagini condivise. Un progetto prende dalla libreria una
// copia (funziona anche senza la cartella) e ricorda com'era: quando la libreria cambia lo si
// vede, e si decide se aggiornare.
import type { LibraryLinks, ProjectFile } from '../project'
import { resolveAsset, isRemoteImage } from './assets'
import { isSharedPath } from './sharedFolders'
import type { Variable, Variables } from './variables'

/** Il file della libreria, nella radice della cartella condivisa */
export const LIBRARY_FILE = 'stella-library.json'

export interface SharedLibrary {
  styles: Record<string, string>
  variables: Variables
  /** I template della libreria: ognuno è un pacchetto (8.4) in stella-templates/ */
  templates: Record<string, LibraryTemplate>
  /** I pezzi: gruppi di livelli pronti da incollare in un template; manca se non ce ne sono */
  pieces?: Record<string, LibraryPiece>
}

/**
 * Un pezzo della libreria: livelli copiati da un template, come stanno negli appunti. Chi lo
 * prende ne riceve una copia nel suo template, senza legame con la libreria
 */
export interface LibraryPiece {
  layers: unknown[]
}

/** Un template della libreria: il file del suo pacchetto e l'impronta di quello che contiene */
export interface LibraryTemplate {
  /** Percorso nella cartella condivisa, con "/" */
  file: string
  print: string
}

/** La cartella dei pacchetti dei template, nella cartella condivisa */
export const LIBRARY_TEMPLATES_DIR = 'stella-templates'

export type LibraryKind = 'styles' | 'variables'

/** Una voce: lo stile o la variabile con quel nome */
export interface LibraryPick {
  kind: LibraryKind
  name: string
}

export const emptyLibrary = (): SharedLibrary => ({ styles: {}, variables: {}, templates: {} })

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)

/** Legge il file della libreria: quello che non è uno stile o una variabile si salta */
export function parseLibrary(json: string): SharedLibrary {
  const raw: unknown = JSON.parse(json)
  const out = emptyLibrary()
  if (!isRecord(raw)) return out
  if (isRecord(raw.styles))
    for (const [k, v] of Object.entries(raw.styles)) if (typeof v === 'string') out.styles[k] = v
  if (isRecord(raw.variables))
    for (const [k, v] of Object.entries(raw.variables))
      if (isRecord(v) && typeof v.type === 'string') out.variables[k] = v as unknown as Variable
  if (isRecord(raw.templates))
    for (const [k, v] of Object.entries(raw.templates))
      if (isRecord(v) && typeof v.file === 'string' && typeof v.print === 'string')
        out.templates[k] = { file: v.file, print: v.print }
  if (isRecord(raw.pieces)) {
    const pieces: Record<string, LibraryPiece> = {}
    for (const [k, v] of Object.entries(raw.pieces))
      if (isRecord(v) && Array.isArray(v.layers) && v.layers.length)
        pieces[k] = { layers: v.layers }
    if (Object.keys(pieces).length) out.pieces = pieces
  }
  return out
}

export const libraryJson = (lib: SharedLibrary): string =>
  JSON.stringify(
    {
      version: 1,
      styles: lib.styles,
      variables: lib.variables,
      ...(Object.keys(lib.templates).length ? { templates: lib.templates } : {}),
      ...(lib.pieces && Object.keys(lib.pieces).length ? { pieces: lib.pieces } : {})
    },
    null,
    2
  ) + '\n'

function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted)
  if (!isRecord(v)) return v
  const out: Record<string, unknown> = {}
  for (const k of Object.keys(v).sort()) out[k] = sorted(v[k])
  return out
}

/** L'impronta di una definizione: uguale per due definizioni uguali, qualunque ordine dei campi */
export function definitionPrint(def: unknown): string {
  const s = JSON.stringify(sorted(def))
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)
}

/**
 * Una voce della libreria vista dal progetto:
 * - new: il progetto non ha niente con quel nome
 * - same: il progetto ha la stessa definizione
 * - updated: presa dalla libreria, che nel frattempo è cambiata (da aggiornare)
 * - different: il progetto ha quel nome con un'altra definizione (cambiata qui, o un omonimo)
 */
export type LibraryState = 'new' | 'same' | 'updated' | 'different'

export interface LibraryEntry extends LibraryPick {
  state: LibraryState
}

const defs = (file: ProjectFile, kind: LibraryKind): Record<string, unknown> =>
  (kind === 'styles' ? file.styles : file.variables) ?? {}

/** Tutte le voci della libreria `folder`, con lo stato rispetto al progetto */
export function libraryEntries(
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary
): LibraryEntry[] {
  const out: LibraryEntry[] = []
  for (const kind of ['styles', 'variables'] as const) {
    const mine = defs(file, kind)
    const links = file.library?.[folder]?.[kind] ?? {}
    for (const name of Object.keys(lib[kind]).sort((a, b) => a.localeCompare(b))) {
      const theirs = definitionPrint(lib[kind][name])
      const state: LibraryState = !(name in mine)
        ? 'new'
        : definitionPrint(mine[name]) === theirs
          ? 'same'
          : links[name] !== undefined && links[name] !== theirs
            ? 'updated'
            : 'different'
      out.push({ kind, name, state })
    }
  }
  return out
}

/** Le voci prese dalla libreria che la libreria ha poi cambiato */
export const libraryUpdates = (
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary
): LibraryEntry[] => libraryEntries(file, folder, lib).filter((e) => e.state === 'updated')

function link(
  links: LibraryLinks | undefined,
  folder: string,
  lib: SharedLibrary,
  picks: LibraryPick[]
): LibraryLinks {
  const mine: LibraryLinks[string] = { ...(links?.[folder] ?? {}) }
  for (const p of picks)
    mine[p.kind] = { ...(mine[p.kind] ?? {}), [p.name]: definitionPrint(lib[p.kind][p.name]) }
  return { ...(links ?? {}), [folder]: mine }
}

/** Il file di progetto con le voci scelte copiate dalla libreria (quelle con lo stesso nome si sostituiscono) */
export function takeFromLibrary(
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary,
  picks: LibraryPick[]
): ProjectFile {
  const found = picks.filter((p) => p.name in lib[p.kind])
  if (!found.length) return file
  const styles = { ...(file.styles ?? {}) }
  const variables = { ...(file.variables ?? {}) }
  for (const p of found) {
    if (p.kind === 'styles') styles[p.name] = lib.styles[p.name]
    else variables[p.name] = lib.variables[p.name]
  }
  return { ...file, styles, variables, library: link(file.library, folder, lib, found) }
}

/**
 * Manda alla libreria le voci scelte del progetto: la libreria con quelle voci aggiunte o
 * sostituite, e il file di progetto che le ricorda come collegate
 */
export function sendToLibrary(
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary,
  picks: LibraryPick[]
): { library: SharedLibrary; file: ProjectFile } {
  const next: SharedLibrary = {
    ...lib,
    styles: { ...lib.styles },
    variables: { ...lib.variables }
  }
  const found = picks.filter((p) => p.name in defs(file, p.kind))
  for (const p of found) {
    if (p.kind === 'styles') next.styles[p.name] = file.styles![p.name]
    else next.variables[p.name] = file.variables![p.name]
  }
  return {
    library: next,
    file: found.length ? { ...file, library: link(file.library, folder, next, found) } : file
  }
}

/** L'impronta di un template con quello che si porta dietro (basi, variabili, stili del pacchetto) */
export const templatePrint = (pack: {
  templates: unknown
  variables: unknown
  styles: unknown
}): string =>
  definitionPrint({ templates: pack.templates, variables: pack.variables, styles: pack.styles })

/**
 * I template della libreria visti dal progetto. `own` dà l'impronta dei template del progetto con
 * lo stesso nome (quelli che non ci sono mancano)
 */
export function templateEntries(
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary,
  own: Record<string, string>
): { name: string; state: LibraryState }[] {
  const links = file.library?.[folder]?.templates ?? {}
  return Object.keys(lib.templates)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const theirs = lib.templates[name].print
      const state: LibraryState = !(name in own)
        ? 'new'
        : own[name] === theirs
          ? 'same'
          : links[name] !== undefined && links[name] !== theirs
            ? 'updated'
            : 'different'
      return { name, state }
    })
}

/** I template presi dalla libreria (e ancora nel progetto) che la libreria ha poi cambiato */
export function templateUpdates(
  file: ProjectFile,
  folder: string,
  lib: SharedLibrary,
  templates: string[]
): string[] {
  const links = file.library?.[folder]?.templates ?? {}
  return Object.keys(links)
    .filter((n) => templates.includes(n) && lib.templates[n] && lib.templates[n].print !== links[n])
    .sort((a, b) => a.localeCompare(b))
}

/** Il file di progetto che ricorda il template come preso dalla libreria (o mandato) con quell'impronta */
export function linkTemplate(
  file: ProjectFile,
  folder: string,
  name: string,
  print: string
): ProjectFile {
  const mine = { ...(file.library?.[folder] ?? {}) }
  mine.templates = { ...(mine.templates ?? {}), [name]: print }
  return { ...file, library: { ...(file.library ?? {}), [folder]: mine } }
}

/** Tutti i testi dentro un valore */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v]
  if (Array.isArray(v)) return v.flatMap(strings)
  if (isRecord(v)) return Object.values(v).flatMap(strings)
  return []
}

/**
 * Le immagini del progetto (in assets/, non di una cartella condivisa) usate dalle variabili
 * scelte: un altro progetto non le troverebbe, quindi vanno copiate nella cartella condivisa
 */
export function projectImagesOf(
  file: ProjectFile,
  picks: LibraryPick[],
  assets: string[]
): string[] {
  const out = new Set<string>()
  for (const p of picks) {
    if (p.kind !== 'variables') continue
    const v = file.variables?.[p.name]
    if (!v || v.type !== 'image') continue
    for (const s of strings(v)) {
      const name = s.trim()
      if (!name || name.length > 200 || /[{}\n]/.test(name) || isRemoteImage(name)) continue
      const r = resolveAsset(name, assets)
      if (r.ok && !isSharedPath(r.path) && assets.includes(r.path)) out.add(r.path)
    }
  }
  return [...out].sort()
}

/** Il pezzo che sta in un testo copiato dall'editor dei template (layersToClipboard), o null */
export function pieceOfClipboard(text: string | null): LibraryPiece | null {
  if (!text) return null
  try {
    const data: unknown = JSON.parse(text)
    if (!isRecord(data) || data.stella !== 'layers' || !Array.isArray(data.layers)) return null
    return data.layers.length ? { layers: data.layers } : null
  } catch {
    return null
  }
}

/** Il testo da incollare nell'editor dei template per avere una copia del pezzo */
export const pieceClipboard = (piece: LibraryPiece): string =>
  JSON.stringify({ stella: 'layers', template: '', layers: piece.layers })

/** La libreria con il pezzo aggiunto, o sostituito se il nome c'è già */
export const sendPiece = (
  lib: SharedLibrary,
  name: string,
  piece: LibraryPiece
): SharedLibrary => ({
  ...lib,
  pieces: { ...(lib.pieces ?? {}), [name]: piece }
})

/** La libreria senza quel pezzo */
export function removePiece(lib: SharedLibrary, name: string): SharedLibrary {
  const pieces = { ...(lib.pieces ?? {}) }
  delete pieces[name]
  const next = { ...lib }
  if (Object.keys(pieces).length) next.pieces = pieces
  else delete next.pieces
  return next
}

/** Quanti livelli ha un pezzo, contando quelli dentro i gruppi */
export function pieceSize(piece: LibraryPiece): number {
  const count = (list: unknown[]): number =>
    list.reduce<number>(
      (n, l) => n + 1 + (isRecord(l) && Array.isArray(l.children) ? count(l.children) : 0),
      0
    )
  return count(piece.layers)
}

/**
 * Le immagini del progetto (in assets/, non di una cartella condivisa) usate dai livelli di un
 * pezzo: vanno copiate nella cartella condivisa, o un altro progetto non le troverebbe
 */
export function pieceImages(piece: LibraryPiece, assets: string[]): string[] {
  const out = new Set<string>()
  // solo l'immagine dei livelli immagine: un nome di livello o un testo non sono percorsi
  const walk = (list: unknown[]): void => {
    for (const l of list) {
      if (!isRecord(l)) continue
      if (l.type === 'image' && typeof l.src === 'string') {
        const name = l.src.trim()
        if (name && name.length <= 200 && !/[{}\n]/.test(name) && !isRemoteImage(name)) {
          const r = resolveAsset(name, assets)
          if (r.ok && !isSharedPath(r.path) && assets.includes(r.path)) out.add(r.path)
        }
      }
      if (Array.isArray(l.children)) walk(l.children)
    }
  }
  walk(piece.layers)
  return [...out].sort()
}
