import { describe, expect, it } from 'vitest'
import { bookletSides } from '../booklet'

describe('bookletSides', () => {
  it('8 pages: two sheets, the outer one with the covers', () => {
    expect(bookletSides(8)).toEqual([
      [7, 0],
      [1, 6],
      [5, 2],
      [3, 4]
    ])
  })
  it('the blank pages needed go all at the end', () => {
    // 6 pagine: due bianche dopo la sesta, la quarta di copertina resta bianca
    expect(bookletSides(6)).toEqual([
      [null, 0],
      [1, null],
      [5, 2],
      [3, 4]
    ])
  })
  it('every page once', () => {
    for (const n of [1, 2, 3, 4, 5, 9, 13]) {
      const seen = bookletSides(n)
        .flat()
        .filter((i): i is number => i !== null)
        .sort((a, b) => a - b)
      expect(seen).toEqual([...Array(n).keys()])
    }
  })
})
