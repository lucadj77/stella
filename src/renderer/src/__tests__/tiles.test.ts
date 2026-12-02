import { describe, expect, it } from 'vitest'
import { tileOrigins } from '../render/tiles'

describe('piastrelle della texture', () => {
  it('coprono il riquadro senza rotazione', () => {
    const o = tileOrigins({ x: 0, y: 0, w: 10, h: 10 }, { x: 1, y: 1, w: 4, h: 4 }, 0, 5, 5)!
    const xs = [...new Set(o.map((p) => p.x))].sort((a, b) => a - b)
    expect(xs).toEqual([-3, 1, 5, 9])
    expect(o).toHaveLength(16)
  })

  it('con la rotazione coprono anche gli angoli', () => {
    const o = tileOrigins({ x: 0, y: 0, w: 10, h: 10 }, { x: 0, y: 0, w: 5, h: 5 }, 45, 5, 5)!
    // la diagonale del riquadro è circa 14,1: servono più piastrelle che senza rotazione
    expect(o.length).toBeGreaterThan(4)
    const xs = o.map((p) => p.x)
    expect(Math.min(...xs)).toBeLessThanOrEqual(5 - 7.08)
    expect(Math.max(...xs) + 5).toBeGreaterThanOrEqual(5 + 7.08)
  })

  it('troppe piastrelle: null, si usa il pattern', () => {
    expect(
      tileOrigins({ x: 0, y: 0, w: 100, h: 100 }, { x: 0, y: 0, w: 0.5, h: 0.5 }, 0, 0, 0)
    ).toBeNull()
    expect(
      tileOrigins({ x: 0, y: 0, w: 10, h: 10 }, { x: 0, y: 0, w: 0, h: 1 }, 0, 0, 0)
    ).toBeNull()
  })
})
