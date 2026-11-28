import { describe, expect, it } from 'vitest'
import { svgLength, svgNaturalSize } from '../render/imageSize'

describe('misura naturale degli SVG', () => {
  it('legge le unità CSS', () => {
    expect(svgLength('24')).toBe(24)
    expect(svgLength('16px')).toBe(16)
    expect(svgLength('1em')).toBe(16)
    expect(svgLength('12pt')).toBe(16)
    expect(svgLength('25.4mm')).toBeCloseTo(96)
    expect(svgLength('1in')).toBe(96)
  })

  it('scarta misure relative o non valide', () => {
    expect(svgLength('100%')).toBeNull()
    expect(svgLength('auto')).toBeNull()
    expect(svgLength('0')).toBeNull()
    expect(svgLength('')).toBeNull()
    expect(svgLength(null)).toBeNull()
  })

  it("un'icona Iconify con width=1em misura 16 px, non 1", () => {
    expect(svgNaturalSize('1em', '1em', '0 0 24 24')).toEqual({ w: 16, h: 16 })
  })

  it('senza misure valide usa il viewBox', () => {
    expect(svgNaturalSize(null, null, '0 0 24 24')).toEqual({ w: 24, h: 24 })
    expect(svgNaturalSize('100%', '100%', '0 0 30 20')).toEqual({ w: 30, h: 20 })
    expect(svgNaturalSize(null, null, null)).toBeNull()
  })

  it('con una sola misura segue le proporzioni del viewBox', () => {
    expect(svgNaturalSize('48', null, '0 0 24 12')).toEqual({ w: 48, h: 24 })
    expect(svgNaturalSize(null, '1em', '0 0 32 16')).toEqual({ w: 32, h: 16 })
  })
})
