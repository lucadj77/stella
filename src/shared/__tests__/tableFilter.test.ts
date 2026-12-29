import { describe, expect, it } from 'vitest'
import {
  backRows,
  coveredFrames,
  hiddenFrom,
  viewKey,
  viewState,
  type ViewInfo
} from '../tableFilter'
import type { TablePiece, TableState } from '../table'
import type { Template } from '../model/template'

const piece = (p: Partial<TablePiece> & { id: string }): TablePiece => ({
  kind: 'card',
  cards: [{ set: 'Carte', row: 3 }],
  x: 0,
  y: 0,
  w: 10,
  h: 10,
  rotate: 0,
  faceUp: false,
  ...p
})

const info: ViewInfo = {
  frames: [
    { x: 100, y: 0, w: 50, h: 50, seat: 1, hidden: 'private:2:1' },
    { x: 0, y: 100, w: 50, h: 50, seat: 0 }
  ],
  hands: [
    { seat: 0, zone: 'hand:0:Mano', others: 'back' },
    { seat: 1, zone: 'hand:1:Mano', others: 'back' },
    { seat: 1, zone: 'hand:1:Obiettivi', others: 'front' }
  ],
  backOf: (c) => ({ set: c.set, row: 1 })
}

const state: TableState = {
  nextId: 10,
  pieces: [
    piece({ id: 'coperta' }),
    piece({ id: 'scoperta', faceUp: true }),
    piece({
      id: 'mazzo',
      kind: 'deck',
      faceUp: true,
      cards: [
        { set: 'Carte', row: 4 },
        { set: 'Carte', row: 5 }
      ]
    }),
    piece({ id: 'mano0', zone: 'hand:0:Mano', faceUp: true }),
    piece({ id: 'mano1', zone: 'hand:1:Mano', faceUp: true }),
    piece({ id: 'obiettivo1', zone: 'hand:1:Obiettivi', faceUp: true }),
    piece({ id: 'privata1', x: 120, y: 20, faceUp: true }),
    piece({ id: 'sacchetto', kind: 'bag', cards: [{ set: '@cube:red', row: 1 }] })
  ],
  writes: { '2:1:g:1,1': 'segreto', '0:c:g:1,1': 'pubblico', 'card:privata1:x:0': 'nota' }
}

const ids = (s: TableState): string[] => s.pieces.map((p) => p.id)
const card = (s: TableState, id: string): { set: string; row: number }[] =>
  s.pieces.find((p) => p.id === id)!.cards

describe('il tavolo come lo vede un posto', () => {
  it("un'area privata con hide=owner la vedono tutti tranne chi la possiede", () => {
    const own = { seat: 1, hidden: 'private:2:1' }
    const owner = { ...own, hideOwner: true }
    expect([hiddenFrom(own, 1), hiddenFrom(own, 0), hiddenFrom(own, 'observer')]).toEqual([
      false,
      true,
      true
    ])
    expect([hiddenFrom(owner, 1), hiddenFrom(owner, 0), hiddenFrom(owner, 'observer')]).toEqual([
      true,
      false,
      false
    ])
    const f = { x: 0, y: 0, w: 10, h: 10, ...owner }
    expect(coveredFrames({ pieces: [], nextId: 1 } as never, 1, { frames: [f] })).toEqual([f])
    expect(coveredFrames({ pieces: [], nextId: 1 } as never, 0, { frames: [f] })).toEqual([])
    expect(coveredFrames({ pieces: [], nextId: 1 } as never, 'admin', { frames: [f] })).toEqual([])
  })
  it("l'amministratore vede tutto", () => {
    expect(viewState(state, 'admin', info)).toBe(state)
  })

  it('un giocatore non vede facce nascoste, mani altrui e aree private coperte', () => {
    const v = viewState(state, 0, info)
    expect(card(v, 'coperta')).toEqual([{ set: 'Carte', row: 1 }])
    expect(card(v, 'scoperta')).toEqual([{ set: 'Carte', row: 3 }])
    // del mazzo scoperto si vede solo la cima
    expect(card(v, 'mazzo')).toEqual([
      { set: 'Carte', row: 1 },
      { set: 'Carte', row: 5 }
    ])
    expect(card(v, 'mano0')).toEqual([{ set: 'Carte', row: 3 }])
    expect(card(v, 'mano1')).toEqual([{ set: 'Carte', row: 1 }])
    // una mano con others=front si vede
    expect(card(v, 'obiettivo1')).toEqual([{ set: 'Carte', row: 3 }])
    expect(ids(v)).not.toContain('privata1')
    expect(card(v, 'sacchetto')).toEqual([{ set: '@hidden', row: 0 }])
    expect(v.writes).toEqual({ '0:c:g:1,1': 'pubblico' })
  })

  it("chi possiede l'area privata la vede, e tutti quando la mostra", () => {
    expect(ids(viewState(state, 1, info))).toContain('privata1')
    expect(card(viewState(state, 1, info), 'mano1')).toEqual([{ set: 'Carte', row: 3 }])
    const shown = { ...state, revealed: ['private:2:1'] }
    expect(ids(viewState(shown, 'observer', info))).toContain('privata1')
  })

  it('una mano mostrata agli altri si vede', () => {
    const shown = { ...state, revealed: ['hand:1:Mano'] }
    expect(card(viewState(shown, 0, info), 'mano1')).toEqual([{ set: 'Carte', row: 3 }])
    expect(card(viewState(shown, 'observer', info), 'mano1')).toEqual([{ set: 'Carte', row: 3 }])
  })

  it('l’osservatore completo vede come l’amministratore', () => {
    expect(viewState(state, 'watcher', info)).toBe(state)
    expect(viewKey('watcher')).toBe('admin')
  })

  it('i retri uguali hanno la stessa riga', () => {
    const t = {
      kind: 'card',
      front: [],
      back: [{ type: 'text', name: 'livello', source: { kind: 'column', column: 'tipo' } }]
    } as unknown as Template
    const sheet = {
      name: 'Carte',
      headers: ['name', 'tipo'],
      rows: [
        ['A', 'oro'],
        ['B', 'ferro'],
        ['C', 'oro']
      ]
    }
    expect(backRows(sheet, t)).toEqual([1, 2, 1])
    expect(backRows(sheet, { ...t, back: [] })).toEqual([1, 1, 1])
    // una formula conta solo le colonne che nomina per intero
    const f = {
      ...t,
      back: [{ type: 'text', name: 'x', source: { kind: 'formula', expr: 'UPPER(tipo) & namex' } }]
    } as unknown as Template
    expect(backRows(sheet, f)).toEqual([1, 2, 1])
    // segnaposti nelle proprietà di livelli fissi: {colonna} o {livello del fronte}
    const ph = {
      ...t,
      front: [{ type: 'text', name: 'titolo', source: { kind: 'column', column: 'tipo' } }],
      back: [
        { type: 'text', name: 'r', text: '{titolo}', source: { kind: 'fixed' } },
        { type: 'rect', name: 'bg', fill: '{font}', source: { kind: 'fixed' } }
      ]
    } as unknown as Template
    expect(backRows(sheet, ph)).toEqual([1, 2, 1])
    const direct = {
      ...t,
      front: [],
      back: [{ type: 'image', name: 'i', src: 'icons/{name}', source: { kind: 'fixed' } }]
    } as unknown as Template
    expect(backRows(sheet, direct)).toEqual([1, 2, 3])
  })
})
