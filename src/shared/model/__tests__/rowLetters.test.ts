import { describe, expect, it } from 'vitest'
import { rowLetters } from '../rowLetters'

describe('rowLetters', () => {
  it('counts with letters like spreadsheet columns', () => {
    expect([0, 1, 25, 26, 27, 51, 52, 701, 702].map(rowLetters)).toEqual([
      'A',
      'B',
      'Z',
      'AA',
      'AB',
      'AZ',
      'BA',
      'ZZ',
      'AAA'
    ])
  })
})
