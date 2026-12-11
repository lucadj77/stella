// Esperimenti di bilanciamento: le partite fra bot si giocano più volte, ogni volta con un valore
// diverso in una colonna del foglio (di una carta o di tutte), e i conti si mettono a confronto.
// Il foglio non cambia: le righe modificate vivono solo nella memoria delle partite.

/** Che cosa cambia in una serie di partite */
export interface BalanceChange {
  set: string
  column: string
  /** La riga della carta, da 1; null = tutte le carte del set */
  row: number | null
  /** Il valore da scrivere, o una variazione: "+1", "-2", "x1.5" */
  value: string
}

/** I valori scritti dall'utente: separati da virgola o punto e virgola, al massimo 8 */
export function parseValues(text: string): string[] {
  const out: string[] = []
  for (const v of text.split(/[;,]/).map((x) => x.trim()))
    if (v && !out.includes(v) && out.length < 8) out.push(v)
  return out
}

const NUM = /-?\d+(?:[.,]\d+)?/

/** Il nuovo contenuto di una cella: "+n"/"-n" e "xn" toccano il primo numero, il resto lo sostituisce */
export function changedCell(cell: string, value: string): string {
  const delta = /^([+-])\s*(\d+(?:[.,]\d+)?)$/.exec(value)
  const times = /^[x×*]\s*(\d+(?:[.,]\d+)?)$/i.exec(value)
  if (!delta && !times) return value
  const m = NUM.exec(cell)
  if (!m) return cell
  const old = Number(m[0].replace(',', '.'))
  const by = Number((delta ? delta[2] : times![1]).replace(',', '.'))
  const raw = delta ? (delta[1] === '+' ? old + by : old - by) : old * by
  // i conteggi restano interi quando lo erano
  const n = Number.isInteger(old) && !times ? raw : Math.round(raw * 100) / 100
  const text = String(n).replace('.', m[0].includes(',') ? ',' : '.')
  return cell.slice(0, m.index) + text + cell.slice(m.index + m[0].length)
}

/** Le righe con il cambio applicato; null se la colonna non c'è */
export function applyChange(
  headers: string[],
  rows: string[][],
  change: BalanceChange
): string[][] | null {
  const want = change.column.trim().toLowerCase()
  const k = headers.findIndex((h) => h.trim().toLowerCase() === want)
  if (k < 0) return null
  return rows.map((r, i) =>
    change.row === null || change.row === i + 1
      ? r.map((c, j) => (j === k ? changedCell(c ?? '', change.value) : c))
      : r
  )
}
