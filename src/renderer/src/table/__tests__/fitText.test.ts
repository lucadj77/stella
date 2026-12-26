import { describe, expect, it } from 'vitest'
import { fitText } from '../fitText'

describe('fitText', () => {
  it('shrinks the text rather than breaking a word', () => {
    // "Mostarda" in a 25 mm square cell: one line, not "Mostar" + "da"
    const fit = fitText('Mostarda', 25, 25)
    expect(fit.lines).toEqual(['Mostarda'])
  })
  it('wraps between words and keeps the line breaks written by hand', () => {
    const fit = fitText('Non è stato il maggiordomo\nRiga due', 56, 28)
    expect(fit.lines.length).toBeGreaterThan(2)
    expect(fit.lines[fit.lines.length - 1]).toBe('Riga due')
  })
})
