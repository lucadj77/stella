import { describe, expect, it } from 'vitest'
import {
  bookletBlankLeaves,
  bookletFaces,
  bookletPlan,
  bookletSlots,
  smallestSheet,
  type BookletCell
} from '../booklet'

/** mm in punti PDF */
const mm = (n: number): number => (n * 72) / 25.4

/**
 * Stampa fronte-retro, piega e lettura simulate: il fronte di ogni foglio verso chi guarda, il
 * retro specchiato da sinistra a destra (rilegatura sul lato verticale del PDF). Per due righe:
 * la metà di sopra piegata indietro, poi la metà sinistra piegata indietro, piega in testa
 * tagliata. I fogli piegati si infilano uno nell'altro, il primo fuori. Restituisce le pagine in
 * ordine di lettura, null se una è storta o la costola non è a sinistra.
 */
function readFolded(faces: BookletCell[][], rows: 1 | 2): (number | null)[] | null {
  const sigs: (number | null)[][] = []
  for (let s = 0; s < faces.length; s += 2) {
    const front = faces[s]
    const back = faces[s + 1]
    type Region = {
      x: number
      y: number
      z: number
      nf: number
      hf: number
      f: BookletCell
      b: BookletCell
    }
    const regions: Region[] = front.map((f) => {
      const b = back.find((c) => c.row === f.row && c.col === 1 - f.col)!
      return {
        x: f.col + 0.5,
        y: rows === 2 ? (f.row === 0 ? 1.5 : 0.5) : 0.5,
        z: 0,
        nf: 1,
        hf: 0,
        f,
        b
      }
    })
    const fold = (axis: 'h' | 'v', c: number, moving: (g: Region) => boolean): void => {
      const bot = Math.min(...regions.map((g) => g.z)) - 1
      for (const g of regions.filter(moving)) {
        if (axis === 'h') {
          g.y = 2 * c - g.y
          g.hf++
        } else g.x = 2 * c - g.x
        g.nf *= -1
        // piegata indietro: va dietro, in ordine rovesciato
        g.z = bot - (g.z - (bot + 1))
      }
    }
    if (rows === 2) fold('h', 1, (g) => g.y > 1)
    fold('v', 1, (g) => g.x < 1)
    if (regions.some((g) => g.x < 1)) return null
    const order: (number | null)[] = []
    for (const g of [...regions].sort((a, b) => b.z - a.z)) {
      const pair = g.nf === 1 ? [g.f, g.b] : [g.b, g.f]
      for (const c of pair) {
        // dritta se capovolta in stampa e girata un numero dispari di volte, o nessuna delle due
        if (c.page !== null && c.upsideDown !== (g.hf % 2 === 1)) return null
        order.push(c.page)
      }
    }
    sigs.push(order)
  }
  const nest = (i: number): (number | null)[] => {
    if (i >= sigs.length) return []
    const h = sigs[i].length / 2
    return [...sigs[i].slice(0, h), ...nest(i + 1), ...sigs[i].slice(h)]
  }
  return nest(0)
}

describe('bookletSlots', () => {
  it('fills the sheets with blanks in the middle, the last page stays last', () => {
    // 10 pagine su 16 posti: 6 bianche dopo la sesta
    expect(bookletSlots(10, 16)).toEqual([
      0,
      1,
      2,
      3,
      4,
      5,
      null,
      null,
      null,
      null,
      null,
      null,
      6,
      7,
      8,
      9
    ])
    expect(bookletSlots(8, 8)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })
  it('an odd count leaves the inside of the back cover blank', () => {
    expect(bookletSlots(5, 8)).toEqual([0, 1, 2, 3, null, null, null, 4])
    expect(bookletSlots(1, 4)).toEqual([0, null, null, null])
  })
})

describe('bookletFaces', () => {
  it('8 pages, one fold: two sheets, the outer one with the covers', () => {
    expect(bookletFaces(8, 1).map((f) => f.map((c) => c.page))).toEqual([
      [7, 0],
      [1, 6],
      [5, 2],
      [3, 4]
    ])
  })
  it('8 pages, two folds: the classic quarter sheet', () => {
    const [front, back] = bookletFaces(8, 2)
    const show = (f: BookletCell[]): string[] =>
      f.map((c) => `${c.row}${c.col}:${(c.page ?? -1) + 1}${c.upsideDown ? 'v' : ''}`)
    expect(show(front)).toEqual(['00:5v', '01:4v', '10:8', '11:1'])
    expect(show(back)).toEqual(['00:3v', '01:6v', '10:2', '11:7'])
  })
  it('folded and read, every page comes in order and upright', () => {
    for (const rows of [1, 2] as const)
      for (let n = 1; n <= 41; n++) {
        const read = readFolded(bookletFaces(n, rows), rows)
        expect(read, `${n} pages, ${rows} rows`).not.toBeNull()
        expect(read!.filter((p) => p !== null)).toEqual([...Array(n).keys()])
        expect(read![read!.length - 1], 'last page last').toBe(n === 1 ? null : n - 1)
      }
  })
  it('10 pages in A6 on A4: a whole blank bifolium and one blank leaf, 5 leaves left', () => {
    const read = readFolded(bookletFaces(10, 2), 2)!
    expect(read).toEqual(bookletSlots(10, 16))
    expect(bookletBlankLeaves(10, 2)).toBe(3)
    expect(bookletBlankLeaves(10, 1)).toBe(1)
    expect(bookletBlankLeaves(8, 2)).toBe(0)
  })
})

describe('bookletPlan', () => {
  const A4 = [mm(210), mm(297)] as const
  const A5 = [mm(148), mm(210)] as const
  const A6 = [mm(105), mm(148)] as const
  const A7 = [mm(74), mm(105)] as const
  it('A5 on A4: two per side on landscape, short edge', () => {
    expect(bookletPlan(A5[0], A5[1], 'A4')).toMatchObject({ rows: 1, edge: 'short' })
    expect(bookletPlan(A5[0], A5[1], 'A4')!.width).toBeGreaterThan(
      bookletPlan(A5[0], A5[1], 'A4')!.height
    )
  })
  it('A6 on A4: four per side on portrait, long edge', () => {
    expect(bookletPlan(A6[0], A6[1], 'A4')).toMatchObject({ rows: 2, edge: 'long' })
  })
  it('A7 on A4: four per side, centered for trimming', () => {
    const p = bookletPlan(A7[0], A7[1], 'A4')!
    expect(p.rows).toBe(2)
    expect(p.x).toBeGreaterThan(mm(25))
  })
  it('too big: no plan, and the smallest sheet that works', () => {
    expect(bookletPlan(A4[0], A4[1], 'A4')).toBeNull()
    expect(smallestSheet(A4[0], A4[1])).toBe('A3')
    expect(smallestSheet(A6[0], A6[1])).toBe('A5')
    expect(smallestSheet(mm(400), mm(600))).toBeNull()
  })
})
