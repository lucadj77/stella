import { describe, expect, it } from 'vitest'
import { parseScoreLine, scoreLine, scoreSheet, type ScoreWorld } from '../tableScore'
import { applyAction, type TableAction, type TablePiece, type TableState } from '../table'
import {
  autoReady,
  newAutomation,
  parseAutoLine,
  placeEvents,
  watchesPlaces,
  type AutoBox,
  type AutoWorld
} from '../tableAuto'
import { parseTableSchema, schemaSource } from '../tableSchema'

const piece = (id: string, x: number, y: number, over: Partial<TablePiece> = {}): TablePiece => ({
  id,
  kind: 'card',
  cards: [{ set: 'S', row: 1 }],
  x,
  y,
  w: 10,
  h: 10,
  rotate: 0,
  faceUp: true,
  ...over
})

const box = (x: number, y: number, w: number, h: number): AutoBox => ({
  x,
  y,
  w,
  h,
  cx: x + w / 2,
  cy: y + h / 2,
  rotate: 0
})

// due posti: il giocatore 1 in 0-100, il giocatore 2 in 100-200; la griglia "mercato" comune
const sheet: Record<number, Record<string, string>> = {
  1: { punti: '3', tipo: 'stella' },
  2: { punti: '5', tipo: 'biglietto' }
}
const world: ScoreWorld = {
  place: (ref) =>
    ref === 'mercato'
      ? { kind: 'cells', cells: [box(0, 200, 50, 50)] }
      : ref === 'fama'
        ? { kind: 'piece', name: 'fama' }
        : null,
  areas: (seat) => (seat === null ? [box(0, 200, 200, 100)] : [box(seat * 100, 0, 100, 100)]),
  field: (card, col) => (card.set === 'S' ? sheet[card.row]?.[col] : undefined),
  tags: (card) => (card.row === 1 ? ['star'] : [])
}

const state: TableState = {
  nextId: 20,
  pieces: [
    piece('p1', 10, 10),
    piece('p2', 20, 10, { cards: [{ set: 'S', row: 2 }] }),
    piece('p3', 150, 10, {
      kind: 'deck',
      cards: [
        { set: 'S', row: 1 },
        { set: 'S', row: 1 }
      ]
    }),
    piece('p4', 160, 20, { cards: [{ set: '@cube:red', row: 0 }] }),
    piece('p5', 0, 0, { zone: 'hand:0:Mano' }),
    piece('p6', 10, 210),
    piece('c1', 50, 50, {
      kind: 'counter',
      name: 'fama#0',
      value: 7,
      cards: [{ set: '@counter', row: 0 }]
    }),
    piece('c2', 150, 50, {
      kind: 'counter',
      name: 'fama#1',
      value: 2,
      cards: [{ set: '@counter', row: 0 }]
    })
  ]
}

describe('punteggi del tavolo', () => {
  it('legge e riscrive le righe score', () => {
    expect(parseScoreLine('score "Stelle" =COUNT(area, tag=star)')).toEqual({
      label: 'Stelle',
      formula: '=COUNT(area, tag=star)'
    })
    expect(parseScoreLine('score "Bonus finale" manual')).toEqual({
      label: 'Bonus finale',
      manual: true
    })
    expect(parseScoreLine('score "X"')).toBeNull()
    expect(parseScoreLine('score =3')).toBeNull()
    expect(scoreLine({ label: 'A "b"', formula: '=1' })).toBe('score "A \\"b\\"" =1')
    const src =
      'players 2\n\nscore "Stelle" =IF(COUNT(area) > 2; "x"; 1)\nscore "Bonus" manual\n\narea common\n'
    const lines = src.split('\n')
    const starts = lines.map((_, k) => lines.slice(0, k).join('\n').length + (k ? 1 : 0))
    const schema = parseTableSchema(lines, starts)
    expect(schema.bad).toEqual([])
    expect(schema.scores).toHaveLength(2)
    expect(schemaSource(schema)).toContain('score "Stelle" =IF(COUNT(area) > 2; "x"; 1)')
  })

  it('conta, somma, legge i segnalini e usa le righe sopra', () => {
    const sc = scoreSheet(
      [
        { label: 'Carte', formula: '=COUNT(area)' },
        { label: 'Stelle', formula: '=COUNT(area, tag=star)' },
        { label: 'Punti', formula: '=SUM(area.punti)' },
        { label: 'Biglietti', formula: '=COUNT(area, tipo=biglietto)' },
        { label: 'Cubi', formula: '=COUNT(area, color=red)' },
        { label: 'Mano', formula: '=COUNT(hand)' },
        { label: 'Fama', formula: '=@fama * 2' },
        { label: 'Doppio', formula: '={Carte} + MAX(1; 2)' },
        { label: 'Bonus', manual: true }
      ],
      { ...state, scores: { 'Bonus:1': 4 } },
      world,
      2
    )
    const v = Object.fromEntries(sc.rows.map((r) => [r.label, r.values]))
    // le aree contano anche i segnalini (un pezzo ciascuno)
    expect(v.Carte).toEqual([3, 4])
    expect(v.Stelle).toEqual([1, 2])
    expect(v.Punti).toEqual([8, 6])
    expect(v.Biglietti).toEqual([1, 0])
    expect(v.Cubi).toEqual([0, 1])
    expect(v.Mano).toEqual([1, 0])
    expect(v.Fama).toEqual([14, 4])
    expect(v.Doppio).toEqual([5, 6])
    expect(v.Bonus).toEqual([null, 4])
    expect(sc.totals).toEqual([3 + 1 + 8 + 1 + 0 + 1 + 14 + 5, 4 + 2 + 6 + 0 + 1 + 0 + 4 + 6 + 4])
    expect(sc.rows.every((r) => !r.error)).toBe(true)
  })

  it('segnala i posti che non esistono', () => {
    const sc = scoreSheet([{ label: 'X', formula: '=COUNT(@nessuno)' }], state, world, 1)
    expect(sc.rows[0].values).toEqual([0])
    expect(sc.rows[0].error).toContain('nessuno')
  })

  it('i punteggi a mano sono azioni e restano dopo le mosse dei pezzi', () => {
    const head = { n: 1, at: '', by: 'A' }
    let s = applyAction(state, { ...head, type: 'score', id: 'Bonus:0', value: 3 } as TableAction)
    expect(s.scores).toEqual({ 'Bonus:0': 3 })
    s = applyAction(s, { ...head, type: 'take', id: 'p3', x: 0, y: 0 } as TableAction)
    expect(s.scores).toEqual({ 'Bonus:0': 3 })
    s = applyAction(s, { ...head, type: 'score', id: 'Bonus:0', value: null } as TableAction)
    expect(s.scores).toEqual({})
  })

  it('le automazioni leggono il punteggio', () => {
    const a = newAutomation('Vittoria')
    expect(parseAutoLine(a, 'if score >= 20')).toBe(true)
    expect(parseAutoLine(a, 'if score "Fama" > 3')).toBe(true)
    expect(parseAutoLine(a, 'if round "x" > 3')).toBe(false)
    const w: AutoWorld = {
      place: () => null,
      hands: () => [],
      random: () => 0,
      score: (_s, seat, label) => (label === 'Fama' ? [5, 1][seat] : [25, 10][seat])
    }
    expect(autoReady(a, state, w, 0)).toBe(true)
    expect(autoReady(a, state, w, 1)).toBe(false)
  })
})

