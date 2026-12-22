import { describe, expect, it } from 'vitest'
import {
  newAutomation,
  parseAutoLine,
  pickCandidates,
  pickDist,
  runAutomation,
  type AutoBox,
  type AutoWorld
} from '../tableAuto'
import { formLine, lineForm } from '../tableAutoForm'
import { parseCalcLine } from '../tableScore'
import type { TablePiece, TableState } from '../table'

// pick con i filtri che dipendono dalla partita: near=/dist=/diag= (passi fra le caselle di una
// griglia) e if=<formula> (fatta per ogni pezzo candidato)

const auto = (lines: string[]): ReturnType<typeof newAutomation> => {
  const a = newAutomation('Scelta')
  for (const l of lines) expect(parseAutoLine(a, l), l).toBe(true)
  return a
}

const piece = (
  id: string,
  x: number,
  y: number,
  set: string,
  row = 1,
  extra: Partial<TablePiece> = {}
): TablePiece =>
  ({
    id,
    name: id,
    kind: 'card',
    cards: [{ set, row }],
    x,
    y,
    w: 8,
    h: 8,
    rotate: 0,
    faceUp: true,
    ...extra
  }) as TablePiece

const ids = (list: TablePiece[]): string[] => list.map((p) => p.id).sort()

// ——— una griglia 5×5 di caselle da 10 mm, una tessera per casella, la pedina al centro ———

const cellBox = (r: number, c: number): AutoBox => ({
  x: (c - 1) * 10,
  y: (r - 1) * 10,
  w: 10,
  h: 10,
  cx: (c - 1) * 10 + 5,
  cy: (r - 1) * 10 + 5,
  rotate: 0
})

const board = (): TableState => {
  const pieces: TablePiece[] = []
  for (let r = 1; r <= 5; r++)
    for (let c = 1; c <= 5; c++) pieces.push(piece(`t${r}${c}`, c * 10 - 5, r * 10 - 5, 'T'))
  pieces.push(piece('pedina', 25, 25, '@pawn', 1, { kind: 'card' }))
  return { nextId: 100, pieces }
}

const gridWorld: AutoWorld = {
  place(ref) {
    const name = ref.replace(/^@/, '')
    if (name === 'g') {
      const cells: AutoBox[] = []
      for (let r = 1; r <= 5; r++) for (let c = 1; c <= 5; c++) cells.push(cellBox(r, c))
      return { kind: 'cells', cells }
    }
    if (name === 'pedina') return { kind: 'piece', name, single: true }
    return null
  },
  hands: () => [],
  random: () => 0,
  pieces: {
    areas: () => [{ x: 0, y: 0, w: 50, h: 50, cx: 25, cy: 25, rotate: 0 }],
    tags: () => [],
    field: () => undefined
  },
  cellOf(p) {
    if (p.x < 0 || p.x > 50 || p.y < 0 || p.y > 50) return undefined
    return { grid: 'g', r: Math.floor(p.y / 10) + 1, c: Math.floor(p.x / 10) + 1, key: 'g' }
  }
}

describe('pick near=', () => {
  it('dist=1 senza diagonali: le 4 caselle accanto', () => {
    const a = auto(['pick @g set=T near=@pedina dist=1 diag=no'])
    expect(ids(pickCandidates(a, board(), gridWorld, 0))).toEqual(['t23', 't32', 't34', 't43'])
  })
  it('dist=1 con le diagonali: le 8 intorno', () => {
    const a = auto(['pick @g set=T near=@pedina dist=1 diag=yes'])
    expect(pickCandidates(a, board(), gridWorld, 0)).toHaveLength(8)
  })
  it('dist=2 senza diagonali: 12 caselle', () => {
    const a = auto(['pick @g set=T near=@pedina dist=2 diag=no'])
    expect(pickCandidates(a, board(), gridWorld, 0)).toHaveLength(12)
  })
  it('dist=2..2 con le diagonali: solo l’anello a due passi', () => {
    const a = auto(['pick @g set=T near=@pedina dist=2..2 diag=yes'])
    expect(pickCandidates(a, board(), gridWorld, 0)).toHaveLength(16)
  })
  it('senza dist vale un passo; la pedina stessa non si sceglie', () => {
    const a = auto(['pick @g near=@pedina'])
    const list = ids(pickCandidates(a, board(), gridWorld, 0))
    expect(list).toEqual(['t23', 't32', 't34', 't43'])
  })
  it('near=@this: vicino al pezzo dell’automazione', () => {
    const a = auto(['pick @g set=T near=@this'])
    expect(ids(pickCandidates(a, board(), gridWorld, 0, { piece: 't11' }))).toEqual(['t12', 't21'])
  })
  it('una distanza che non si capisce non dà pezzi', () => {
    expect(pickDist('x')).toBeNull()
    expect(pickDist('3')).toEqual([1, 3])
    expect(pickDist('2..4')).toEqual([2, 4])
    const a = auto(['pick @g near=@pedina dist=tanti'])
    expect(pickCandidates(a, board(), gridWorld, 0)).toEqual([])
  })
  it('si riscrive uguale', () => {
    const line = 'pick @g set=T near=@pedina dist=2 diag=yes "Dove vai?"'
    expect(formLine(lineForm(line)!)).toBe(line)
  })
})

