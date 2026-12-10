import { describe, expect, it } from 'vitest'
import { curveArc } from '../model/curve'

describe('curved text arc', () => {
  const box = { x: 0, y: 0, w: 40, h: 20, size: 4, valign: 'middle' as const }
  it('is a straight line with no curve', () => {
    const a = curveArc({ ...box, curve: 0 })
    expect(a.d.startsWith('M 0 ')).toBe(true)
    expect(a.d).toContain(' L 40 ')
    expect(a.length).toBe(40)
  })
  it('is half a circle at 100, bending up', () => {
    const a = curveArc({ ...box, curve: 100 })
    // raggio metà della larghezza, lunghezza mezza circonferenza
    expect(a.d).toContain('A 20 20 0 0 1 40')
    expect(a.length).toBeCloseTo(Math.PI * 20, 3)
  })
  it('bends down with a negative curve, the same length', () => {
    const up = curveArc({ ...box, curve: 40 })
    const down = curveArc({ ...box, curve: -40 })
    expect(down.d).toContain(' 0 0 0 40 ')
    expect(down.length).toBeCloseTo(up.length, 6)
    expect(up.length).toBeGreaterThan(40)
  })
  it('keeps the lettering inside the box when it is tall enough', () => {
    const base = (d: string): number => Number(d.split(' ')[2])
    // a ponte: la cima dell'arco (base - freccia - corpo) non esce sopra il riquadro
    const up = curveArc({ ...box, h: 30, curve: 50 })
    expect(base(up.d) - 10 - 0.75 * 4).toBeGreaterThanOrEqual(-1e-9)
    const top = curveArc({ ...box, h: 30, curve: -50, valign: 'top' })
    expect(base(top.d)).toBeCloseTo(0.75 * 4, 6)
  })
})
