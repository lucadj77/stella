// Le preferenze di chi guarda il tavolo: tipi e valori di base (vedi TablePrefs.tsx)

/** La vista della mano: `row` una fila che scorre, `wrap` a capo (ogni `perRow` carte, 0 = al bordo) */
export interface HandView {
  layout: 'row' | 'wrap'
  perRow: number
  /** Quanto una carta copre la precedente, in % della sua larghezza */
  overlap: number
}
/** Dove sta la mano: sotto il tavolo o a lato (comodo con gli schermi larghi) */
export type HandPlace = 'bottom' | 'left' | 'right'
/** Dove compaiono i messaggi del tavolo: riga (top, middle, bottom) e colonna (left, center, right) */
export type MsgPos = 'tl' | 'tc' | 'tr' | 'ml' | 'mc' | 'mr' | 'bl' | 'bc' | 'br'
export const MSG_POS: MsgPos[] = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br']
/** Le grandezze del testo dei messaggi, in px: piccolo, normale, grande, molto grande, enorme */
export const MSG_SIZES = [14, 18, 22, 28, 36]
/** Le trasparenze dello sfondo dei messaggi che si possono scegliere, in % */
export const MSG_CLEAR = [0, 15, 30, 50, 70]
export interface MsgLook {
  pos: MsgPos
  /** Trasparenza dello sfondo, % */
  clear: number
  size: number
}
export const MSG_LOOK: MsgLook = { pos: 'tc', clear: 15, size: 18 }

/** Le dimensioni minime delle etichette sullo schermo, in px: nessuna, piccola, media, grande */
export const LABEL_MINS = [0, 11, 14, 18]

/**
 * La grandezza di un'etichetta del tavolo (in mm, come il tavolo) che sullo schermo non scende
 * sotto la dimensione minima scelta: la dà la variabile CSS del tavolo, così lo zoom non ridisegna
 * i pezzi
 */
export const labelFont = (mm: number): string => `max(${mm}px, var(--table-label-min, 0px))`
