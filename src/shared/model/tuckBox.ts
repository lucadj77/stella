// La scatola per il mazzo (tuck box): la fustella stesa su un foglio, da stampare, tagliare,
// piegare e incollare. Qui solo la geometria e il disegno in SVG, in millimetri: le immagini
// delle carte le mette chi chiama.

export interface TuckBoxInput {
  /** Misura di una carta, in mm */
  cardW: number
  cardH: number
  /** Quante carte entrano */
  count: number
  /** Spessore di una carta in mm: 0,3 il cartoncino, circa il doppio con le bustine */
  cardThick: number
  /** Gioco in più su ogni misura, in mm */
  slack: number
}

export interface BoxRect {
  x: number
  y: number
  w: number
  h: number
}

export type BoxPanel = 'back' | 'left' | 'front' | 'right' | 'top' | 'bottom'

export interface TuckBox {
  /** Misure interne della scatola montata: larghezza, altezza, profondità */
  W: number
  H: number
  D: number
  /** Misura della fustella stesa */
  width: number
  height: number
  panels: Record<BoxPanel, BoxRect>
  glue: BoxRect
  /** Il contorno da tagliare, come tracciato SVG */
  cut: string
  /** Le pieghe: x1, y1, x2, y2 */
  folds: [number, number, number, number][]
}

export const DEFAULT_CARD_THICK = 0.3
export const DEFAULT_SLACK = 1.5
/** Sotto questa profondità i lembi non si piegano più bene */
export const MIN_DEPTH = 6

const r2 = (n: number): number => Math.round(n * 100) / 100

export function tuckBox(input: TuckBoxInput): TuckBox {
  const W = r2(input.cardW + input.slack)
  const H = r2(input.cardH + input.slack)
  const D = r2(
    Math.max(MIN_DEPTH, Math.max(1, input.count) * Math.max(0.05, input.cardThick) + input.slack)
  )
  // linguetta da incollare, linguetta che si infila, alette antipolvere
  const G = r2(Math.min(12, Math.max(6, D * 0.8)))
  const T = r2(Math.min(15, Math.max(8, D * 0.8)))
  const dust = r2(Math.max(4, Math.min(D - 1, W / 2 - 1)))
  const xa = G
  const xb = xa + W
  const xc = xb + D
  const xd = xc + W
  const xe = xd + D
  const yT = D + T
  const yB = yT + H
  const yEnd = yB + D + T
  const corner = Math.min(4, T / 2)
  const notch = Math.min(9, W * 0.14)
  const mid = (xc + xd) / 2
  const p = (x: number, y: number): string => `${r2(x)} ${r2(y)}`
  // un'aletta antipolvere sopra (dir -1) o sotto (dir 1) il lato fra x1 e x2, percorsa da x1 a x2
  const flap = (x1: number, x2: number, y: number, dir: number): string => {
    const s = Math.sign(x2 - x1)
    const tip = y + dir * dust
    return (
      `L${p(x1 + s * 1.5, tip - dir * 2)} Q${p(x1 + s * 1.5, tip)} ${p(x1 + s * 3.5, tip)} ` +
      `L${p(x2 - s * 3.5, tip)} Q${p(x2 - s * 1.5, tip)} ${p(x2 - s * 1.5, tip - dir * 2)} L${p(x2, y)}`
    )
  }
  // il coperchio con la linguetta che si infila, dal bordo y verso fuori, percorso da x1 a x2
  const lid = (x1: number, x2: number, y: number, dir: number): string => {
    const s = Math.sign(x2 - x1)
    const fold = y + dir * D
    const tip = fold + dir * T
    return (
      `L${p(x1, fold)} L${p(x1 + s * 0.6, tip - dir * corner)} ` +
      `Q${p(x1 + s * 0.6, tip)} ${p(x1 + s * (0.6 + corner), tip)} ` +
      `L${p(x2 - s * (0.6 + corner), tip)} Q${p(x2 - s * 0.6, tip)} ${p(x2 - s * 0.6, tip - dir * corner)} ` +
      `L${p(x2, fold)} L${p(x2, y)}`
    )
  }
  const cut =
    `M${p(xa, yT)} ` +
    lid(xa, xb, yT, -1) +
    ' ' +
    flap(xb, xc, yT, -1) +
    // l'incavo per il pollice sul davanti
    ` L${p(mid - notch, yT)} A${r2(notch)} ${r2(notch)} 0 0 0 ${p(mid + notch, yT)} L${p(xd, yT)} ` +
    flap(xd, xe, yT, -1) +
    ` L${p(xe, yB)} ` +
    flap(xe, xd, yB, 1) +
    ' ' +
    lid(xd, xc, yB, 1) +
    ' ' +
    flap(xc, xb, yB, 1) +
    ` L${p(xa, yB)} L${p(0, yB - 3)} L${p(0, yT + 3)} Z`
  const folds: TuckBox['folds'] = [
    [xa, yT, xa, yB],
    [xb, yT, xb, yB],
    [xc, yT, xc, yB],
    [xd, yT, xd, yB],
    [xa, yT, xb, yT],
    [xa, yT - D, xb, yT - D],
    [xb, yT, xc, yT],
    [xd, yT, xe, yT],
    [xc, yB, xd, yB],
    [xc, yB + D, xd, yB + D],
    [xb, yB, xc, yB],
    [xd, yB, xe, yB]
  ].map((f) => f.map(r2) as [number, number, number, number])
  return {
    W,
    H,
    D,
    width: r2(xe),
    height: r2(yEnd),
    panels: {
      back: { x: xa, y: yT, w: W, h: H },
      left: { x: xb, y: yT, w: D, h: H },
      front: { x: xc, y: yT, w: W, h: H },
      right: { x: xd, y: yT, w: D, h: H },
      top: { x: xa, y: yT - D, w: W, h: D },
      bottom: { x: xc, y: yB, w: W, h: D }
    },
    glue: { x: 0, y: yT, w: G, h: H },
    cut,
    folds
  }
}

