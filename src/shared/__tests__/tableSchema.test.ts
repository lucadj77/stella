import { describe, expect, it } from 'vitest'
import {
  parseCells,
  parseTableSchema,
  schemaSource,
  seatChoices,
  seatPick,
  withRow,
  writeTableSchema
} from '../tableSchema'

const parse = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  let at = 0
  const starts = lines.map((l) => {
    const s = at
    at += l.length + 1
    return s
  })
  return parseTableSchema(lines, starts)
}

const RISING = `players 2-4

area common "Centro del tavolo"
deck produzioni?side=back 236,0 name=produzioni "Mazzo produzioni"
grid mercato 0,0 3x3 cell=produzioni gap=3 snap
cell mercato all accepts=produzioni face=up
fill mercato all from=@produzioni face=up
zone 323,6 70x70 "Scarti" accepts=produzioni snap
deck premi?side=back 400,0 name=premi leftover=box
grid premi-mostra 227,94 1x3 cell=premi gap=6 snap
fill premi-mostra all from=@premi face=up
supply biglietti/valore=4 on=@premi-mostra each count=1
supply meeple%20TTS/tipo=comico 290,205 count=9
supply biglietti/valore=2 340,205
deck sponsor?side=back 0,-100 name=sponsor leftover=box hidden

area player "La tua area"
grid griglia 0,0 4x4 cell=sponsor gap=3 snap
cell griglia 1,1 accepts=none
cell griglia 1,2-1,4 2,1-4,1 accepts=sponsor face=up rotate=locked
cell griglia 2,2-4,4 accepts=produzioni face=up
fill griglia 1,2-1,4 2,1-4,1 from=@sponsor face=up
hand "Mano"
hand "Obiettivi"`

