import { describe, expect, it } from 'vitest'
import { LONG_PRESS_SLOP, movedTooFar } from '../shell/longPress'

describe('pressione lunga', () => {
  it('un piccolo tremolio del dito resta una pressione', () => {
    expect(movedTooFar(100, 100, 104, 103)).toBe(false)
    expect(movedTooFar(100, 100, 100 + LONG_PRESS_SLOP, 100)).toBe(false)
  })
  it('uno spostamento oltre la soglia è uno scorrimento', () => {
    expect(movedTooFar(100, 100, 100, 100 + LONG_PRESS_SLOP + 1)).toBe(true)
    expect(movedTooFar(100, 100, 108, 108)).toBe(true)
  })
})
