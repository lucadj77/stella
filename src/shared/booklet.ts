// Libretto: le pagine di un documento disposte sui fogli scelti, da stampare fronte-retro e
// piegare. Due pagine per facciata se il foglio ne tiene solo una coppia (A5 su A4): si piega una
// volta. Quattro se ne tiene due coppie una sopra l'altra (A6 su A4): quelle in alto sono
// capovolte, si piega due volte e si taglia la piega in testa (o si taglia prima il foglio a metà
// e si mette la metà di sopra dentro quella di sotto). Più di quattro no: tre pieghe vengono
// imprecise, e una pagina più piccola sta al centro del foglio con i segni di taglio.
//
// Le pagine bianche che servono per riempire i fogli vanno al centro del libretto e non in fondo:
// l'ultima pagina resta la quarta di copertina, i bifogli tutti bianchi (i più interni) si
// sfilano e la carta bianca rimasta si ritaglia lasciando una linguetta per i punti. Con 10
// pagine restano 5 carte e 10 facciate.

import { msg, type Message } from './messages'

/** I fogli su cui si stampa il libretto; misure in punti PDF, in verticale */
export const BOOKLET_SHEETS = {
  A5: [419.53, 595.28],
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  Letter: [612, 792],
  Legal: [612, 1008],
  Tabloid: [792, 1224]
} as const

export type BookletSheet = keyof typeof BOOKLET_SHEETS

export const isBookletSheet = (s: unknown): s is BookletSheet =>
  typeof s === 'string' && Object.hasOwn(BOOKLET_SHEETS, s)

/** Il foglio proposto se non se n'è scelto uno */
export const DEFAULT_SHEET: BookletSheet = 'A4'

/** Una pagina sulla facciata: colonna 0 o 1, riga 0 (in alto) o 1, capovolta o no */
export interface BookletCell {
  page: number | null
  col: 0 | 1
  row: 0 | 1
  upsideDown: boolean
}

/** Come stanno le pagine sul foglio */
export interface BookletPlan {
  sheet: BookletSheet
  /** La facciata del PDF, già girata (larghezza e altezza in punti) */
  width: number
  height: number
  /** 1: due pagine affiancate, una piega; 2: due coppie una sopra l'altra, due pieghe */
  rows: 1 | 2
  /** Il lato di rilegatura del fronte-retro: quello che nel PDF sta in verticale */
  edge: 'long' | 'short'
  /** Dove comincia la griglia delle pagine (in basso a sinistra, punti PDF) */
  x: number
  y: number
}

/** Tolleranza in punti: l'A5 su A4 sta per un soffio, e le misure vengono arrotondate */
const SLACK = 1

/**
 * Come si stampano pagine larghe `w` e alte `h` (punti) sul foglio: null se non ci stanno
 * nemmeno a due a due
 */
export function bookletPlan(w: number, h: number, sheet: BookletSheet): BookletPlan | null {
  const [sw, sh] = BOOKLET_SHEETS[sheet]
  for (const rows of [2, 1] as const) {
    const gw = 2 * w
    const gh = rows * h
    // prima il verso del foglio uguale a quello della griglia
    const turns: [number, number][] =
      gw > gh
        ? [
            [sh, sw],
            [sw, sh]
          ]
        : [
            [sw, sh],
            [sh, sw]
          ]
    for (const [W, H] of turns) {
      if (gw > W + SLACK || gh > H + SLACK) continue
      return {
        sheet,
        width: W,
        height: H,
        rows,
        edge: H >= W ? 'long' : 'short',
        x: Math.max(0, (W - gw) / 2),
        y: Math.max(0, (H - gh) / 2)
      }
    }
  }
  return null
}

/** Il foglio più piccolo che tiene le pagine, o null se nessuno */
export function smallestSheet(w: number, h: number): BookletSheet | null {
  const all = (Object.keys(BOOKLET_SHEETS) as BookletSheet[]).sort(
    (a, b) =>
      BOOKLET_SHEETS[a][0] * BOOKLET_SHEETS[a][1] - BOOKLET_SHEETS[b][0] * BOOKLET_SHEETS[b][1]
  )
  return all.find((s) => bookletPlan(w, h, s)) ?? null
}

/**
 * Le posizioni del libretto (in ordine di lettura, `slots` in tutto) con la pagina che ci va:
 * le bianche in un blocco al centro, dopo un numero pari di pagine, così i bifogli più interni
 * restano tutti bianchi e la carta bianca rimasta è intera, da ritagliare. L'ultima pagina del
 * documento resta l'ultima del libretto; con un numero dispari di pagine la penultima facciata
 * (l'interno della quarta di copertina) resta bianca.
 */
