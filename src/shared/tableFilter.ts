// Il tavolo in rete come lo vede un posto: l'host manda a ogni ospite solo quello che il suo ruolo
// può vedere. Le carte coperte diventano «un retro di quel set» (senza dire quale carta sono), i
// mazzi e i sacchetti restano pile di retri, le mani degli altri seguono la loro regola, le aree
// private coperte non mandano niente. Così nemmeno gli strumenti del browser mostrano i segreti.

import type { TableCard, TablePiece, TableState } from './table'
import type { NetRole } from './tableNet'
import type { HandOthers } from './tableSchema'
import type { Layer, Template } from './model/template'
import type { Sheet } from './project'
import { backIsFront } from './model/template'
import { walkLayers } from './model/normalize'
import { TEMPLATE_COLUMN } from './model/inherit'

/** Quello che serve a filtrare: le aree e le mani del tavolo, e come si disegna un retro */
export interface ViewInfo {
  frames: {
    x: number
    y: number
    w: number
    h: number
    seat: number | null
    hidden?: string
    hideOwner?: boolean
  }[]
  hands: { seat: number; zone: string; others: HandOthers }[]
  /** Una carta qualsiasi con lo stesso retro (la prima del set che lo ha) */
  backOf(c: TableCard): TableCard
}

/** Un pezzo di cui non si sa niente (dentro un sacchetto) */
const UNKNOWN: TableCard = { set: '@hidden', row: 0 }

/** La chiave di un ruolo per le viste: `admin`, `observer`, `seat:<n>` */
export const viewKey = (role: NetRole): string =>
  typeof role === 'number' ? `seat:${role}` : role === 'watcher' ? 'admin' : role

/**
 * La vista di una persona: quella del suo ruolo; un osservatore ha la sua (observer@nome), perché
 * nel log vede le proprie note private
 */
export const personKey = (p: { role: NetRole; name: string }): string =>
  p.role === 'observer' ? `observer@${p.name}` : viewKey(p.role)

/**
 * Un'area privata è nascosta a chi guarda (un posto o un osservatore)? Di base la vede solo chi
 * la possiede; con `hide=owner` la vedono tutti tranne lui. Non conta se è stata mostrata
 */
export const hiddenFrom = (
  f: { seat: number | null; hidden?: string; hideOwner?: boolean },
  who: number | 'observer'
): boolean => !!f.hidden && (f.hideOwner ? who === f.seat : who === 'observer' || who !== f.seat)

/** Le aree private che il ruolo non vede (non mostrate da chi le possiede) */
export function coveredFrames(
  state: TableState,
  role: NetRole,
  info: Pick<ViewInfo, 'frames'>
): ViewInfo['frames'] {
  if (role === 'admin' || role === 'watcher') return []
  return info.frames.filter((f) => hiddenFrom(f, role) && !state.revealed?.includes(f.hidden!))
}

const inside = (f: ViewInfo['frames'][number], x: number, y: number): boolean =>
  x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h

/** Il pezzo è in mano a un altro posto (o in un'altra sua area nascosta) */
const handSeat = (p: TablePiece): number | null => {
  const m = p.zone && /^hand:(\d+):/.exec(p.zone)
  return m ? Number(m[1]) : null
}

/** Il ruolo vede la faccia nascosta di un pezzo che sta in mano a qualcuno */
function handShows(p: TablePiece, role: NetRole, info: ViewInfo, state: TableState): boolean {
  const seat = handSeat(p)
  if (seat === null || role === seat) return true
  // chi la tiene l'ha mostrata agli altri
  if (p.zone && state.revealed?.includes(p.zone)) return true
  const others = info.hands.find((h) => h.zone === p.zone)?.others ?? 'back'
  // gli altri vedono: niente, il retro, il fronte, o la faccia opposta a quella di chi la tiene
  if (others === 'front') return true
  if (others === 'flip') return !p.faceUp
  return false
}

/**
 * Lo stato come lo vede il ruolo. L'amministratore vede tutto; gli altri ricevono le carte
 * coperte come retri, i mazzi senza l'ordine, i sacchetti senza il contenuto, niente dalle aree
 * private coperte (pezzi e scritte).
 */
