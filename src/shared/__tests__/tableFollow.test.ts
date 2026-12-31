import { describe, expect, it } from 'vitest'
import { compareGames, glanceOf } from '../tableFollow'

const m = (n: number, type = 'move'): { at: string; type: string } => ({
  at: `2027-01-01T10:00:${String(n).padStart(2, '0')}.000Z`,
  type
})

describe('tableFollow', () => {
  it('tells who is ahead', () => {
    const a = [m(1), m(2), m(3)]
    expect(compareGames(a, a)).toBe('same')
    expect(compareGames(a.slice(0, 2), a)).toBe('behind')
    expect(compareGames(a, a.slice(0, 1))).toBe('ahead')
    expect(compareGames([], a)).toBe('behind')
    expect(compareGames([], [])).toBe('same')
  })
  it('sees two stories from the same game', () => {
    expect(compareGames([m(1), m(2), m(4)], [m(1), m(2), m(5), m(6)])).toBe('split')
    expect(compareGames([m(1), m(2)], [m(1), m(2, 'flip')])).toBe('split')
    // un'altra partita con lo stesso nome
    expect(compareGames([m(7), m(8)], [m(1), m(8)])).toBe('split')
  })
  it('reads the news of a saved game', () => {
    const text = JSON.stringify({
      format: 'stella-table-game',
      actions: [1, 2, 3],
      glance: { turn: 'Ada', round: 2 }
    })
    expect(glanceOf(text)).toEqual({ moves: 3, turn: 'Ada', round: 2 })
    expect(glanceOf('{"format":"stella-table-game","actions":[]}')).toEqual({ moves: 0 })
    expect(glanceOf('not json')).toEqual({})
    expect(glanceOf('{"format":"other"}')).toEqual({})
  })
})
