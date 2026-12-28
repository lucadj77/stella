import type { SetDefinition } from '../project'

/**
 * La colonna delle copie di un set senza `copies` in stella.json: `amount`, quella dei progetti
 * fatti prima che i set nuovi usassero `copies`
 */
export const AMOUNT = 'amount'

/**
 * La colonna delle copie dei set nuovi: `copies`. Il set la scrive in stella.json (`copies`), così
 * i progetti di prima, senza la chiave, continuano a leggere `amount`
 */
export const NEW_COPIES = 'copies'

/** Un nome che è la colonna delle copie di qualche set: `amount` o `copies` */
export const isCopiesName = (h: string): boolean => h === AMOUNT || h === NEW_COPIES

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
 * La colonna delle copie da proporre per un foglio: `amount` o `copies` se c'è, se no una colonna
 * con un nome da copie (copie, quantità, qty…); null se non ce n'è una
 */
export function guessCopiesColumn(headers: string[]): string | null {
  const list = copiesCandidates(headers)
  if (list.includes(AMOUNT)) return AMOUNT
  if (list.includes(NEW_COPIES)) return NEW_COPIES
  return list.find((h) => COPIES_HEADER.test(h)) ?? null
}
