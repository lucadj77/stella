import { describe, expect, it } from 'vitest'
import { fieldMath } from '../fieldMath'

describe('sums written in a number field', () => {
  it('does the four operations, with precedence and brackets', () => {
    expect(fieldMath('60*3')).toBe(180)
    expect(fieldMath('210/2 - 5')).toBe(100)
    expect(fieldMath('2+3*4')).toBe(14)
    expect(fieldMath('(2+3)*4')).toBe(20)
    expect(fieldMath('-5+2')).toBe(-3)
    expect(fieldMath('10--2')).toBe(12)
  })
  it('takes the comma as a decimal point, and × and : as signs', () => {
    expect(fieldMath('2,5*2')).toBe(5)
    expect(fieldMath('63×3')).toBe(189)
    expect(fieldMath('100:4')).toBe(25)
    expect(fieldMath('12')).toBe(12)
  })
  it('refuses what is not a finished sum', () => {
    for (const bad of ['', '60*', '(2+3', '2+3)', 'abc', '{cost}*2', '=A1', '1/0', '2**3', '1.2.3'])
      expect(fieldMath(bad)).toBeNull()
  })
})
