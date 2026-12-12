import { describe, expect, it } from 'vitest'
import { applyChange, changedCell, parseValues } from '../balance'

describe('balance experiments', () => {
  it('reads the values to try', () => {
    expect(parseValues(' 2, 3;4 ,, 3 ')).toEqual(['2', '3', '4'])
    expect(parseValues('1,2,3,4,5,6,7,8,9')).toHaveLength(8)
  })
  it('changes a cell: value, step or factor on its first number', () => {
    expect(changedCell('3', '5')).toBe('5')
    expect(changedCell('3', '+1')).toBe('4')
    expect(changedCell('3', '-2')).toBe('1')
    expect(changedCell('{pt:2} gold', '+1')).toBe('{pt:3} gold')
    expect(changedCell('4', 'x1.5')).toBe('6')
    expect(changedCell('2,5', '+1')).toBe('3,5')
    expect(changedCell('none', '+1')).toBe('none')
  })
  it('applies a change to one card or to all of them', () => {
    const headers = ['name', 'Cost']
    const rows = [
      ['A', '2'],
      ['B', '3']
    ]
    expect(
      applyChange(headers, rows, { set: 's', column: 'cost', row: null, value: '+1' })
    ).toEqual([
      ['A', '3'],
      ['B', '4']
    ])
    expect(applyChange(headers, rows, { set: 's', column: 'cost', row: 2, value: '9' })).toEqual([
      ['A', '2'],
      ['B', '9']
    ])
    expect(rows[0][1]).toBe('2')
    expect(
      applyChange(headers, rows, { set: 's', column: 'nope', row: null, value: '1' })
    ).toBeNull()
  })
})