export function viewState(state: TableState, role: NetRole, info: ViewInfo): TableState {
  if (role === 'admin' || role === 'watcher') return state
  const covered = coveredFrames(state, role, info)
  const hiddenAt = (p: TablePiece): boolean => !p.zone && covered.some((f) => inside(f, p.x, p.y))
  const back = (c: TableCard): TableCard => (c.set.startsWith('@') ? c : info.backOf(c))
  const gone = new Set<string>()
  const pieces: TablePiece[] = []
  for (const p of state.pieces) {
    if (hiddenAt(p)) {
      gone.add(p.id)
      continue
    }
    if (p.zone) {
      if (handShows(p, role, info, state)) pieces.push(p)
      else pieces.push({ ...p, cards: p.cards.map(back) })
      continue
    }
    if (p.kind === 'bag') {
      pieces.push({ ...p, cards: p.cards.map(() => UNKNOWN) })
      continue
    }
    if (p.kind === 'deck' || p.kind === 'card') {
      // si vede solo la carta in cima di un mazzo scoperto
      const top = p.cards.length - 1
      pieces.push({
        ...p,
        cards: p.cards.map((c, i) => (p.faceUp && i === top ? c : back(c)))
      })
      continue
    }
    pieces.push(p)
  }
  // le scritte nelle aree coperte e sulle carte che non si vedono
  let writes = state.writes
  if (writes && (covered.length || gone.size)) {
    writes = Object.fromEntries(
      Object.entries(writes).filter(([key]) => {
        const card = /^card:([^:]+):/.exec(key)
        if (card) return !gone.has(card[1])
        // le caselle di un'area privata coperta: `<area>:<posto>:…` come `private:<area>:<posto>`
        return !covered.some((f) => f.hidden && key.startsWith(`${f.hidden.slice(8)}:`))
      })
    )
  }
  return { ...state, pieces, writes }
}

/** La formula nomina la colonna come parola intera (non `id` dentro `width`) */
const mentions = (expr: string, column: string): boolean =>
  new RegExp(
    `(^|[^\\p{L}\\p{N}_])${column.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}_])`,
    'u'
  ).test(expr)

/**
 * Le colonne che disegnano il retro di un template: due carte con gli stessi valori in queste
 * colonne hanno lo stesso retro. null = il retro è il fronte (ogni carta ha il suo).
 */
export function backColumns(t: Template | undefined, headers: string[]): string[] | null {
  if (!t) return []
  if (backIsFront(t)) return null
  const cols = new Set<string>()
  const back = walkLayers(t.back)
  // i livelli che un segnaposto {nome} può citare: prima quelli del retro, poi quelli del fronte
  const byName = new Map<string, Layer>()
  for (const l of [...walkLayers(t.front), ...back]) byName.set(l.name, l)
  const seen = new Set<Layer>()
  const visit = (l: Layer): void => {
    if (seen.has(l)) return
    seen.add(l)
    const src = l.source as Layer['source'] | undefined
    if (src?.kind === 'column') cols.add(src.column ?? l.name)
    else if (src?.kind === 'formula')
      for (const h of headers) if (mentions(src.expr, h)) cols.add(h)
    // segnaposti nella formula e nelle proprietà ({titolo}, icons/{fmt}, colore {colore}...)
    const refs = placeholders(l)
    if (src?.kind === 'formula') refs.push(...names(src.expr))
    for (const name of refs) {
      if (headers.includes(name)) cols.add(name)
      const ref = byName.get(name.split('.')[0])
      if (ref) visit(ref)
    }
  }
  for (const l of back) visit(l)
  // le proprietà dei livelli del retro scritte nel foglio (livello.proprietà)
  const own = new Set(back.map((l) => l.name))
  for (const h of headers) if (h && own.has(h.split('.')[0])) cols.add(h)
  // una riga può usare un template derivato (colonna template) con un retro diverso
  if (headers.includes(TEMPLATE_COLUMN)) cols.add(TEMPLATE_COLUMN)
  return [...cols].filter((c) => c && headers.includes(c))
}

/** I nomi fra graffe in un testo: {titolo}, icons/{fmt}, {pt:2} -> pt */
const names = (text: string): string[] =>
  [...text.matchAll(/\{([^{}:]+)(?::[^{}]*)?\}/g)].map((m) => m[1].trim())

/** I nomi fra graffe nelle proprietà testuali di un livello (non nei figli) */
function placeholders(l: Layer): string[] {
  const out: string[] = []
  const scan = (v: unknown, depth: number): void => {
    if (typeof v === 'string') out.push(...names(v))
    else if (Array.isArray(v)) {
      if (depth < 4) for (const x of v) scan(x, depth + 1)
    } else if (v && typeof v === 'object' && depth < 4)
      for (const x of Object.values(v)) scan(x, depth + 1)
  }
  for (const [k, v] of Object.entries(l))
    if (k !== 'children' && k !== 'groups' && k !== 'source') scan(v, 0)
  return out
}

/**
 * Per ogni riga di un set (da 1) la prima riga con lo stesso retro: è quella che si manda al
 * posto di una carta coperta
 */
export function backRows(sheet: Sheet | null, template: Template | undefined): number[] {
  if (!sheet) return []
  const cols = backColumns(template, sheet.headers)
  const idx = (cols ?? []).map((c) => sheet.headers.indexOf(c))
  const first = new Map<string, number>()
  return sheet.rows.map((r, i) => {
    if (cols === null) return i + 1
    const key = JSON.stringify(idx.map((k) => r[k] ?? ''))
    if (!first.has(key)) first.set(key, i + 1)
    return first.get(key)!
  })
}
