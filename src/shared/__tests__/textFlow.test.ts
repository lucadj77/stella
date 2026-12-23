import { describe, expect, it } from 'vitest'
import { addFlowPages, flowFollowers, flowPiece } from '../model/textFlow'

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
