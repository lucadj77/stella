import { genericRef, withRow } from '../../../shared/tableSchema'
import { parseWhenLine, type TableVariant } from '../../../shared/tableVariants'

// Il pannello dell'editor dello schema del tavolo: il tavolo (giocatori, colore), le aree con le
// loro aree nascoste, e le proprietà dell'elemento scelto. Ogni modifica dà uno schema nuovo.

/** Come si scrive un pezzo nei campi: `cube:red` o `Set/2` */
export const pieceText = (card: string): string => (card.startsWith('@') ? card.slice(1) : card)

/** Il pezzo scritto in un campo, come lo tiene lo schema */
export const pieceRef = (text: string): string => genericRef(text.trim()) ?? withRow(text.trim())

export const SHAPES = ['pawn', 'meeple', 'cube', 'disc'] as const

export const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const

/** Il colore del giocatore dell'area, sostituito per ogni posto */
export const SEAT_COLOR = '{color}'

/** La riga del set con il numero del posto */
export const SEAT_ROW = '{seat}'

/** Una voce di «Solo se…» */
export type CondTerm =
  | { kind: 'players'; cmp: string; value: number }
  | { kind: 'switch'; name: string; on: boolean }
  | { kind: 'option'; variant: string; option: string; on: boolean }

export const CMP_SHOWN: [string, string][] = [
  ['=', '='],
  ['!=', '≠'],
  ['<', '<'],
  ['>', '>'],
  ['<=', '≤'],
  ['>=', '≥']
]

/** Le parti di una condizione «Solo se…», lette secondo le varianti del tavolo */
export function condTerms(cond: string, variants: TableVariant[]): CondTerm[] | null {
  if (!cond.trim()) return []
  const w = parseWhenLine(`when ${cond.trim()}`)
  if (!w) return null
  const named = (name: string, on: boolean): CondTerm => {
    const v = variants.find((x) => x.options.includes(name))
    return v ? { kind: 'option', variant: v.name, option: name, on } : { kind: 'switch', name, on }
  }
  return [
    ...(w.players ?? []).map((p): CondTerm => ({ kind: 'players', cmp: p.cmp, value: p.value })),
    ...w.on.map((n) => named(n, true)),
    ...w.off.map((n) => named(n, false))
  ]
}

export const termText = (x: CondTerm): string =>
  x.kind === 'players'
    ? `players ${x.cmp} ${x.value}`
    : `${x.on ? '' : 'not '}${JSON.stringify(x.kind === 'switch' ? x.name : x.option)}`
