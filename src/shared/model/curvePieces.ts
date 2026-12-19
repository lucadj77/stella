// Il testo curvo con il markup: la riga si divide in pezzi (una lettera o un'icona, ognuno con i
// suoi stili) che si mettono uno per uno lungo l'arco.

import { parseMarkup, type Attrs, type Inline } from './markup'

export interface CurvePiece {
  /** Il pezzo come markup analizzato: le porzioni con stile che lo contengono, poi lui */
  node: Inline
  /** Un'icona o un campo ({nome}), non una lettera */
  ref: boolean
}

/** Il testo ha stili o icone: senza, basta il testo curvo semplice */
export function richCurve(src: string): boolean {
  const walk = (list: Inline[]): boolean => list.some((n) => n.t === 'span' || n.t === 'ref')
  return parseMarkup(src).blocks.some((b) => walk(b.children))
}

/** Le lettere e le icone della riga, in ordine; gli a capo diventano spazi */
export function curvePieces(
  src: string,
  transform?: 'upper' | 'lower' | 'capitalize' | 'smallcaps' | 'none'
): CurvePiece[] {
  const out: CurvePiece[] = []
  let afterSpace = true
  const wrap = (chain: Attrs[], node: Inline): Inline =>
    chain.reduceRight<Inline>((inner, attrs) => ({ t: 'span', attrs, children: [inner] }), node)
  const letter = (chain: Attrs[], ch: string): void => {
    let c = ch
    if (transform === 'upper') c = c.toUpperCase()
    else if (transform === 'lower') c = c.toLowerCase()
    else if (transform === 'capitalize' && afterSpace) c = c.toUpperCase()
    afterSpace = /\s/.test(ch)
    out.push({ node: wrap(chain, { t: 'text', text: c }), ref: false })
  }
  const walk = (list: Inline[], chain: Attrs[]): void => {
    for (const n of list) {
      if (n.t === 'text') for (const ch of n.text.replace(/\s*\n\s*/g, ' ')) letter(chain, ch)
      else if (n.t === 'br') letter(chain, ' ')
      else if (n.t === 'ref') {
        out.push({ node: wrap(chain, n), ref: true })
        afterSpace = false
      } else walk(n.children, [...chain, n.attrs])
    }
  }
  parseMarkup(src).blocks.forEach((b, i) => {
    if (i) letter([], ' ')
    walk(b.children, [])
  })
  return out
}

/** Un punto dell'arco del testo curvo e la direzione della riga lì, in gradi */
export interface ArcPoint {
  x: number
  y: number
  angle: number
}

/**
 * Il punto a distanza `u` dal centro dell'arco, misurata lungo l'arco (negativa verso sinistra).
 * Stesso arco di curveArc: corda da x a x+w all'altezza `base`, freccia `sag` (positiva a ponte).
 */
export function arcPoint(
  o: { x: number; w: number; base: number; sag: number },
  u: number
): ArcPoint {
  const half = o.w / 2
  const cx = o.x + half
  if (Math.abs(o.sag) < 1e-6) return { x: cx + u, y: o.base, angle: 0 }
  const sag = Math.abs(o.sag)
  const r = (half * half + sag * sag) / (2 * sag)
  const a = u / r
  if (o.sag > 0) {
    const cy = o.base - sag + r
    return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a), angle: (a * 180) / Math.PI }
  }
  const cy = o.base + sag - r
  return { x: cx + r * Math.sin(a), y: cy + r * Math.cos(a), angle: (-a * 180) / Math.PI }
}
