import { describe, expect, it } from 'vitest'
import {
  addFlowPages,
  blockSplits,
  flowFollowers,
  flowPiece,
  flowSlots,
  sameBoxes
} from '../model/textFlow'

const sheet = {
  headers: ['title', 'text'],
  rows: [
    ['Copertina', ''],
    ['Regole', 'Il testo lungo'],
    ['', ''],
    ['', '  '],
    ['Fine', 'Altro testo']
  ]
}

describe('flowPiece', () => {
  it('a page before any text is not part of a flow', () => {
    expect(flowPiece(sheet, 'text', 0)).toBeNull()
  })
  it('the page with the text opens the flow', () => {
    expect(flowPiece(sheet, 'text', 1)).toEqual({
      text: 'Il testo lungo',
      start: 1,
      column: 0,
      last: false
    })
  })
  it('the pages after with an empty cell take the next pieces', () => {
    expect(flowPiece(sheet, 'text', 2)).toMatchObject({ start: 1, column: 1, last: false })
    expect(flowPiece(sheet, 'text', 3)).toMatchObject({ start: 1, column: 2, last: true })
  })
  it('a page with its own text opens a new flow', () => {
    expect(flowPiece(sheet, 'text', 4)).toMatchObject({ start: 4, column: 0, last: true })
  })
  it('no column, no flow', () => {
    expect(flowPiece(sheet, 'missing', 2)).toBeNull()
  })
  it('counts the pages that continue a flow', () => {
    expect(flowFollowers(sheet, 'text', 1)).toBe(2)
    expect(flowFollowers(sheet, 'text', 4)).toBe(0)
  })
})

describe('addFlowPages', () => {
  it('adds empty pages after the last page of the flow, with its variant', () => {
    const s = {
      headers: ['template', 'title', 'text'],
      rows: [
        ['Pagina', 'Regole', 'Testo'],
        ['Pagina larga', 'Seguito', ''],
        ['Pagina', 'Fine', 'Altro']
      ]
    }
    const { sheet: out, at } = addFlowPages(s, 'text', 0, 2)
    expect(at).toBe(2)
    expect(out.rows).toEqual([
      ['Pagina', 'Regole', 'Testo'],
      ['Pagina larga', 'Seguito', ''],
      ['Pagina larga', '', ''],
      ['Pagina larga', '', ''],
      ['Pagina', 'Fine', 'Altro']
    ])
  })
})

describe('flowSlots', () => {
  const layer = (w: number, h: number): Record<string, unknown> => ({
    type: 'text' as const,
    name: 'text',
    blocks: true,
    flow: true,
    w,
    h,
    padding: 0
  })
  const tpl = (front: unknown[]): never => ({ front }) as never
  it('pages without the flowing layer take no piece, sizes come from each variant', () => {
    const big = tpl([layer(100, 200)])
    const side = tpl([layer(60, 200)])
    const picture = tpl([])
    const of = (r: number): never => [big, big, picture, side][r] ?? big
    const s = flowSlots(sheet, 'text', 1, of)
    expect(s.rows).toEqual([0, 2])
    expect(s.boxes).toEqual([
      { w: 100, h: 200 },
      { w: 60, h: 200 }
    ])
    expect(sameBoxes(s.boxes)).toBe(false)
    expect(sameBoxes([s.boxes[0], { w: 100, h: 200 }])).toBe(true)
  })
})

describe('blockSplits', () => {
  // tre blocchi alti 40 a larghezza 0, 60 a larghezza 1 (più stretta)
  const tops = [
    [0, 40, 80],
    [0, 60, 120]
  ]
  const bottoms = [
    [40, 80, 120],
    [60, 120, 180]
  ]
  it('whole blocks move to the next page, each page with its own width and height', () => {
    expect(blockSplits([100, 100], [0, 1], tops, bottoms)).toEqual({ starts: [0, 2], more: 0 })
  })
  it('counts the pages still missing, with the size of the last page', () => {
    expect(blockSplits([50], [1], tops, bottoms)).toEqual({ starts: [0], more: 2 })
  })
  it('a block taller than the page still takes a page of its own', () => {
    expect(blockSplits([10, 10, 10], [0, 0, 0], tops, bottoms)).toEqual({
      starts: [0, 1, 2],
      more: 0
    })
  })
})

describe('blockSplits with headings', () => {
  it('a heading never stays alone at the bottom of a page', () => {
    const tops = [[0, 40, 80]]
    const bottoms = [[40, 80, 120]]
    expect(blockSplits([80, 80], [0, 0], tops, bottoms, [false, true, false])).toEqual({
      starts: [0, 1],
      more: 0
    })
  })
})

describe('testo che continua in un’altra lingua', () => {
  const sheet = {
    headers: ['text', 'text@en'],
    rows: [
      ['Testo italiano', 'English text'],
      ['', ''],
      ['Solo italiano', '']
    ]
  }
  it('prende il testo tradotto della pagina che apre il filo, con le stesse pagine', () => {
    expect(flowPiece(sheet, 'text', 1, 'en')).toMatchObject({
      text: 'English text',
      start: 0,
      column: 1
    })
    expect(flowPiece(sheet, 'text', 1)).toMatchObject({ text: 'Testo italiano' })
  })
  it('una cella tradotta vuota usa la lingua principale', () => {
    expect(flowPiece(sheet, 'text', 2, 'en')?.text).toBe('Solo italiano')
  })
})