describe('trigger sui posti', () => {
  const w: AutoWorld = {
    place: (ref, seat) =>
      ref === '@mercato'
        ? { kind: 'cells', cells: [box(0, 200, 50, 50)] }
        : ref === '@fama'
          ? { kind: 'piece', name: `fama#${seat}` }
          : ref === '@pesca'
            ? { kind: 'piece', name: 'pesca', home: { x: 300, y: 300 } }
            : null,
    hands: () => [],
    random: () => 0
  }
  const autos = [newAutomation('A'), newAutomation('B'), newAutomation('C'), newAutomation('D')]
  expect(parseAutoLine(autos[0], 'on enter @mercato')).toBe(true)
  expect(parseAutoLine(autos[1], 'on leave @mercato')).toBe(true)
  expect(parseAutoLine(autos[2], 'on counter @fama')).toBe(true)
  expect(parseAutoLine(autos[3], 'on deck.empty @pesca')).toBe(true)
  const head = { n: 1, at: '', by: 'A' }
  const s0: TableState = {
    ...state,
    pieces: [...state.pieces, piece('d1', 300, 300, { name: 'pesca', faceUp: false })]
  }

  it('legge le righe', () => {
    expect(autos[0].on).toEqual([{ kind: 'enter', ref: '@mercato' }])
    expect(parseAutoLine(newAutomation('x'), 'on enter')).toBe(false)
    expect(parseAutoLine(newAutomation('x'), 'on turn.start @x')).toBe(false)
  })

  it('entra, esce, segnalino, mazzo finito', () => {
    const kinds = (a: TableState, b: TableState): string[] =>
      placeEvents(autos, a, b, w, 2, 0).map((e) => `${e.kind}:${e.seat}`)
    const moved = applyAction(s0, { ...head, type: 'move', id: 'p1', x: 20, y: 210 } as TableAction)
    expect(kinds(s0, moved)).toEqual(['enter:0'])
    const out = applyAction(s0, { ...head, type: 'move', id: 'p6', x: 120, y: 120 } as TableAction)
    expect(kinds(s0, out)).toEqual(['leave:0'])
    const c = applyAction(s0, { ...head, type: 'count', id: 'c2', value: 5 } as TableAction)
    expect(kinds(s0, c)).toEqual(['counter:1'])
    const taken = applyAction(s0, {
      ...head,
      type: 'move',
      id: 'd1',
      x: 400,
      y: 400
    } as TableAction)
    expect(kinds(s0, taken)).toEqual(['deck.empty:0'])
    expect(watchesPlaces(autos)).toBe(true)
    expect(watchesPlaces([])).toBe(false)
  })
})

describe('score cell numbers', () => {
  it('reads the first number of a text cell', async () => {
    const { toNumber } = await import('../tableScore')
    expect(toNumber('{pt:2}')).toBe(2)
    expect(toNumber('3 punti')).toBe(3)
    expect(toNumber('-1,5')).toBe(-1.5)
    expect(toNumber('{teatro}')).toBe(0)
    expect(toNumber(undefined)).toBe(0)
  })
})
