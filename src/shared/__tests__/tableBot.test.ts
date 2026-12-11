import { describe, expect, it } from 'vitest'
import {
  botArrows,
  botChoices,
  botCommit,
  botFits,
  botPlay,
  newBotMemory,
  parseBot,
  parseBotMove,
  type BotWorld
} from '../tableBot'
import { applyAction, type TableAction, type TablePiece, type TableState } from '../table'
import type { CardCell } from '../tableCardScore'
import type { AutoBox } from '../tableAuto'

// il tavolo di prova: un mercato comune 3x3 (caselle 10x10 da 0,0), la griglia del giocatore 1
// 2x2 (da 0,100), una zona scarti (50,0) e una riserva di star (name=riserva-comico)
const box = (x: number, y: number, w = 10, h = 10): AutoBox => ({
  x,
  y,
  w,
  h,
  cx: x + w / 2,
  cy: y + h / 2,
  rotate: 0
})
const cellsOf = (
  grid: string,
  seat: number | null,
  rows: number,
  cols: number,
  y0: number
): CardCell[] => {
  const out: CardCell[] = []
  for (let r = 1; r <= rows; r++)
    for (let c = 1; c <= cols; c++)
      out.push({ grid, seat, r, c, rows, cols, box: box((c - 1) * 10, y0 + (r - 1) * 10) })
  return out
}
const cells = [...cellsOf('mercato', null, 3, 3, 0), ...cellsOf('griglia', 0, 2, 2, 100)]

const data: Record<string, Record<string, string>> = {
  'prod/1': { punti: '1', nC: '1', attore: 'comico' },
  'prod/2': { punti: '2', nC: '2', attore: 'comico' },
  'prod/3': { punti: '3', nC: '0', attore: 'comico' },
  'prod/4': { punti: '4', nC: '3', attore: 'comico' },
  'prod/5': { punti: '5', nC: '1', attore: 'comico' },
  'prod/6': { punti: '6', nC: '1', attore: 'comico' },
  'att/1': { attore: 'comico' },
  'star/1': { tipo: 'comico' }
}

let id = 0
const card = (
  set: string,
  row: number,
  x: number,
  y: number,
  over: Partial<TablePiece> = {}
): TablePiece =>
  ({
    id: `p${++id}`,
    kind: 'card',
    cards: [{ set, row }],
    x,
    y,
    w: 8,
    h: 8,
    rotate: 0,
    faceUp: true,
    ...over
  }) as TablePiece

const world = (rand = 0): BotWorld => ({
  place(ref) {
    const name = ref.replace(/^@/, '')
    const cs = cells.filter((c) => c.grid === name)
    if (cs.length) return { kind: 'cells', cells: cs.map((c) => c.box) }
    if (name === 'scarti') return { kind: 'zone', box: box(50, 0, 20, 20) }
    if (name === 'riserva-comico') return { kind: 'piece', name, home: { x: 80, y: 5 } }
    return null
  },
  hands: (seat) => (seat === 0 ? [{ name: 'Mano', zone: 'hand:0:Mano' }] : []),
  random: () => rand,
  score: (s) =>
    s.pieces
      .filter((p) => !p.zone && p.y >= 100 && p.faceUp)
      .reduce((n, p) => n + Number(data[`${p.cards[0].set}/${p.cards[0].row}`]?.punti ?? 0), 0),
  pieces: {
    place: (ref) => world().place(ref, 0),
    areas: (seat) => (seat === 0 ? [box(0, 100, 100, 100)] : []),
    field: (c, col) => data[`${c.set}/${c.row}`]?.[col],
    tags: () => [],
    cells: () => cells,
    template: () => undefined
  }
})

const table = (pieces: TablePiece[]): TableState => ({
  pieces,
  nextId: 100,
  players: 2,
  flow: {
    order: 'clockwise',
    first: 1,
    pass: false,
    roundLabel: 'Round',
    maxRounds: 9,
    phases: [{ name: 'Turno', mode: 'turn', steps: ['Prendi', 'Gioca', 'Scena'] }]
  },
  turn: {
    round: 1,
    phase: 0,
    step: 0,
    active: 0,
    first: 0,
    played: [],
    passed: [],
    done: [],
    ended: false
  }
})

