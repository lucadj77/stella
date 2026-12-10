import type { Slice } from './template'

// Cornici a 9 sezioni: gli angoli dell'immagine restano com'erano, i lati si allungano in una
// sola direzione e il centro si allunga in tutte e due. Così una cornice disegnata una volta va
// bene per riquadri di qualunque misura.

type Four = [number, number, number, number]

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Le nove parti: dove vanno nel livello (dst, mm) e da dove vengono nell'immagine (src) */
export function sliceCells(dst: Rect, src: Rect, s: Slice): { dst: Rect; src: Rect }[] {
  // i bordi dell'immagine: frazioni della sua larghezza e altezza, al massimo metà per lato
  const [st, sr, sb, sl] = s.src.map((v) => Math.max(0, Math.min(0.5, v)))
  // i bordi del livello: se insieme superano la misura del livello si restringono in proporzione
  let [dt, dr, db, dl] = s.border.map((v) => Math.max(0, v))
  const kx = dl + dr > dst.w ? dst.w / (dl + dr) : 1
  const ky = dt + db > dst.h ? dst.h / (dt + db) : 1
  dl *= kx
  dr *= kx
  dt *= ky
  db *= ky
  const xsD = [dst.x, dst.x + dl, dst.x + dst.w - dr, dst.x + dst.w]
  const ysD = [dst.y, dst.y + dt, dst.y + dst.h - db, dst.y + dst.h]
  const xsS = [src.x, src.x + sl * src.w, src.x + src.w * (1 - sr), src.x + src.w]
  const ysS = [src.y, src.y + st * src.h, src.y + src.h * (1 - sb), src.y + src.h]
  const cells: { dst: Rect; src: Rect }[] = []
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const d = { x: xsD[c], y: ysD[r], w: xsD[c + 1] - xsD[c], h: ysD[r + 1] - ysD[r] }
      const o = { x: xsS[c], y: ysS[r], w: xsS[c + 1] - xsS[c], h: ysS[r + 1] - ysS[r] }
      if (d.w > 1e-6 && d.h > 1e-6 && o.w > 1e-9 && o.h > 1e-9) cells.push({ dst: d, src: o })
    }
  return cells
}

const nums = (s: string): number[] | null => {
  const parts = s
    .trim()
    .split(/[\s;]+/)
    .filter(Boolean)
  const out = parts.map((p) => Number(p.replace('%', '').replace(',', '.')))
  return parts.length && out.every(Number.isFinite) ? out : null
}

/** 1, 2 o 4 valori come in CSS: tutti, verticale orizzontale, alto destra basso sinistra */
const four = (v: number[]): Four | null =>
  v.length === 1
    ? [v[0], v[0], v[0], v[0]]
    : v.length === 2
      ? [v[0], v[1], v[0], v[1]]
      : v.length === 4
        ? [v[0], v[1], v[2], v[3]]
        : null

/**
 * Testo di una cella: "bordi dell'immagine in % / bordi nel livello in mm", per esempio
 * "30 / 6" o "25 30 25 30 / 5 8 5 8". "none" o vuoto toglie la cornice.
 */
export function parseSlice(text: string): Slice | null | undefined {
  const t = text.trim()
  if (!t || /^(none|no|0)$/i.test(t)) return null
  const [a, b] = t.split('/')
  if (b === undefined) return undefined
  const src = nums(a)
  const border = nums(b)
  const s = src && four(src)
  const d = border && four(border)
  if (!s || !d || s.some((v) => v < 0 || v > 50) || d.some((v) => v < 0)) return undefined
  return { src: s.map((v) => v / 100) as Four, border: d }
}

const fmt = (n: number): string => String(Math.round(n * 1000) / 1000)

const short = (v: number[]): string =>
  v.every((x) => x === v[0])
    ? fmt(v[0])
    : v[0] === v[2] && v[1] === v[3]
      ? `${fmt(v[0])} ${fmt(v[1])}`
      : v.map(fmt).join(' ')

/** L'inverso di parseSlice */
export function sliceText(s: Slice | null | undefined): string {
  if (!s) return ''
  return `${short(s.src.map((v) => v * 100))} / ${short(s.border)}`
}
