import type { SetDefinition } from '../project'

/** La colonna delle copie di base: `amount` */
export const AMOUNT = 'amount'

/**
 * La colonna del foglio con il numero di copie di ogni componente: quella scelta per il set
 * (`copies` in stella.json), o `amount`. Una cella vuota o che non è un numero vale 1.
 */
export function copiesColumn(set?: Pick<SetDefinition, 'copies'> | null): string {
  return set?.copies?.trim() || AMOUNT
}

/** Le copie scritte in una cella: un intero da 0 in su, o 1 */
export function parseCopies(value: string | undefined): number {
  const n = parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= 0 ? n : 1
}

/** Nomi di colonna che fanno pensare alle copie, nelle lingue dell'app */
const COPIES_HEADER =
  /^(amount|copies|copy|copie|copia|quantity|qty|quantità|quantita|qta|qtà|count|n\.? ?copie|numero copie|cantidad|copias|quantité|exemplaires|anzahl|menge|kopien)$/i

/** Colonne di un foglio che possono dire le copie: niente proprietà, traduzioni e `template` */
export function copiesCandidates(headers: string[]): string[] {
  return [
    ...new Set(
      headers
        .map((h) => h.trim())
        .filter((h) => h && !h.includes('.') && !h.includes('@') && h !== 'template')
    )
  ]
}

/**
 * La colonna delle copie da proporre per un foglio: `amount` se c'è, se no una colonna con un
 * nome da copie (copie, quantità, qty…); null se non ce n'è una
 */
export function guessCopiesColumn(headers: string[]): string | null {
  const list = copiesCandidates(headers)
  if (list.includes(AMOUNT)) return AMOUNT
  return list.find((h) => COPIES_HEADER.test(h)) ?? null
}
