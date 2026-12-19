import { describe, expect, it } from 'vitest'
import { curveArc } from '../curve'
import { arcPoint, curvePieces, richCurve } from '../curvePieces'

describe('testo curvo con il markup', () => {
  it('riconosce il testo con stili o icone', () => {
    expect(richCurve('Grande festa')).toBe(false)
    expect(richCurve('**Grande** festa')).toBe(true)
    expect(richCurve('{sole} festa')).toBe(true)
  })

  it('divide la riga in lettere e icone, con gli stili attorno', () => {
    const p = curvePieces('{sole} **ab**', 'upper')
    expect(p.map((x) => x.ref)).toEqual([true, false, false, false])
    expect(p[2].node).toMatchObject({ t: 'span', children: [{ t: 'text', text: 'A' }] })
  })

  it('mette le maiuscole a inizio parola con capitalize', () => {
    const text = curvePieces('una festa', 'capitalize')
      .map((x) => (x.node.t === 'text' ? x.node.text : ''))
      .join('')
    expect(text).toBe('Una Festa')
  })

  it('i punti stanno sullo stesso arco di curveArc', () => {
    const a = curveArc({ x: 0, y: 0, w: 40, h: 20, curve: 60, size: 4, valign: 'middle' })
    const o = { x: 0, w: 40, base: a.base, sag: a.sag }
    const left = arcPoint(o, -a.length / 2)
    const right = arcPoint(o, a.length / 2)
    const top = arcPoint(o, 0)
    expect(left.x).toBeCloseTo(0, 3)
    expect(left.y).toBeCloseTo(a.base, 3)
    expect(right.x).toBeCloseTo(40, 3)
    expect(top.y).toBeCloseTo(a.base - a.sag, 3)
    expect(left.angle).toBeLessThan(0)
    expect(right.angle).toBeGreaterThan(0)
  })

  it('a coppa la riga gira dall’altra parte', () => {
    const a = curveArc({ x: 0, y: 0, w: 40, h: 20, curve: -60, size: 4, valign: 'middle' })
    const o = { x: 0, w: 40, base: a.base, sag: a.sag }
    expect(arcPoint(o, 0).y).toBeCloseTo(a.base - a.sag, 3)
    expect(arcPoint(o, -a.length / 2).angle).toBeGreaterThan(0)
  })
})