export type BoxSheet = 'a4' | 'letter' | 'a3' | 'fit'
export const BOX_SHEETS: Record<Exclude<BoxSheet, 'fit'>, [number, number]> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  a3: [297, 420]
}
/** Bordo che le stampanti di casa non stampano */
export const SHEET_MARGIN = 6

export interface BoxPage {
  /** Misura della pagina in mm */
  w: number
  h: number
  /** La fustella sta ruotata di un quarto di giro */
  turned: boolean
  /** La fustella entra nel foglio scelto */
  fits: boolean
}

/** Come la fustella sta sul foglio: dritta se entra, girata se entra solo così */
export function boxPage(box: Pick<TuckBox, 'width' | 'height'>, sheet: BoxSheet): BoxPage {
  if (sheet === 'fit')
    return {
      w: r2(box.width + 2 * SHEET_MARGIN),
      h: r2(box.height + 2 * SHEET_MARGIN),
      turned: false,
      fits: true
    }
  const [a, b] = BOX_SHEETS[sheet]
  const inside = (w: number, h: number, pw: number, ph: number): boolean =>
    w <= pw - 2 * SHEET_MARGIN && h <= ph - 2 * SHEET_MARGIN
  // prima il foglio in piedi, poi sdraiato: la fustella resta dritta e si legge meglio
  if (inside(box.width, box.height, a, b)) return { w: a, h: b, turned: false, fits: true }
  if (inside(box.width, box.height, b, a)) return { w: b, h: a, turned: false, fits: true }
  return { w: a, h: b, turned: false, fits: false }
}

export type BoxFace = 'none' | 'card' | 'back'

