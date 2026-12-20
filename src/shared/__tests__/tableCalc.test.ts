import { describe, expect, it } from 'vitest'
import { calcValue, calcValues, parseCalcLine, type ScoreWorld } from '../tableScore'
import type { TablePiece, TableState } from '../table'
import {
  autoReady,
  fillText,
  newAutomation,
  parseAutoLine,
  runAutomation,
  type AutoBox,
  type AutoWorld
} from '../tableAuto'
import { parseTableSchema, schemaSource } from '../tableSchema'
import { tableProblems } from '../tableCheck'

const box = (x: number, y: number): AutoBox => ({
  x,
  y,
  w: 10,
  h: 10,
  cx: x + 5,
  cy: y + 5,
  rotate: 0
})

const piece = (id: string, x: number, y: number, over: Partial<TablePiece> = {}): TablePiece => ({
  id,
  kind: 'card',
  cards: [{ set: 'M', row: 1 }],
  x,
  y,
  w: 4,
  h: 4,
  rotate: 0,
  faceUp: true,
  ...over
})

const counter = (name: string, value: number): TablePiece =>
  piece(name, 500, 500, { kind: 'counter', name, value, cards: [{ set: '@counter', row: 0 }] })

// pianeti p1…p5 in fila (p3 non c'è); la merce delle carte è nella colonna "merce"
const goods: Record<number, string> = { 1: 'acqua', 2: 'oro' }
const places = (ref: string): AutoBox | null => {
  const m = /^@?p(\d+)$/.exec(ref)
  if (!m || m[1] === '3') return null
  return box(Number(m[1]) * 20, 0)
}
const pieces: ScoreWorld = {
  place: (ref, seat) => {
    const b = places(ref)
    if (b) return { kind: 'cells', cells: [b] }
    const name = ref.replace(/^@/, '')
    return ['pos', 'meta', 'acqua', 'costo'].includes(name)
      ? { kind: 'piece', name: `${name}#${seat}` }
      : null
  },
  areas: (seat) => (seat === null ? [] : [box(seat * 100, 100)]),
  field: (card, col) => (col === 'merce' ? goods[card.row] : undefined),
  tags: () => []
}

const state: TableState = {
  nextId: 50,
  players: 2,
  pieces: [
    piece('a1', 21, 1), // p1: acqua
    piece('a2', 41, 1), // p2: acqua
    piece('o2', 42, 2, { cards: [{ set: 'M', row: 2 }] }), // p2: oro
    piece('a4', 81, 1), // p4: acqua
    piece('a5', 101, 1), // p5: acqua
    piece('m0', 1, 101), // area del giocatore 1
    piece('m1', 101, 101), // area del giocatore 2
    piece('m1b', 102, 102),
    counter('pos#0', 1),
    counter('meta#0', 4),
    counter('acqua#0', 10),
    counter('costo#0', 0),
    counter('pos#1', 0),
    counter('meta#1', 1),
    counter('acqua#1', 3),
    counter('costo#1', 0)
  ]
}

const calcs = [
  { name: 'costo_acqua', formula: 'COUNT(p[@pos+1..@meta], merce=acqua)' },
  { name: 'macchinari', formula: 'COUNT(area)' },
  { name: 'doppio', formula: '{costo_acqua} * 2 + {calc.macchinari}' }
]

const world: AutoWorld = {
  place: (ref, seat) => pieces.place(ref, seat ?? 0),
  hands: () => [],
  random: () => 0,
  seatName: (n) => `G${n + 1}`,
  calcs,
  pieces
}