describe('parseTableSchema', () => {
  const s = parse(RISING)
  it('reads the Rising Stars schema without bad lines', () => {
    expect(s.bad).toEqual([])
    expect(s.players).toEqual({ min: 2, max: 4 })
    expect(s.areas.map((a) => [a.kind, a.label])).toEqual([
      ['common', 'Centro del tavolo'],
      ['player', 'La tua area']
    ])
  })
  it('keeps the setup lines as items, with the table options apart', () => {
    const c = s.areas[0]
    expect(c.setup.items.map((i) => i.kind)).toEqual(['deck', 'zone', 'deck', 'deck'])
    expect(c.extras[1]).toEqual({
      snap: true,
      rule: { accepts: ['produzioni'], face: 'any', locked: false, tags: [] }
    })
    expect(c.extras[2]).toEqual({ toBox: true })
    expect(c.extras[3]).toEqual({ toBox: true })
    const deck = c.setup.items[0]
    expect(deck.kind === 'deck' && deck.card).toBe('produzioni/1?side=back')
  })
  it('reads grids, cell rules and fills', () => {
    const p = s.areas[1]
    const g = p.grids[0]
    expect(g).toMatchObject({ name: 'griglia', rows: 4, cols: 4, cell: { set: 'sponsor' }, gap: 3 })
    expect(g.rules[0][0].accepts).toBe('none')
    expect(g.rules[0][1]).toEqual({ accepts: ['sponsor'], face: 'up', locked: true, tags: [] })
    expect(g.rules[3][0].locked).toBe(true)
    expect(g.rules[2][2]).toEqual({ accepts: ['produzioni'], face: 'up', locked: false, tags: [] })
    expect(p.fills[0].cells).toHaveLength(6)
    expect(p.fills[0]).toMatchObject({ grid: 'griglia', from: 'sponsor', face: 'up' })
    expect(p.hands.map((h) => h.name)).toEqual(['Mano', 'Obiettivi'])
  })
  it('reads a grid that sits on a named component and writes it back', () => {
    const text = `area player "Plancia"
card Plance/{seat} 0,0 name=plancia
grid magazzino 12.5,20 2x3 cell=18x18 gap=2 snap on=@plancia`
    const s = parse(text)
    const g = s.areas[0].grids[0]
    expect(g).toMatchObject({ name: 'magazzino', x: 12.5, y: 20, rows: 2, cols: 3, on: 'plancia' })
    expect(schemaSource(s)).toContain(
      'grid magazzino 12.5,20 2x3 cell=18x18 gap=2 snap on=@plancia'
    )
  })
  it('reads private areas, writable cells and text markers, and writes them back', () => {
    const src =
      'area private "Scheda"\ngrid indizi 0,0 3x3 cell=20x10\ncell indizi all write\nnote 0,40 color=#fff "Sospetti"'
    const h = parse(src)
    expect(h.bad).toEqual([])
    expect(h.areas[0].kind).toBe('private')
    expect(h.areas[0].grids[0].rules[2][2].write).toBe(true)
    expect(h.areas[0].tokens[0]).toMatchObject({
      kind: 'note',
      ref: '@note:#fff',
      label: 'Sospetti'
    })
    const back = schemaSource(h)
    expect(back).toContain('area private "Scheda"')
    expect(back).toContain('write')
    expect(back).toContain('note 0,40 color=#fff "Sospetti"')
    expect(parse(back).areas[0].grids[0].rules[0][0].write).toBe(true)
  })
  it('reads and writes a private area hidden from its owner', () => {
    const h = parse('area private "Banda" hide=owner\nnote 0,0 "Segreto"')
    expect(h.bad).toEqual([])
    expect(h.areas[0].hideOwner).toBe(true)
    expect(schemaSource(h)).toContain('area private "Banda" hide=owner')
    expect(parse('area private "Banda" hide=others').areas[0].hideOwner).toBeUndefined()
    expect(parse('area player "Sala" hide=owner').bad).toHaveLength(1)
  })
  it('reads and writes the size and the label of a text marker', () => {
    const h = parse('note 0,0 size=50x30 "Punti" label "Totale"\nnote 0,40 label "Solo etichetta"')
    expect(h.bad).toEqual([])
    expect(h.areas[0].tokens[0]).toMatchObject({ label: 'Punti', title: 'Totale', w: 50, h: 30 })
    expect(h.areas[0].tokens[1]).toMatchObject({ label: '', title: 'Solo etichetta' })
    const back = schemaSource(h)
    expect(back).toContain('note 0,0 size=50x30 "Punti" label "Totale"')
    expect(back).toContain('note 0,40 label "Solo etichetta"')
  })
  it('reads and writes deck splits, filters and mixed sets', () => {
    const h = parse(
      'deck produzioni/1?side=back 0,0 name=l1 where=livello=1 split=3\ndeck premi/1 80,0 with=sponsor,meeple%20TTS'
    )
    expect(h.bad).toEqual([])
    expect(h.areas[0].extras[0]).toEqual({ where: { column: 'livello', value: '1' }, split: 3 })
    expect(h.areas[0].extras[1]).toEqual({ with: ['sponsor', 'meeple TTS'] })
    const back = schemaSource(h)
    expect(back).toContain('where=livello=1 split=3')
    expect(back).toContain('with=sponsor,meeple%20TTS')
    expect(parse(back).areas[0].extras).toEqual(h.areas[0].extras)
  })
  it('reads and writes decks for every player', () => {
    const h = parse(
      'area player\ndeck Base 0,0 name=mio each\ndeck {seat:Rosso|Carte%20verdi} 80,0\ndeck Carte 160,0 where=Giocatore={seat}'
    )
    expect(h.bad).toEqual([])
    expect(h.areas[0].extras[0]).toEqual({ each: true })
    expect(h.areas[0].setup.items[1]).toMatchObject({ card: '{seat:Rosso|Carte%20verdi}/1' })
    expect(h.areas[0].extras[2]).toEqual({ where: { column: 'Giocatore', value: '{seat}' } })
    const back = schemaSource(h)
    expect(back).toContain('name=mio each')
    expect(back).toContain('deck {seat:Rosso|Carte%20verdi}/1 80,0')
    expect(back).toContain('where=Giocatore={seat}')
    expect(parse(back).areas[0].extras).toEqual(h.areas[0].extras)
    expect(parse('card Base/1 0,0 each').bad).toHaveLength(1)
  })
  it('picks the entry of each seat', () => {
    expect(seatPick('{seat:Rosso|Verde|Blu}/1', 1)).toBe('Verde/1')
    expect(seatPick('{seat:Rosso|Verde}/1', 3)).toBe('/1')
    expect(seatChoices('{seat:A|B}/{seat:1|2|3}')).toEqual(['A/1', 'B/2', '/3'])
    expect(seatChoices('Base/1')).toEqual(['Base/1'])
  })
  it('reads and writes starting cards of a hand', () => {
    const h = parse('area player\nhand "Mano" others=none from=@produzioni count=3 from=@premi')
    expect(h.bad).toEqual([])
    expect(h.areas[0].hands[0]).toEqual({
      name: 'Mano',
      others: 'none',
      deals: [
        { from: 'produzioni', count: 3 },
        { from: 'premi', count: 1 }
      ]
    })
    expect(schemaSource(h)).toContain(
      'hand "Mano" others=none from=@produzioni count=3 from=@premi count=1'
    )
  })
  it('reads a hand outside the player areas', () => {
    const h = parse(
      'hand "Mano" from=@carte count=5\narea common "Centro"\nhand "Obiettivi" others=front'
    )
    expect(h.bad).toEqual([])
    expect(h.areas.map((a) => a.hands.map((x) => x.name))).toEqual([['Mano'], ['Obiettivi']])
    expect(schemaSource(h)).toContain('hand "Mano" from=@carte count=5')
    expect(schemaSource(h)).toContain('hand "Obiettivi" others=front')
  })
  it('reads supplies', () => {
    const c = s.areas[0]
    expect(c.supplies).toEqual([
      { card: 'biglietti/valore=4', x: 0, y: 0, on: 'premi-mostra', count: 1, label: '' },
      { card: 'meeple%20TTS/tipo=comico', x: 290, y: 205, on: null, count: 9, label: '' },
      { card: 'biglietti/valore=2', x: 340, y: 205, on: null, count: null, label: '' }
    ])
  })
  it('reads shuffle=no on a deck', () => {
    const t = parse(
      'deck x?side=back 0,0 shuffle=no\ndeck y?side=back 0,0 shuffle=yes\ncard z/1 0,0 shuffle=no'
    )
    expect(t.areas[0].extras[0]).toEqual({ ordered: true })
    expect(t.areas[0].extras[1]).toBeUndefined()
    expect(t.bad).toHaveLength(1)
  })
  it('reads a bag with several kinds of pieces', () => {
    const t = parse(
      'bag 10,20 cube:red*3 biglietti/valore=2*2 tile color=#123456 shuffle=no "Sacchetto"'
    )
    expect(t.bad).toHaveLength(0)
    expect(t.areas[0].bags[0]).toEqual({
      x: 10,
      y: 20,
      items: [
        { card: '@cube:red', count: 3 },
        { card: 'biglietti/valore=2', count: 2 },
        { card: 'tile/1', count: 1 }
      ],
      color: '#123456',
      ordered: true,
      label: 'Sacchetto'
    })
    expect(parse('bag 0,0 d6:red').bad).toHaveLength(1)
  })
  it('writes a bag back', () => {
    const text = writeTableSchema(
      [
        {
          kind: 'bag',
          set: '@bag',
          row: 1,
          x: 14,
          y: 14,
          w: 28,
          h: 28,
          rotate: 0,
          faceUp: true,
          contents: [
            { set: '@cube:red', row: 0, count: 3 },
            { set: 'star', row: 2, count: 1 }
          ],
          ordered: true,
          label: 'B'
        }
      ],
      1,
      'T'
    )
    expect(text).toContain('bag 0,0 cube:red*3 star/2 shuffle=no "B"')
  })
  it('marks the lines it cannot read', () => {
    const b = parse(
      'players 0\ngrid g 0,0 2x2\ncell nogrid all\nhand "x" others=all\nfill g all\ndeck x/1 0,0 leftover=table'
    )
    expect(b.bad).toHaveLength(6)
  })
})

