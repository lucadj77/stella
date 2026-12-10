import { describe, expect, it } from 'vitest'
import {
  cardPoints,
  cardScoreLine,
  cardTotals,
  parseCardScoreLine,
  type CardCell,
  type CardScoreWorld
} from '../tableCardScore'
import { scoreSheet } from '../tableScore'
import { parseTableSchema, schemaSource } from '../tableSchema'
import type { TablePiece, TableState } from '../table'

// una griglia 4x4 di caselle 10x10 per il giocatore 1 (area 0-100), come quella di Rising Stars:
// sponsor nella prima riga e nella prima colonna, produzioni nelle altre caselle
const cell = (r: number, c: number): CardCell => ({
  grid: 'griglia',
  seat: 0,
  r,
  c,
  rows: 4,
  cols: 4,
  box: { x: (c - 1) * 10, y: (r - 1) * 10, w: 10, h: 10, cx: 0, cy: 0, rotate: 0 }
})
const cells: CardCell[] = []
for (let r = 1; r <= 4; r++) for (let c = 1; c <= 4; c++) if (r > 1 || c > 1) cells.push(cell(r, c))

/** set/row → campi */
const data: Record<string, Record<string, string>> = {
  'sponsor/1': { template: 'A+B', a: 'film', b: 'serie' },
  'sponsor/2': { template: 'ud', ptUguali: '6', ptDiversi: '3' },
  'sponsor/3': { template: 'ABC', a: 'film', b: 'serie', c: 'teatro' },
  'produzioni/1': { fmt: 'film', punti: '{pt:2}' },
  'produzioni/2': { fmt: 'serie', punti: '{pt:3}' },
  'produzioni/3': { fmt: 'teatro', punti: '1' }
}

const world: CardScoreWorld = {
  place: () => null,
  areas: (seat) => (seat === 0 ? [{ x: 0, y: 0, w: 100, h: 100, cx: 50, cy: 50, rotate: 0 }] : []),
  field: (card, col) => data[`${card.set}/${card.row}`]?.[col],
  tags: () => [],
  cells: () => cells,
  template: (card) => data[`${card.set}/${card.row}`]?.template
}

let id = 0
const at = (
  set: string,
  row: number,
  r: number,
  c: number,
  over: Partial<TablePiece> = {}
): TablePiece => ({
  id: `p${id++}`,
  kind: 'card',
  cards: [{ set, row }],
  x: (c - 1) * 10 + 5,
  y: (r - 1) * 10 + 5,
  w: 8,
  h: 8,
  rotate: 0,
  faceUp: true,
  ...over
})

