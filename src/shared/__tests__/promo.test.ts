import { describe, expect, it } from 'vitest'
import type { LoadedSet } from '../project'
import type { Template } from '../model/template'
import type { TablePiece, TableState } from '../table'
import {
  alignItems,
  componentsItems,
  frameScene,
  sceneBounds,
  spreadItems,
  tableItems,
  type PromoItem
} from '../promo'

const tpl = (name: string, width: number, height: number, over: Partial<Template> = {}): Template =>
  ({ name, width, height, front: [], back: [], ...over }) as unknown as Template
const set = (name: string, template: string, rows: string[][]): LoadedSet =>
  ({ name, template, data: { name, headers: ['name', 'amount'], rows } }) as unknown as LoadedSet

const templates = [tpl('card', 63, 88), tpl('token', 24, 24), tpl('board', 400, 300)]
const sets = [
  set('Cards', 'card', [
    ['A', '1'],
    ['B', '2'],
    ['C', '0'],
    ['D', '1'],
    ['E', '1'],
    ['F', '1']
  ]),
  set('Tokens', 'token', [['Coin', '20']]),
  set('Board', 'board', [['Board', '1']]),
  set('Empty', 'card', [])
]

describe('promotional image', () => {
  it('poses the components of every set', () => {
    const items = componentsItems(sets, templates, { perSet: 4, seed: 1, ratio: 16 / 9 })
    const of = (name: string): PromoItem[] => items.filter((i) => i.card.set === name)
    // quattro carte a ventaglio, diverse fra loro e mai quella senza copie
    expect(of('Cards')).toHaveLength(4)
    expect(new Set(of('Cards').map((i) => i.card.row)).size).toBe(4)
    expect(of('Cards').some((i) => i.card.row === 3)).toBe(false)
    const turns = of('Cards').map((i) => i.rotate)
    expect(turns[0]).toBeLessThan(0)
    expect(turns[3]).toBeGreaterThan(0)
    // una manciata di segnalini, il tabellone una volta sola e dritto
    expect(of('Tokens').length).toBeGreaterThanOrEqual(3)
    expect(of('Board')).toHaveLength(1)
    expect(of('Board')[0].rotate).toBe(0)
    expect(of('Empty')).toHaveLength(0)
    // il tabellone sta in alto, dietro
    expect(of('Board')[0].y).toBeLessThan(Math.min(...of('Cards').map((i) => i.y)))
    // lo stesso seme dà la stessa posa
    expect(componentsItems(sets, templates, { perSet: 4, seed: 1, ratio: 16 / 9 })).toEqual(items)
    expect(
      componentsItems(sets, templates, { perSet: 4, seed: 1, ratio: 16 / 9, hide: ['Board'] }).some(
        (i) => i.card.set === 'Board'
      )
    ).toBe(false)
  })

  it('frames the pieces in a plane of the asked shape', () => {
    const items = componentsItems(sets, templates, { perSet: 3, seed: 2, ratio: 1 })
    const f = frameScene(items, 16 / 9)
    expect(f.width / f.height).toBeCloseTo(16 / 9, 5)
    const b = sceneBounds(f.items)
    expect(b.x).toBeGreaterThan(0)
    expect(b.y).toBeGreaterThan(0)
    expect(b.x + b.w).toBeLessThan(f.width)
    expect(b.y + b.h).toBeLessThan(f.height)
    // al centro
    expect(b.x + b.w / 2).toBeCloseTo(f.width / 2, 5)
    expect(frameScene([], 1).items).toEqual([])
  })

  it('takes from a game table only the pieces that lie on it', () => {
    const piece = (over: Partial<TablePiece>): TablePiece =>
      ({
        id: 'x',
        kind: 'card',
        cards: [{ set: 'Cards', row: 1 }],
        x: 10,
        y: 10,
        w: 63,
        h: 88,
        rotate: 0,
        faceUp: true,
        ...over
      }) as TablePiece
    const state = {
      pieces: [
        piece({ id: 'board', w: 400, h: 300, locked: true, cards: [{ set: 'Board', row: 1 }] }),
        piece({
          id: 'deck',
          kind: 'deck',
          faceUp: false,
          cards: Array.from({ length: 9 }, (_, i) => ({ set: 'Cards', row: i + 1 }))
        }),
        piece({ id: 'hand', zone: 'hand:0:Hand' }),
        piece({ id: 'counter', kind: 'counter', value: 3 }),
        piece({ id: 'bag', kind: 'bag', cards: [{ set: '@bag:#000', row: 1 }] }),
        piece({
          id: 'die',
          kind: 'die',
          value: 2,
          cards: [1, 2, 3].map((row) => ({ set: 'Die', row }))
        }),
        piece({ id: 'loose', rotate: 90 }),
        piece({ id: 'pawn', cards: [{ set: '@pawn:#c00', row: 0 }], w: 13, h: 20 }),
        piece({ id: 'cube', cards: [{ set: '@cube:#00c', row: 0 }], w: 10, h: 10 })
      ],
      nextId: 1
    } as unknown as TableState
    const kinds: Record<string, 'board' | 'die'> = { Board: 'board', Die: 'die' }
    const items = tableItems(state, 5, (set) => kinds[set] ?? 'card')
    expect(items.map((i) => i.id)).toEqual(['board', 'deck', 'die', 'loose', 'pawn', 'cube'])
    const by = Object.fromEntries(items.map((i) => [i.id, i]))
    // il tabellone bloccato resta dritto, il mazzo coperto mostra la carta in cima e ha spessore
    expect(by.board.rotate).toBe(0)
    expect(by.deck).toMatchObject({ faceUp: false, card: { set: 'Cards', row: 9 }, under: 6 })
    expect(by.die.card.row).toBe(3)
    // ognuno ha il suo volume: il mazzo le sue carte, il cartone 2 mm, il dado il lato; la pedina
    // sta in piedi
    expect(by.deck).toMatchObject({ thick: 9 * 0.3, side: 'cards' })
    expect(by.board.thick).toBe(2)
    expect(by.die).toMatchObject({ thick: by.die.w, side: 'body' })
    expect(by.loose.thick).toBe(0.3)
    expect(by.pawn.upright).toBe(true)
    expect(by.cube).toMatchObject({ thick: 10, side: 'body' })
    // i pezzi liberi sono appena storti, come posati a mano
    expect(Math.abs(by.loose.rotate - 90)).toBeLessThanOrEqual(2.5)
  })

  it('lays out the components of the chosen sets in aligned rows', () => {
    const all = spreadItems(sets, templates, { ratio: 16 / 9 })
    // una per riga del set che esiste (C ha zero copie), tutte dritte
    expect(all.filter((i) => i.card.set === 'Cards').map((i) => i.card.row)).toEqual([
      1, 2, 4, 5, 6
    ])
    expect(all.every((i) => i.rotate === 0)).toBe(true)
    // il set più grande prima, in alto
    expect(all[0].card.set).toBe('Board')
    const only = spreadItems(sets, templates, { names: ['Cards'], ratio: 1 })
    expect(new Set(only.map((i) => i.card.set))).toEqual(new Set(['Cards']))
    // allineati: chi sta sulla stessa fila ha lo stesso centro in altezza, e non si toccano
    const rows = new Map<number, PromoItem[]>()
    for (const it of only) rows.set(it.y, [...(rows.get(it.y) ?? []), it])
    expect(rows.size).toBeGreaterThan(1)
    for (const line of rows.values())
      for (let k = 1; k < line.length; k++)
        expect(line[k].x - line[k - 1].x).toBeGreaterThanOrEqual(line[k].w)
  })

  it('aligns some pieces where they are', () => {
    const loose = spreadItems(sets, templates, { names: ['Cards'], ratio: 1 }).map((it, k) => ({
      ...it,
      x: k * 7,
      y: k * 3,
      rotate: 20
    }))
    const placed = alignItems(loose, 200, 50, 40)
    expect(placed.every((i) => i.rotate === 0)).toBe(true)
    const b = sceneBounds(placed)
    expect(b.x + b.w / 2).toBeCloseTo(50, 5)
    expect(b.y + b.h / 2).toBeCloseTo(40, 5)
  })
})
