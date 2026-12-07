import type { LoadedSet, ProjectNote } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { Setup } from '../../../shared/model/setup'
import { rowToCard } from '../../../shared/model/bind'
import {
  anatomyCardSource,
  cardRefSource,
  findCard,
  isMessage,
  parseCardRef,
  parseDocument
} from '../../../shared/model/document'
import type { PieceInit, TableCard } from '../../../shared/table'
import {
  DECK_LAYERS,
  DECK_STEP,
  itemCardSize,
  setupView,
  spreadCards
} from '../render/setupGeometry'

// Dalla preparazione del tavolo (```setup) agli oggetti di una partita: dove stanno le carte, quali
// carte ha ogni mazzo. Le misure vengono dalla geometria dello schema, come nel documento.

/** Uno schema del tavolo in un documento del progetto */
export interface TableSource {
  doc: string
  /** Quale schema del documento, da 0 */
  index: number
  setup: Setup
}

/** Corpo delle didascalie in mm, come in un documento a 11 pt */
export const TABLE_FONT = 3.4

/** Tutti gli schemi del tavolo dei documenti, nell'ordine dei documenti */
export function tableSources(docs: ProjectNote[]): TableSource[] {
  const out: TableSource[] = []
  for (const d of docs) {
    let index = 0
    for (const b of parseDocument(d.text))
      if (b.kind === 'setup' && b.items.length) out.push({ doc: d.name, index: index++, setup: b })
  }
  return out
}

/** Il riferimento a una carta, scoperta o coperta, come lo legge il disegno */
export const cardSource = (c: TableCard, faceUp: boolean): string =>
  cardRefSource({ set: c.set, row: c.row, side: faceUp ? 'front' : 'back' })

/** La carta richiamata nello schema, con il suo lato, o null se non si trova */
function resolveCard(card: string, sets: LoadedSet[]): { card: TableCard; faceUp: boolean } | null {
  const ref = parseCardRef(anatomyCardSource(card))
  if (isMessage(ref)) return null
  const found = findCard(ref, sets)
  if (isMessage(found)) return null
  return { card: { set: found.set.name, row: found.row + 1 }, faceUp: ref.side !== 'back' }
}

/** Gli oggetti dello schema che vanno in gioco: carte, mazzi, e le carte di file e mani */
export function tableInits(setup: Setup, sets: LoadedSet[], templates: Template[]): PieceInit[] {
  const view = setupView(setup, sets, templates, 100000, TABLE_FONT)
  const items = view.items ?? setup.items
  const out: PieceInit[] = []
  items.forEach((it, i) => {
    if (it.kind === 'card' || it.kind === 'deck') {
      const r = resolveCard(it.card, sets)
      if (!r) return
      const box = view.boxes[i]
      const extra = it.kind === 'deck' ? (Math.min(it.count, DECK_LAYERS + 1) - 1) * DECK_STEP : 0
      out.push({
        kind: it.kind,
        card: r.card,
        x: it.x + (box.w - extra) / 2,
        y: it.y + (box.h - extra) / 2,
        ...pieceSize(r.card, sets, templates, it.scale),
        rotate: it.rotate,
        faceUp: r.faceUp,
        ...(it.scale !== undefined ? { scale: it.scale } : {}),
        ...(it.label ? { label: it.label } : {})
      })
    } else if (it.kind === 'row' || it.kind === 'hand') {
      for (const c of spreadCards(it, sets, templates).cards) {
        const r = resolveCard(c.card, sets)
        if (!r) continue
        out.push({
          kind: 'card',
          card: r.card,
          x: c.cx,
          y: c.cy,
          ...pieceSize(r.card, sets, templates, it.scale),
          rotate: c.rotate,
          faceUp: r.faceUp,
          ...(it.scale !== undefined ? { scale: it.scale } : {})
        })
      }
    }
  })
  return out
}

const PIECE_KINDS = new Set(['card', 'deck', 'row', 'hand'])
/** Testi e frecce: negli schemi del regolamento spiegano, sul tavolo si mostrano a richiesta */
const NOTE_KINDS = new Set(['text', 'arrow'])

/** Lo schema ha testi o frecce da mostrare a richiesta? */
export const hasNotes = (setup: Setup): boolean => setup.items.some((it) => NOTE_KINDS.has(it.kind))

/**
 * Lo schema senza carte, mazzi, file e mani. `background`: zone, forme e immagini, lo sfondo fisso
 * sotto i pezzi; `notes`: testi e frecce, sopra i pezzi quando si chiede di vederli.
 */
export const tableLayer = (setup: Setup, layer: 'background' | 'notes'): Setup => ({
  ...setup,
  items: setup.items.filter(
    (it) => !PIECE_KINDS.has(it.kind) && NOTE_KINDS.has(it.kind) === (layer === 'notes')
  )
})

/** Le carte di un set con le copie (colonna amount), una voce per copia */
export function setCopies(sets: LoadedSet[]): (set: string) => TableCard[] {
  return (name) => {
    const set = sets.find((s) => s.name === name)
    if (!set?.data) return []
    const { headers, rows } = set.data
    return rows.flatMap((row, i) =>
      Array.from({ length: rowToCard(headers, row).amount }, () => ({ set: name, row: i + 1 }))
    )
  }
}

/** Misure della carta dritta in mm */
export const pieceSize = (
  c: TableCard,
  sets: LoadedSet[],
  templates: Template[],
  scale = 1
): { w: number; h: number } => itemCardSize(cardSource(c, true), sets, templates, scale)