describe('card score', () => {
  it('reads and writes the line', () => {
    const cs = parseCardScoreLine(
      'card score "Sponsor" set=sponsor template=A+B self=yes =COUNT(line, fmt={card.a}) + 1'
    )!
    expect(cs).toMatchObject({ label: 'Sponsor', set: 'sponsor', template: 'A+B', self: true })
    expect(cs.formula).toBe('=COUNT(line, fmt={card.a}) + 1')
    expect(parseCardScoreLine(cardScoreLine(cs))).toEqual(cs)
    expect(parseCardScoreLine('card score "X" set=a')).toBeNull()
    const lines = [
      'card score "Sponsor" set=sponsor =1',
      'area player',
      'grid griglia 0,0 4x4 cell=10x10'
    ]
    const starts = lines.map((_, k) => lines.slice(0, k).join('\n').length + (k ? 1 : 0))
    const schema = parseTableSchema(lines, starts)
    expect(schema.bad).toEqual([])
    expect(schema.cardScores?.length).toBe(1)
    expect(schemaSource(schema)).toContain('card score "Sponsor" set=sponsor =1')
  })

  it('counts the line of a sponsor, the distinct formats and the positions', () => {
    const pieces = [
      at('sponsor', 1, 1, 2), // colonna 2
      at('produzioni', 1, 2, 2),
      at('produzioni', 2, 3, 2),
      at('produzioni', 1, 4, 2),
      at('sponsor', 2, 2, 1), // riga 2: film serie teatro? no, solo 2,2 film + 2,3 teatro
      at('produzioni', 3, 2, 3),
      at('sponsor', 3, 1, 3), // colonna 3: 2,3 teatro
      at('meeple', 1, 2, 2, { w: 3, h: 3 }) // una star sulla prima produzione
    ]
    const s: TableState = { nextId: 99, pieces }
    const rules = [
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=A+B =COUNT(line, fmt={card.a}) + COUNT(line, fmt={card.b})'
      )!,
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=ud =IF(COUNT(line) < 3; 0; IF(DISTINCT(line.fmt) = 1; {card.ptUguali}; IF(DISTINCT(line.fmt) = 3; {card.ptDiversi}; 0)))'
      )!,
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=ABC =IF(line[1].fmt = {card.a}; 2; 0) + IF(line[2].fmt = {card.b}; 2; 0) + IF(line[3].fmt = {card.c}; 2; 0) + 10*COUNT(line[1]+self)'
      )!,
      parseCardScoreLine('card score "Produzioni" set=produzioni =punti + COUNT(on)')!
    ]
    // line[1]+self non è un gruppo: errore, ma il resto conta
    const pts = cardPoints(rules, s, world, 2)
    expect(pts.get('p0')).toMatchObject({ value: 3, seat: 0 }) // film, serie, film
    expect(pts.get('p4')).toMatchObject({ value: 0 }) // riga 2 con 2 produzioni: non piena
    expect(pts.get('p6')?.error).toBeTruthy()
    // una produzione: COUNT(on) vede la star; "punti" senza graffe non è un termine
    expect(pts.get('p1')?.error).toBeTruthy()
    const fixed = [
      ...rules.slice(0, 3),
      parseCardScoreLine('card score "Produzioni" set=produzioni ={card.punti} + COUNT(on)')!
    ]
    const p2 = cardPoints(fixed, s, world, 2)
    expect(p2.get('p1')?.value).toBe(3) // {pt:2} + una star
    expect(p2.get('p2')?.value).toBe(3)
    const totals = cardTotals(p2, fixed, 2)
    expect(totals.get('Produzioni')).toEqual([3 + 3 + 2 + 1, 0])
    const sheet = scoreSheet([{ label: 'Sponsor', manual: true }], s, world, 2, totals)
    expect(sheet.rows.map((r) => r.label)).toEqual(['Sponsor', 'Produzioni'])
    expect(sheet.rows[0].manual).toBe(false)
  })

  it('uses positions, self and the full row for ud', () => {
    const pieces = [
      at('sponsor', 3, 1, 2),
      at('produzioni', 1, 2, 2),
      at('produzioni', 3, 3, 2),
      at('produzioni', 3, 4, 2),
      at('sponsor', 2, 2, 1),
      at('produzioni', 1, 2, 3),
      at('produzioni', 1, 2, 4)
    ]
    const s: TableState = { nextId: 99, pieces }
    const rules = [
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=ABC =IF(line[1].fmt = {card.a}; 2; 0) + IF(line[2].fmt = {card.b}; 2; IF(line[2].fmt = {card.c}; 1; 0)) + IF(line[3].fmt = {card.c}; 2; 0)'
      )!,
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=ud =IF(COUNT(line) < 3; 0; IF(DISTINCT(line.fmt) = 1; {card.ptUguali}; IF(DISTINCT(line.fmt) = 3; {card.ptDiversi}; 0)))'
      )!,
      parseCardScoreLine('card score "Righe" set=produzioni self=yes =COUNT(row, fmt=film)')!
    ]
    const pts = cardPoints(rules, s, world, 2)
    expect(pts.get(pieces[0].id)?.value).toBe(2 + 1 + 2) // film, teatro (della carta), teatro
    expect(pts.get(pieces[4].id)?.value).toBe(6) // tre film
    // con self la riga 2 conta anche la produzione stessa: 3 film (lo sponsor non è un film)
    expect(pts.get(pieces[1].id)?.value).toBe(3)
  })

  it('in a corner the line is the one with the other cards, not the edge with the sponsors', () => {
    const pieces = [
      at('sponsor', 1, 1, 4), // angolo in alto a destra: la riga 1 ha solo sponsor
      at('sponsor', 1, 1, 3),
      at('sponsor', 1, 1, 2),
      at('produzioni', 1, 2, 4),
      at('produzioni', 1, 3, 4),
      at('produzioni', 2, 4, 4),
      at('sponsor', 1, 4, 1), // angolo in basso a sinistra: la colonna 1 ha solo sponsor
      at('sponsor', 1, 3, 1),
      at('produzioni', 1, 4, 2),
      at('produzioni', 2, 4, 3)
    ]
    const s: TableState = { nextId: 99, pieces }
    const rules = [
      parseCardScoreLine(
        'card score "Sponsor" set=sponsor template=A+B =COUNT(line, fmt={card.a}) + COUNT(line, fmt={card.b})'
      )!
    ]
    const pts = cardPoints(rules, s, world, 2)
    expect(pts.get(pieces[0].id)?.value).toBe(3) // film, film, serie in colonna 4
    // riga 4: produzioni 4,2 film, 4,3 serie e 4,4 serie (la stessa di sopra)
    expect(pts.get(pieces[6].id)?.value).toBe(3)
  })
})