describe('parseCells', () => {
  it('reads single cells, rectangles and all', () => {
    expect(parseCells(['1,2-1,3', '2,1'], 3, 3)).toEqual([
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 1, col: 0 }
    ])
    expect(parseCells(['all'], 2, 2)).toHaveLength(4)
    expect(parseCells(['4,1'], 3, 3)).toBeNull()
  })
  it('adds the first row to a set-only reference', () => {
    expect(withRow('produzioni?side=back')).toBe('produzioni/1?side=back')
    expect(withRow('premi/id=PR1')).toBe('premi/id=PR1')
  })
})

describe('table color', () => {
  it('reads it and writes it back', () => {
    expect(parse('players 2\ncolor #2f6b4f').color).toBe('#2f6b4f')
    expect(parse('color pink lemon').bad).toHaveLength(1)
    expect(writeTableSchema([], 2, 'Table', '#123456')).toContain('color #123456')
  })
})

describe('rotation step', () => {
  it('reads it, keeps 90 implicit and writes it back', () => {
    expect(parse('players 2\nrotation 60').rotation).toBe(60)
    expect(parse('rotation 90').rotation).toBeUndefined()
    expect(parse('rotation 0').bad).toHaveLength(1)
    expect(parse('rotation 200').bad).toHaveLength(1)
    expect(schemaSource(parse('players 2\nrotation 45'))).toContain('rotation 45')
  })
})

describe('end-of-game questions', () => {
  it('reads the three kinds, rejects bad lines and writes them back', () => {
    const s = parse(
      [
        'players 2',
        'question "Fun?" scale 1-7',
        'question "Again?" choice "Yes" "No" "Maybe"',
        'question "What would you change?" text',
        'question "Short" scale'
      ].join('\n')
    )
    expect(s.bad).toHaveLength(0)
    expect(s.questions).toEqual([
      { text: 'Fun?', kind: 'scale', min: 1, max: 7 },
      { text: 'Again?', kind: 'choice', options: ['Yes', 'No', 'Maybe'] },
      { text: 'What would you change?', kind: 'text' },
      { text: 'Short', kind: 'scale', min: 1, max: 5 }
    ])
    expect(parse('question "X" choice "Only"').bad).toHaveLength(1)
    expect(parse('question "X" scale 5-1').bad).toHaveLength(1)
    expect(parse('question scale').bad).toHaveLength(1)
    expect(parse(schemaSource(s)).questions).toEqual(s.questions)
  })
})