const run = (s: TableState, steps: { type: string }[]): TableState =>
  steps.reduce(
    (x, b) => applyAction(x, { ...b, n: 0, at: '', by: '' } as unknown as TableAction),
    s
  )

const atStep = (s: TableState, step: number): TableState => ({ ...s, turn: { ...s.turn!, step } })

describe('bot profiles', () => {
  it('reads the header, rules, groups and calcs', () => {
    const b = parseBot(
      [
        '# un bot',
        'bot "Prudente" table="Rising Stars", "RS 2" pick=random wait=2 confirm',
        '',
        'rule "Fila" step "Prendi" weight=3',
        '  either',
        '    take line from=@mercato best=SUM(line.punti)  # la più alta',
        '    take line from=@mercato least=SUM(line.punti) weight=2',
        'rule step "Gioca" again',
        '  if hand > =IF({round} = 9; -1; 5)',
        '  play 1 from=hand least=mancanti to=@griglia cell=best=score',
        'calc mancanti = MAX(0; {card.nC} - COUNT(hand, attore=comico))',
        'boh'
      ].join('\n')
    )
    expect(b).toMatchObject({
      name: 'Prudente',
      tables: ['Rising Stars', 'RS 2'],
      pick: 'random',
      wait: 2,
      confirm: true
    })
    expect(b.rules).toHaveLength(2)
    expect(b.rules[0]).toMatchObject({ label: 'Fila', step: 'Prendi', weight: 3 })
    const g = b.rules[0].moves[0]
    expect('group' in g && g.group).toBe('either')
    expect('group' in g && g.moves[1].weight).toBe(2)
    expect(b.rules[1]).toMatchObject({ label: '', step: 'Gioca', again: true })
    expect(b.rules[1].conds[0]).toMatchObject({ subject: 'hand', cmp: '>' })
    expect(b.calcs.mancanti).toContain('MAX(0;')
    expect(b.bad).toEqual([{ line: 12, text: 'boh' }])
    expect(botFits(b, 'rising stars')).toBe(true)
    expect(botFits(b, 'Altro')).toBe(false)
  })

  it('reads moves, sides and else', () => {
    const m = parseBotMove(
      'move each from=@this to=@griglia face=up where=serve>0 least=mancanti else to=@griglia cell=empty'
    )!
    expect(m.count).toBe('each')
    expect(m.src.place).toBe('@this')
    expect(m.dst).toMatchObject({ place: '@griglia', face: 'up' })
    expect(m.dst!.where).toEqual([{ expr: 'serve', cmp: '>', value: '0' }])
    expect(m.dst!.crits).toEqual([{ kind: 'least', expr: 'mancanti' }])
    expect(m.alt).toMatchObject({ place: '@griglia', cell: 'empty' })
    const d = parseBotMove(
      'discard =MAX(0; {card.nC} - COUNT(on, tipo=comico)) from=hand attore=comico to=@scarti'
    )!
    expect(d.count).toBe('=MAX(0; {card.nC} - COUNT(on, tipo=comico))')
    expect(d.src.filters).toEqual({ attore: 'comico' })
    expect(parseBotMove('flip 1 @griglia face=down where=mancanti=0 best=punti')).toMatchObject({
      src: { place: '@griglia', face: 'down', crits: [{ kind: 'best', expr: 'punti' }] }
    })
    expect(parseBotMove('counter @soldi +2')?.verb).toBe('auto')
    expect(parseBotMove('press "Pesca"')).toMatchObject({ verb: 'press', text: 'Pesca' })
    expect(parseBotMove('play 1 from=hand')).toBeNull()
    expect(parseBotMove('take line from=@mercato to=')).toBeNull()
  })
})