export interface BoxArt {
  /** Colore del cartoncino stampato, vuoto = bianco */
  color: string
  /** Colore delle scritte */
  ink: string
  title: string
  /** Scritta sul fondo, di solito il numero delle carte */
  note: string
  /** Immagini già pronte (data: URL) per il davanti e il dietro, alla misura di una carta */
  front?: string
  back?: string
  /** Disegna le pieghe tratteggiate: senza, restano solo i segni fuori dal contorno */
  folds: boolean
}

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Un'immagine dentro un riquadro, intera e centrata, con un margine */
function picture(href: string, r: BoxRect, cardW: number, cardH: number): string {
  const pad = 3
  const k = Math.min((r.w - 2 * pad) / cardW, (r.h - 2 * pad) / cardH)
  const w = cardW * k
  const h = cardH * k
  return `<image href="${esc(href)}" x="${r2(r.x + (r.w - w) / 2)}" y="${r2(r.y + (r.h - h) / 2)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet"/>`
}

/** Una scritta al centro di un riquadro, girata di `turn` gradi, che non esce dal lato lungo */
function label(text: string, r: BoxRect, turn: number, ink: string, max: number): string {
  if (!text.trim()) return ''
  const along = turn % 180 === 0 ? r.w : r.h
  const across = turn % 180 === 0 ? r.h : r.w
  const size = r2(
    Math.max(2, Math.min(max, across * 0.5, ((along - 6) / Math.max(1, text.length)) * 1.8))
  )
  const cx = r2(r.x + r.w / 2)
  const cy = r2(r.y + r.h / 2)
  return `<text x="${cx}" y="${cy}" transform="rotate(${turn} ${cx} ${cy})" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${esc(ink)}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`
}

/**
 * La fustella in SVG, in millimetri e a misura vera. `card` è la misura delle immagini di
 * davanti e dietro
 */
export function tuckBoxSvg(box: TuckBox, art: BoxArt, card: { w: number; h: number }): string {
  const { panels } = box
  const parts: string[] = []
  parts.push(
    `<path d="${box.cut}" fill="${esc(art.color || '#ffffff')}" stroke="none" data-box="fill"/>`
  )
  if (art.front) parts.push(picture(art.front, panels.front, card.w, card.h))
  else parts.push(label(art.title, panels.front, 0, art.ink, 9))
  if (art.back) parts.push(picture(art.back, panels.back, card.w, card.h))
  parts.push(label(art.title, panels.left, 90, art.ink, 7))
  parts.push(label(art.title, panels.right, -90, art.ink, 7))
  // il coperchio si legge dal davanti: nella fustella stesa è capovolto
  parts.push(label(art.title, panels.top, 180, art.ink, 6))
  parts.push(label(art.note, panels.bottom, 0, art.ink, 5))
  if (art.folds)
    for (const [x1, y1, x2, y2] of box.folds)
      parts.push(
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#808080" stroke-width="0.2" stroke-dasharray="1.5 1.5" data-box="fold"/>`
      )
  parts.push(
    `<path d="${box.cut}" fill="none" stroke="#000000" stroke-width="0.25" stroke-linejoin="round" data-box="cut"/>`
  )
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}mm" height="${box.height}mm" ` +
    `viewBox="-0.5 -0.5 ${r2(box.width + 1)} ${r2(box.height + 1)}">${parts.filter(Boolean).join('')}</svg>`
  )
}

/** La pagina da stampare: la fustella al centro del foglio, a misura vera */
export function tuckBoxPage(svg: string, box: TuckBox, page: BoxPage, title: string): string {
  const left = r2((page.w - box.width) / 2)
  const top = r2((page.h - box.height) / 2)
  // il riquadro dell'SVG ha mezzo millimetro in più per lato, per non tagliare il contorno
  const sized = svg
    .replace(`width="${box.width}mm"`, `width="${r2(box.width + 1)}mm"`)
    .replace(`height="${box.height}mm"`, `height="${r2(box.height + 1)}mm"`)
  return (
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>` +
    `@page{size:${page.w}mm ${page.h}mm;margin:0}html,body{margin:0;padding:0}` +
    `body{width:${page.w}mm;height:${page.h}mm;position:relative;overflow:hidden}` +
    `svg{position:absolute;left:${r2(left - 0.5)}mm;top:${r2(top - 0.5)}mm}` +
    `</style></head><body>${sized}</body></html>`
  )
}