describe('writeTableSchema', () => {
  it('writes the pieces from the top left corner, and reads back', () => {
    const text = writeTableSchema(
      [
        {
          kind: 'card',
          set: 'meeple TTS',
          row: 2,
          x: 50,
          y: 60,
          w: 20,
          h: 40,
          rotate: 90,
          faceUp: true
        },
        {
          kind: 'deck',
          set: 'prod',
          row: 1,
          x: 100,
          y: 44,
          w: 63,
          h: 88,
          rotate: 0,
          faceUp: false,
          cards: 12
        },
        {
          kind: 'supply',
          set: 'star',
          row: 1,
          x: 200,
          y: 10,
          w: 10,
          h: 10,
          rotate: 0,
          faceUp: true,
          count: 9
        }
      ],
      3,
      'Tavolo'
    )
    expect(text).toBe(
      [
        'players 1-3',
        '',
        'area common "Tavolo"',
        'card meeple%20TTS/2 0,50 rotate=90',
        'deck prod/1?side=back 38.5,0 count=12',
        'supply star/1 165,5 count=9'
      ].join('\n')
    )
    const lines = text.split('\n')
    expect(
      parseTableSchema(
        lines,
        lines.map(() => 0)
      ).bad
    ).toEqual([])
  })
})

describe('named supplies', () => {
  it('reads and writes name= on a supply', () => {
    const p = parse(
      'area common "T"\nsupply meeple/tipo=comico 10,20 count=9 name=riserva-comico "Comico"'
    )
    expect(p.bad).toEqual([])
    const s = p.areas[0].supplies[0]
    expect(s).toMatchObject({ name: 'riserva-comico', count: 9, label: 'Comico' })
    const text = schemaSource(p)
    expect(text).toContain('count=9 name=riserva-comico "Comico"')
  })
})

describe('dice, counters and generic pieces in the schema', () => {
  it('reads piece, die, counter and generic supplies', () => {
    const p = parse(
      [
        'piece cube:red 0,0',
        'die d6:white 20,0 "Attack"',
        'die Dice/2 40,0',
        'counter 60,0 value=5 color=#ffffff "Gold"',
        'supply pawn:blue 80,0 count=4',
        'supply d6 0,0',
        'piece d6 0,0'
      ].join('\n')
    )
    const a = p.areas[0]
    expect(a.tokens.map((t) => [t.kind, t.ref, t.die, t.value, t.label])).toEqual([
      ['piece', '@cube:red', 1, 0, ''],
      ['die', '@d6:white', 1, 0, 'Attack'],
      ['die', 'Dice', 2, 0, ''],
      ['counter', '@counter:#ffffff', 1, 5, 'Gold']
    ])
    expect(a.supplies[0].card).toBe('@pawn:blue')
    expect(p.bad).toHaveLength(2)
  })
  it('writes them back', () => {
    const base = { x: 10, y: 10, w: 10, h: 10, rotate: 0, faceUp: true, row: 0 }
    const text = writeTableSchema(
      [
        { ...base, kind: 'card', set: '@cube:red' },
        { ...base, kind: 'die', set: '@d6:white', row: 3 },
        { ...base, kind: 'counter', set: '@counter', value: 4, label: 'Gold' }
      ],
      2,
      'Table'
    )
    expect(text).toContain('piece cube:red 0,0')
    expect(text).toContain('die d6:white 0,0')
    expect(text).toContain('counter 0,0 value=4 "Gold"')
  })
})

describe('schemaSource', () => {
  it('writes a schema that reads back the same', () => {
    const more = `${RISING}
color #2f6b4f
bag 10,20 cube:red*3 biglietti/valore=2*2 color=#123456 shuffle=no "Sacchetto"
piece pawn:blue 5,5
die d6:white 30,5 "Dado"
counter 50,5 value=3 color=red "Punti"
snap 70,5 rotate=90 accepts=premi "Punto"
deck premi?side=back 0,0 shuffle=no`
    const a = parse(more)
    expect(a.bad).toEqual([])
    const text = schemaSource(a)
    const b = parse(text)
    expect(b.bad).toEqual([])
    const strip = (x: typeof a): unknown => ({
      ...x,
      bad: [],
      areas: x.areas.map((ar) => ({
        ...ar,
        setup: { ...ar.setup, items: ar.setup.items.map((it) => ({ ...it, from: 0, to: 0 })) }
      }))
    })
    expect(strip(b)).toEqual(strip(a))
    expect(schemaSource(b)).toBe(text)
  })
})