export function bookletSlots(pages: number, slots: number): (number | null)[] {
  const seq: (number | null)[] = [...Array(pages).keys()]
  if (pages % 2) seq.splice(pages > 1 ? pages - 1 : pages, 0, null)
  // due pagine: la copertina e la quarta, l'interno bianco
  const before = seq.length === 2 ? 1 : Math.min(seq.length, 2 * Math.ceil(seq.length / 4))
  const blanks: null[] = Array(Math.max(0, slots - seq.length)).fill(null)
  return [...seq.slice(0, before), ...blanks, ...seq.slice(before)]
}

/** Fogli e pagine del libretto: le facciate in ordine di stampa, fronte e retro di ogni foglio */
export function bookletFaces(pages: number, rows: 1 | 2): BookletCell[][] {
  if (pages <= 0) return []
  const perSheet = 4 * rows
  const T = Math.ceil(pages / perSheet) * perSheet
  const at = bookletSlots(pages, T)
  const cell = (s: number, col: 0 | 1, row: 0 | 1, upsideDown = false): BookletCell => ({
    page: at[s],
    col,
    row,
    upsideDown
  })
  const out: BookletCell[][] = []
  for (let k = 0; k < T / perSheet; k++) {
    if (rows === 1) {
      // il bifoglio k dall'esterno: fuori la pagina dopo e quella prima della metà, dentro le altre
      out.push([cell(T - 1 - 2 * k, 0, 0), cell(2 * k, 1, 0)])
      out.push([cell(2 * k + 1, 0, 0), cell(T - 2 - 2 * k, 1, 0)])
    } else {
      // sotto il bifoglio esterno del foglio (2k), sopra quello interno (2k+1), capovolto: dopo
      // la piega in testa le pagine di sopra tornano dritte
      const o = 4 * k
      out.push([
        cell(T - 4 - o, 0, 0, true),
        cell(o + 3, 1, 0, true),
        cell(T - 1 - o, 0, 1),
        cell(o, 1, 1)
      ])
      out.push([
        cell(o + 2, 0, 0, true),
        cell(T - 3 - o, 1, 0, true),
        cell(o + 1, 0, 1),
        cell(T - 2 - o, 1, 1)
      ])
    }
  }
  return out
}

/** Quante carte bianche (da togliere o ritagliare) ha il libretto stampato */
export function bookletBlankLeaves(pages: number, rows: 1 | 2): number {
  const T = Math.ceil(pages / (4 * rows)) * 4 * rows
  const at = bookletSlots(pages, T)
  let n = 0
  for (let s = 0; s < T; s += 2) if (at[s] === null && at[s + 1] === null) n++
  return n
}

/** Il libretto fatto e come si stampa: la finestra e la riga di comando lo spiegano */
export interface BookletResult {
  data: Uint8Array
  plan: BookletPlan
  /** Fogli da stampare fronte-retro */
  sheets: number
  /** Carte bianche da togliere o ritagliare dopo la piega */
  blankLeaves: number
  /** Le pagine hanno dissolvenze, che Anteprima del Mac non disegna */
  fades: boolean
}

/** Come stampare, piegare e rifilare il libretto: i passi, per la finestra e la riga di comando */
export function bookletSteps(info: Omit<BookletResult, 'data' | 'fades'>): Message[] {
  const { plan } = info
  const steps = [
    msg('documents.booklet.print', {
      n: info.sheets,
      edge: msg(plan.edge === 'long' ? 'documents.booklet.long' : 'documents.booklet.short')
    }),
    msg(plan.rows === 2 ? 'documents.booklet.fold2' : 'documents.booklet.fold1')
  ]
  if (plan.rows === 2) steps.push(msg('documents.booklet.cutFirst'))
  // segni di taglio con almeno 2 mm di margine (drawMarks in main/export/booklet.ts)
  if (plan.x > 5.66 || plan.y > 5.66) steps.push(msg('documents.booklet.trim'))
  if (info.blankLeaves > 0) steps.push(msg('documents.booklet.blanks', { n: info.blankLeaves }))
  return steps
}

/** Il nome del file esportato: il libretto ha «-booklet» dopo il nome del documento */
export function docFileName(name: string, kind: string, booklet = false): string {
  return `${name}${booklet && kind === 'pdf' ? '-booklet' : ''}.${kind}`
}