describe('bot moves', () => {
  // mercato: riga 1 = 1,2,3 (6), riga 2 = 4,5,6 (15), riga 3 vuota; colonne 1+4=5, 2+5=7, 3+6=9
  const market = (): TablePiece[] => [
    card('prod', 1, 5, 5),
    card('prod', 2, 15, 5),
    card('prod', 3, 25, 5),
    card('prod', 4, 5, 15),
    card('prod', 5, 15, 15),
    card('prod', 6, 25, 15)
  ]
  const hand = (s: TableState): string[] =>
    s.pieces.filter((p) => p.zone === 'hand:0:Mano').map((p) => `${p.cards[0].row}`)

  it('takes the best, the least and the median line', () => {
    const s = table(market())
    const take = (crit: string): string[] => {
      const b = parseBot(`bot "B"\nrule step "Prendi"\n  take line from=@mercato ${crit}`)
      const play = botPlay(b, s, world(), 0, newBotMemory())!
      return hand(run(s, play.steps)).sort()
    }
    expect(take('best=SUM(line.punti)')).toEqual(['4', '5', '6'])
    expect(take('least=SUM(line.punti)')).toEqual(['1', '4'])
    // 6, 15, 5, 7, 9 → la mediana è 7: la seconda colonna
    expect(take('median=SUM(line.punti)')).toEqual(['2', '5'])
  })

  it('cycles through the lines of a group, one per turn', () => {
    const s = table(market())
    const b = parseBot(
      [
        'bot "B"',
        'rule step "Prendi"',
        '  cycle',
        '    take line from=@mercato best=SUM(line.punti)',
        '    take line from=@mercato least=SUM(line.punti)'
      ].join('\n')
    )
    const mem = newBotMemory()
    expect(hand(run(s, botPlay(b, s, world(), 0, mem)!.steps)).sort()).toEqual(['4', '5', '6'])
    expect(hand(run(s, botPlay(b, s, world(), 0, mem)!.steps)).sort()).toEqual(['1', '4'])
    expect(hand(run(s, botPlay(b, s, world(), 0, mem)!.steps)).sort()).toEqual(['4', '5', '6'])
  })

  it('plays the card with the fewest missing actors, ties by points, in the best cell', () => {
    // in mano: prod 2 (mancano 2-1=1), prod 5 (1-1=0), prod 6 (0, 6 punti), un attore comico
    const pieces = [
      card('prod', 2, 0, 0, { zone: 'hand:0:Mano' }),
      card('prod', 5, 0, 0, { zone: 'hand:0:Mano' }),
      card('prod', 6, 0, 0, { zone: 'hand:0:Mano' }),
      card('att', 1, 0, 0, { zone: 'hand:0:Mano' })
    ]
    const s = atStep(table(pieces), 1)
    const b = parseBot(
      [
        'bot "B"',
        'rule step "Gioca"',
        '  play 1 from=hand set=prod least=mancanti best=punti to=@griglia cell=best=score',
        'calc mancanti = MAX(0; {card.nC} - COUNT(hand, attore=comico))'
      ].join('\n')
    )
    const play = botPlay(b, s, world(), 0, newBotMemory())!
    expect(play.rule).toBe('#1')
    const after = run(s, play.steps)
    const placed = after.pieces.find((p) => !p.zone && p.cards[0].set === 'prod')!
    expect(placed.cards[0].row).toBe(6)
    expect(placed.y).toBeGreaterThanOrEqual(100)
  })

  it('lists every possible move for pick=choose, with arrows', () => {
    const s = table(market())
    const b = parseBot(
      [
        'bot "B" pick=choose',
        'rule "migliore"',
        '  take 1 from=@mercato best=punti',
        'rule "mano piena"',
        '  if hand > 5',
        '  take line from=@mercato first',
        'rule "peggiore"',
        '  take 1 from=@mercato least=punti'
      ].join('\n')
    )
    const mem = newBotMemory()
    const list = botChoices(b, s, world(), 0, mem)
    expect(list.map((p) => p.rule)).toEqual(['migliore', 'peggiore'])
    // pick=choose da solo prende la prima
    expect(botPlay(b, s, world(), 0, mem)!.rule).toBe('migliore')
    expect(botCommit(list[1], mem).rule).toBe('peggiore')
    const arrows = botArrows(s, list[0].steps)
    expect(arrows.length).toBeGreaterThan(0)
  })

  it('with pick=choose every line of either becomes its own choice', () => {
    const s = table(market())
    const b = parseBot(
      [
        'bot "B" pick=choose',
        'rule "fila"',
        '  either',
        '    take 1 from=@mercato best=punti',
        '    take 1 from=@mercato least=punti'
      ].join('\n')
    )
    const list = botChoices(b, s, world(), 0, newBotMemory(), true, true)
    expect(list.map((p) => p.detail)).toEqual([
      'take 1 from=@mercato best=punti',
      'take 1 from=@mercato least=punti'
    ])
    expect(list[0].steps).not.toEqual(list[1].steps)
  })

  it('skips rules of other steps and rules whose conditions fail', () => {
    const s = table(market())
    const b = parseBot(
      [
        'bot "B"',
        'rule "altro passo" step "Gioca"',
        '  take line from=@mercato first',
        'rule "mano piena"',
        '  if hand > 5',
        '  take line from=@mercato first',
        'rule "questa"',
        '  take 1 from=@mercato best=punti'
      ].join('\n')
    )
    const play = botPlay(b, s, world(), 0, newBotMemory())!
    expect(play.rule).toBe('questa')
    expect(hand(run(s, play.steps))).toEqual(['6'])
  })

  it('stages a card: flip, pay, star on it, stars moved where they are needed', () => {
    // griglia: prod 1 scoperta (1 comico, pagabile) in 1,1 con una star sopra; prod 4 scoperta in
    // 1,2 (vuole 3 comici); 2,1 e 2,2 vuote. In mano due attori comici. Una riserva di star
    const star = (x: number, y: number): TablePiece => card('star', 1, x, y, { w: 4, h: 4 })
    const pieces = [
      card('prod', 1, 5, 105),
      card('prod', 4, 15, 105),
      card('att', 1, 0, 0, { zone: 'hand:0:Mano' }),
      card('att', 1, 0, 0, { zone: 'hand:0:Mano' }),
      {
        ...card('star', 1, 80, 5, { w: 4, h: 4 }),
        kind: 'supply',
        name: 'riserva-comico',
        count: null
      } as TablePiece
    ]
    const s = atStep(table(pieces), 2)
    void star
    const b = parseBot(
      [
        'bot "B"',
        'rule "Scena" step "Scena" again',
        '  if count @griglia face=up > 0',
        '  flip 1 @griglia face=down where=mancanti=0 best=punti',
        '  discard =MAX(0; {card.nC} - COUNT(on, tipo=comico)) from=hand attore=comico to=@scarti',
        '  take 1 from=@riserva-{card.attore} to=@this',
        '  move each from=@this to=@griglia face=up where=serve>0 least=mancanti else to=@griglia cell=empty',
        'calc mancanti = MAX(0; {card.nC} - COUNT(hand, attore=comico) - COUNT(on, tipo=comico))',
        'calc serve = MAX(0; {card.nC} - COUNT(on, tipo={piece.tipo}))'
      ].join('\n')
    )
    const play = botPlay(b, s, world(), 0, newBotMemory())!
    expect(play.again).toBe(true)
    const after = run(s, play.steps)
    // la produzione 1 è girata, un attore è andato agli scarti, l'altro resta in mano
    expect(
      after.pieces.find((p) => p.cards[0].set === 'prod' && p.cards[0].row === 1)!.faceUp
    ).toBe(false)
    expect(hand(after)).toEqual(['1'])
    expect(after.pieces.filter((p) => p.cards[0].set === 'att' && !p.zone)).toHaveLength(1)
    // la star presa dalla riserva è finita sulla produzione 4, che vuole comici
    const stars = after.pieces.filter((p) => p.cards[0].set === 'star' && p.kind === 'card')
    expect(stars).toHaveLength(1)
    expect(stars[0]).toMatchObject({ x: 15, y: 105 })
  })

  it('{piece.tipo}: a star goes back into the supply of its own type', () => {
    const pieces = [
      card('prod', 1, 5, 105),
      card('star', 1, 3, 103, { w: 4, h: 4 }),
      {
        ...card('star', 1, 80, 5, { w: 4, h: 4 }),
        kind: 'supply',
        name: 'riserva-comico',
        count: 3
      } as TablePiece
    ]
    const s = table(pieces)
    const b = parseBot('bot "B"\nrule\n  move 1 from=@griglia set=star to=@riserva-{piece.tipo}')
    const after = run(s, botPlay(b, s, world(), 0, newBotMemory())!.steps)
    expect(after.pieces.find((p) => p.name === 'riserva-comico')!.count).toBe(4)
    expect(after.pieces.filter((p) => p.cards[0].set === 'star' && p.kind === 'card')).toEqual([])
  })

  it('discards down to the hand limit, the cards with fewest points first', () => {
    const pieces = [1, 2, 3, 4, 5, 6].map((r) => card('prod', r, 0, 0, { zone: 'hand:0:Mano' }))
    const s = table(pieces)
    const b = parseBot(
      'bot "B"\nrule\n  if hand > 4\n  discard from=hand keep=4 least=punti to=@scarti'
    )
    expect(hand(run(s, botPlay(b, s, world(), 0, newBotMemory())!.steps)).sort()).toEqual([
      '3',
      '4',
      '5',
      '6'
    ])
  })

  it('does not look at face-down cards it cannot see', () => {
    const pieces = [
      card('prod', 1, 5, 5, { faceUp: false }),
      card('prod', 6, 15, 5, { faceUp: false })
    ]
    const s = table(pieces)
    const b = parseBot('bot "B"\nrule\n  take 1 from=@mercato best=punti')
    // senza valori sceglie il caso: con random() = 0 la prima
    expect(hand(run(s, botPlay(b, s, world(0), 0, newBotMemory())!.steps))).toEqual(['1'])
  })

  it('returns null when no rule can do anything, and passes or presses', () => {
    const s = table([])
    expect(
      botPlay(
        parseBot('bot "B"\nrule\n  take line from=@mercato first'),
        s,
        world(),
        0,
        newBotMemory()
      )
    ).toBeNull()
    expect(botPlay(parseBot('bot "B"\nrule\n  pass'), s, world(), 0, newBotMemory())).toMatchObject(
      {
        turn: { op: 'pass' },
        steps: []
      }
    )
    expect(
      botPlay(parseBot('bot "B"\nrule\n  press "Pesca"'), s, world(), 0, newBotMemory())
    ).toMatchObject({ press: 'Pesca' })
  })

  it('plays a card on a cell that holds only a star, and the star stays on top', () => {
    const star = card('star', 1, 5, 105, { w: 4, h: 4 })
    const pieces = [
      star,
      card('prod', 2, 15, 105),
      card('prod', 3, 5, 115),
      card('prod', 5, 0, 0, { zone: 'hand:0:Mano' })
    ]
    const s = atStep(table(pieces), 1)
    const b = parseBot('bot "B"\nrule\n  play 1 from=hand to=@griglia cell=first')
    const play = botPlay(b, s, world(), 0, newBotMemory())!
    const after = run(s, play.steps)
    const placed = after.pieces.find((p) => p.cards[0].set === 'prod' && p.cards[0].row === 5)!
    expect(placed).toMatchObject({ x: 5, y: 105 })
    // la star resta sopra: viene dopo la carta nell'ordine dei pezzi
    const order = after.pieces.map((p) => p.id)
    expect(order.indexOf(star.id)).toBeGreaterThan(order.indexOf(placed.id))
  })

  it('stops the rule when a move finds nothing: no payment without a flipped card', () => {
    const pieces = [
      card('prod', 4, 5, 105),
      // una produzione in mano: prima si pagava leggendo i suoi campi
      card('prod', 2, 0, 0, { zone: 'hand:0:Mano' }),
      card('att', 1, 0, 0, { zone: 'hand:0:Mano' })
    ]
    const s = atStep(table(pieces), 2)
    const b = parseBot(
      [
        'bot "B"',
        'rule "Scena" step "Scena"',
        '  flip 1 @griglia face=down where=mancanti=0',
        '  discard =MAX(0; {card.nC} - COUNT(on, tipo=comico)) from=hand attore=comico to=@scarti',
        'calc mancanti = MAX(0; {card.nC} - COUNT(hand, attore=comico))'
      ].join('\n')
    )
    expect(botPlay(b, s, world(), 0, newBotMemory())).toBeNull()
  })

  it('a computed count of zero is not a failure', () => {
    const pieces = [card('prod', 3, 5, 105), card('att', 1, 0, 0, { zone: 'hand:0:Mano' })]
    const s = atStep(table(pieces), 2)
    const b = parseBot(
      [
        'bot "B"',
        'rule "Scena" step "Scena"',
        '  flip 1 @griglia face=down',
        '  discard =MAX(0; {card.nC}) from=hand to=@scarti',
        '  take 1 from=@riserva-comico to=@this'
      ].join('\n')
    )
    const play = botPlay(b, s, world(), 0, newBotMemory())!
    expect(play.steps.map((x) => x.type)).toContain('flip')
    expect(hand(run(s, play.steps))).toEqual(['1'])
  })
})