describe('calcoli del tavolo', () => {
  it('legge e riscrive la riga calc', () => {
    expect(parseCalcLine('calc merci = @acqua + @oro')).toEqual({
      name: 'merci',
      formula: '@acqua + @oro'
    })
    expect(parseCalcLine('calc merci =@acqua')).toEqual({ name: 'merci', formula: '@acqua' })
    expect(parseCalcLine('calc = 3')).toBeNull()
    const text = ['calc merci = @acqua + @oro', 'score "Fama" =@fama']
    const schema = parseTableSchema(text, [0, 30])
    expect(schema.calcs).toEqual([{ name: 'merci', formula: '@acqua + @oro' }])
    expect(schema.bad).toEqual([])
    expect(schemaSource(schema)).toContain('calc merci = @acqua + @oro')
  })

  it('conta un intervallo di posti, saltando quelli che non ci sono', () => {
    // giocatore 1: da p2 a p4 (p3 manca) → a2 e a4
    expect(calcValue(calcs, 'costo_acqua', state, pieces, 0, 2)).toBe(2)
    // giocatore 2: da p1 a p1 → a1
    expect(calcValue(calcs, 'costo_acqua', state, pieces, 1, 2)).toBe(1)
    expect(calcValue(calcs, 'nessuno', state, pieces, 1, 2)).toBeUndefined()
  })

  it('un intervallo al contrario non conta niente', () => {
    const c = [{ name: 'x', formula: 'COUNT(p[4..2])' }]
    expect(calcValue(c, 'x', state, pieces, 0, 2)).toBe(0)
  })

  it('ogni giocatore ha i suoi valori, e un calcolo usa quelli prima', () => {
    expect(calcValues(calcs, state, pieces, 0, 2)).toEqual({
      costo_acqua: 2,
      macchinari: 1,
      doppio: 5
    })
    expect(calcValues(calcs, state, pieces, 1, 2)).toEqual({
      costo_acqua: 1,
      macchinari: 2,
      doppio: 4
    })
  })

  it('senza giocatore i posti personali valgono 0', () => {
    expect(calcValue(calcs, 'macchinari', state, pieces, null, 2)).toBe(0)
  })

  it('i testi, i contatori e le condizioni leggono {calc.nome}', () => {
    expect(fillText('{player} paga {calc.costo_acqua} ({calc.doppio})', state, world, 0)).toBe(
      'G1 paga 2 (5)'
    )
    const a = newAutomation('Paga')
    expect(parseAutoLine(a, 'if calc costo_acqua >= 2')).toBe(true)
    expect(parseAutoLine(a, 'if counter @acqua >= {calc.costo_acqua}')).toBe(true)
    expect(parseAutoLine(a, 'counter @costo ={calc.costo_acqua}')).toBe(true)
    expect(parseAutoLine(a, 'counter @acqua -{calc.costo_acqua}')).toBe(true)
    expect(parseAutoLine(a, 'message "{player}: {calc.costo_acqua}"')).toBe(true)
    expect(autoReady(a, state, world, 0)).toBe(true)
    // il giocatore 2 deve 1, quindi `if calc costo_acqua >= 2` non vale
    expect(autoReady(a, state, world, 1)).toBe(false)
    const run = runAutomation(a, state, world, 0)!
    expect(run).not.toBeNull()
    const vals = run.steps
      .filter((x) => x.type === 'count')
      .map((x) => ('value' in x ? x.value : null))
    expect(vals).toEqual([2, 8])
    expect(run.messages).toEqual(['G1: 2'])
  })

  it('il calcolo si rifà sullo stato dopo i passi già fatti', () => {
    const a = newAutomation('Sposta')
    expect(parseAutoLine(a, 'counter @meta =2')).toBe(true)
    expect(parseAutoLine(a, 'counter @costo ={calc.costo_acqua}')).toBe(true)
    const run = runAutomation(a, state, world, 0)!
    const vals = run.steps
      .filter((x) => x.type === 'count')
      .map((x) => ('value' in x ? x.value : null))
    // da p2 a p2: una sola carta acqua
    expect(vals).toEqual([2, 1])
  })

  it('il controllo segnala calcoli e posti che non ci sono e formule sbagliate', () => {
    const text = [
      'players 2',
      'area common "Tavolo"',
      'grid p1 0,0 1x1 cell=Artigiani',
      'grid p2 10,0 1x1 cell=Artigiani',
      'calc buono = COUNT(p[1..2]) + COUNT(area)',
      'calc fuori = COUNT(nulla)',
      'calc rotto = (1 +',
      'automation "A"',
      '  on turn.start',
      '  if calc manca > 1',
      '  message "{calc.altro}"'
    ].join('\n')
    const problems = tableProblems(text, ['Artigiani']).map((p) => p.problem)
    expect(problems.some((p) => p.includes('"buono"'))).toBe(false)
    expect(problems).toContain('calc "fuori": place "nulla" not found')
    expect(problems.some((p) => p.startsWith('calc "rotto":'))).toBe(true)
    expect(problems).toContain('calc "manca" not found')
    expect(problems).toContain('calc "altro" not found')
  })
})