// ——— un percorso di pianeti, ognuno in una griglia 1×1 (p1…p5), come in Trade Runner ———

const merci: Record<number, string> = { 1: 'acqua', 2: 'oro', 3: 'acqua', 4: 'acqua', 5: 'oro' }
const counter = (id: string, value: number): TablePiece =>
  piece(id, 500, 500, '@counter', 1, { kind: 'counter', value } as Partial<TablePiece>)

const route = (pos: number, acqua: number): TableState => ({
  nextId: 100,
  pieces: [
    ...[1, 2, 3, 4, 5].map((n) => piece(`pianeta${n}`, n * 20 - 10, 10, 'P', n)),
    counter('pos', pos),
    counter('acqua', acqua),
    counter('meta', 0)
  ]
})

const routeWorld: AutoWorld = {
  place(ref) {
    const name = ref.replace(/^@/, '')
    const m = /^p(\d)$/.exec(name)
    if (m) {
      const n = Number(m[1])
      return {
        kind: 'cells',
        cells: [{ x: n * 20 - 20, y: 0, w: 20, h: 20, cx: n * 20 - 10, cy: 10, rotate: 0 }]
      }
    }
    if (['pos', 'acqua', 'meta'].includes(name)) return { kind: 'piece', name }
    return null
  },
  hands: () => [],
  random: () => 0,
  pieces: {
    areas: () => [{ x: 0, y: 0, w: 200, h: 20, cx: 100, cy: 10, rotate: 0 }],
    tags: () => [],
    field: (card, col) =>
      col === 'merce' ? merci[card.row] : col === 'nome' ? `Pianeta ${card.row}` : undefined
  },
  cellOf(p) {
    if (p.y > 20 || p.x > 100) return undefined
    const n = Math.floor(p.x / 20) + 1
    return { grid: `p${n}`, r: 1, c: 1, key: `p${n}` }
  },
  calcs: [
    parseCalcLine('calc paga_acqua = COUNT(p[@pos + 1..{cell.num}], merce=acqua)')!,
    parseCalcLine('calc raggiungibile = AND({cell.num} > @pos; {paga_acqua} <= @acqua)')!
  ],
  players: 1
}

describe('pick if=', () => {
  it('tiene i pianeti che si possono pagare, con un calcolo sulla casella', () => {
    const a = auto(['pick @table set=P if={calc.raggiungibile}'])
    // dalla partenza con 1 acqua: p1 costa 1, p2 1 (oro gratis), p3 2
    expect(ids(pickCandidates(a, route(0, 1), routeWorld, 0))).toEqual(['pianeta1', 'pianeta2'])
    // con 3 acqua fino a p5; i pianeti dietro la pedina no
    expect(ids(pickCandidates(a, route(1, 3), routeWorld, 0))).toEqual([
      'pianeta2',
      'pianeta3',
      'pianeta4',
      'pianeta5'
    ])
  })
  it('una formula scritta nel filtro, con la carta e la casella del candidato', () => {
    const a = auto([
      'pick @table set=P if="AND({cell.num} >= 3; \\"{card.merce}\\" = \\"acqua\\")"'
    ])
    expect(ids(pickCandidates(a, route(0, 0), routeWorld, 0))).toEqual(['pianeta3', 'pianeta4'])
    const b = auto(['pick @table set=P if="{cell.num} > {@pos}"'])
    expect(ids(pickCandidates(b, route(3, 0), routeWorld, 0))).toEqual(['pianeta4', 'pianeta5'])
  })
  it('nessun pezzo passa: lista vuota (il tavolo lo dice e non parte)', () => {
    const a = auto(['pick @table set=P if={calc.raggiungibile}'])
    expect(pickCandidates(a, route(0, 0), routeWorld, 0)).toEqual([])
    const b = auto(['pick @table set=P if="{cell.num} > 9"'])
    expect(pickCandidates(b, route(0, 0), routeWorld, 0)).toEqual([])
  })
  it('una formula sbagliata non tiene niente', () => {
    const a = auto(['pick @table set=P if="{nessuno} +"'])
    expect(pickCandidates(a, route(0, 5), routeWorld, 0)).toEqual([])
  })
  it('dopo la scelta {cell.num} e i calcoli valgono per il pezzo scelto', () => {
    const a = auto([
      'pick @table set=P if={calc.raggiungibile}',
      'counter @meta ={cell.num}',
      'counter @acqua -{calc.paga_acqua}',
      'message "{card.nome}: paghi {calc.paga_acqua} acqua"'
    ])
    const s = route(0, 3)
    const p4 = s.pieces.find((p) => p.id === 'pianeta4')!
    const r = runAutomation(a, s, routeWorld, 0, { piece: p4.id, card: p4.cards[0] })!
    expect(r.steps).toEqual([
      { type: 'count', id: 'meta', value: 4 },
      { type: 'count', id: 'acqua', value: 0 }
    ])
    expect(r.messages).toEqual(['Pianeta 4: paghi 3 acqua'])
  })
  it('si riscrive uguale', () => {
    const line = 'pick @common destinazione=si if={calc.raggiungibile} "Dove vuoi arrivare?"'
    expect(formLine(lineForm(line)!)).toBe(line)
  })
})
