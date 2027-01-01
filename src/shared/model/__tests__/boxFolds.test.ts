import { describe, expect, it } from 'vitest'
import { boxShape } from '../boxBuild'
import { foldedPiece, newBoxSpec, simplePages } from '../boxSpec'
import type { Template } from '../template'

const tpl = (name: string, width: number, height: number): Template =>
  ({ name, width, height, front: [], back: [] }) as unknown as Template
const set = (name: string, template: string, rows: number): never =>
  ({
    name,
    template,
    data: { name, headers: ['id'], rows: Array.from({ length: rows }, (_, i) => [String(i)]) }
  }) as never

describe('pieces that go in the box folded', () => {
  it('a fold halves the longer side and doubles the layers', () => {
    expect(foldedPiece(200, 300, 0)).toEqual({ w: 200, h: 300, layers: 1 })
    expect(foldedPiece(200, 300, 1)).toEqual({ w: 200, h: 150, layers: 2 })
    expect(foldedPiece(200, 300, 2)).toEqual({ w: 100, h: 150, layers: 4 })
  })

  it('a folded board makes the box smaller and deeper', () => {
    const templates = [tpl('card', 63, 88), tpl('board', 200, 300)]
    const sets = [set('Cards', 'card', 10), set('Board', 'board', 1)]
    const flat = boxShape(newBoxSpec(['Cards', 'Board']), sets, templates)
    const folded = boxShape(
      { ...newBoxSpec(['Cards', 'Board']), setFolds: { Board: 2 } },
      sets,
      templates
    )
    expect(flat.cardW).toBe(200)
    expect(flat.cardH).toBe(300)
    expect(folded.cardW).toBe(100)
    expect(folded.cardH).toBe(150)
    // una plancia piegata in quattro conta per quattro strati
    expect(folded.content.count).toBe(flat.content.count + 3)
    expect(folded.cards).toBe(11)
  })
})

describe('simple documents as rulebooks', () => {
  const text = '---\npage: A5\n---\n' + 'word '.repeat(3000)
  it('the pages are estimated from the text', () => {
    const a4 = simplePages('word '.repeat(3000), 210, 297, 18, 11, 1.4)
    const a5 = simplePages('word '.repeat(3000), 148, 210, 18, 11, 1.4)
    expect(a4).toBeGreaterThanOrEqual(3)
    expect(a5).toBeGreaterThan(a4)
    expect(simplePages('', 210, 297, 18, 11, 1.4)).toBe(1)
  })

  it('a document of docs/ can go in the box, with its page and the pages the user writes', () => {
    const templates = [tpl('card', 63, 88)]
    const sets = [set('Cards', 'card', 10)]
    const docs = [{ name: 'Rules', text }]
    const shape = boxShape(
      { ...newBoxSpec(['Cards']), books: [{ name: 'Rules', fold: 1, pages: 8 }] },
      sets,
      templates,
      docs
    )
    expect(shape.bookList).toEqual([
      expect.objectContaining({ name: 'Rules', simple: true, w: 148, h: 210 })
    ])
    // A5 piegato a metà: 105 × 148, otto pagine = quattro fogli, due strati ciascuno
    expect(shape.bookOf({ name: 'Rules', fold: 1, pages: 8 })).toEqual({
      long: 148,
      short: 105,
      thick: 0.8
    })
    expect(shape.cardW).toBe(105)
    expect(shape.cardH).toBe(148)
  })
})
