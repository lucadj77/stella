import { describe, expect, it } from 'vitest'
import { parseBevel, parseValue } from '../bind'
import { parseSlice, sliceCells, sliceText } from '../slice'
import { badFeatures, featureSettings, featureStyle } from '../fontFeatures'
import { parseAttrs, serializeAttrs } from '../markup'
import { BLEND_MODES } from '../template'

describe('layer effects', () => {
  it('reads a bevel written in a cell', () => {
    expect(parseBevel('0.6/120/0.6')).toEqual({ size: 0.6, angle: 120, strength: 0.6 })
    expect(parseBevel('1')).toEqual({ size: 1, angle: 120, strength: 0.6 })
    expect(parseBevel('1,5/45/2')).toEqual({ size: 1.5, angle: 45, strength: 1 })
    expect(parseBevel('0')).toBeUndefined()
    expect(parseBevel('big')).toBeUndefined()
  })
  it('lets a column change the inner shadow and the bevel', () => {
    expect(parseValue('innerShadow', null, 'black/0.8/0/0')).toEqual({
      color: 'black',
      blur: 0.8,
      dx: 0,
      dy: 0
    })
    expect(parseValue('bevel', null, '0.5/90')).toEqual({ size: 0.5, angle: 90, strength: 0.6 })
  })
  it('offers all the CSS blend modes', () => {
    expect(BLEND_MODES).toHaveLength(16)
    expect(BLEND_MODES).toContain('soft-light')
  })
})

describe('OpenType features', () => {
  it('turns the text of a layer into font-feature-settings', () => {
    expect(featureSettings('lnum smcp')).toBe('"lnum" 1, "smcp" 1')
    expect(featureSettings('-liga, ss02=2')).toBe('"liga" 0, "ss02" 2')
    expect(featureSettings('')).toBeUndefined()
    expect(badFeatures('lnum numbers')).toEqual(['numbers'])
  })
  it('turns small caps into font-variant-caps, simulated when the font lacks them', () => {
    expect(featureStyle('lnum smcp')).toEqual({
      fontFeatureSettings: '"lnum" 1',
      fontVariantCaps: 'small-caps'
    })
    expect(featureStyle('c2sc smcp')).toEqual({ fontVariantCaps: 'all-small-caps' })
    expect(featureStyle('c2sc')).toEqual({ fontFeatureSettings: '"c2sc" 1' })
  })
  it('is an attribute of the markup', () => {
    const { attrs, problems } = parseAttrs('features=lnum,smcp')
    expect(problems).toEqual([])
    expect(attrs.features).toBe('lnum,smcp')
    expect(serializeAttrs(attrs)).toBe('features=lnum,smcp')
    expect(parseAttrs('features=numbers').problems).toHaveLength(1)
  })
})

describe('9-slice frames', () => {
  it('reads and writes the cell text', () => {
    expect(parseSlice('30 / 6')).toEqual({ src: [0.3, 0.3, 0.3, 0.3], border: [6, 6, 6, 6] })
    expect(parseSlice('25 30 / 5 8')).toEqual({ src: [0.25, 0.3, 0.25, 0.3], border: [5, 8, 5, 8] })
    expect(sliceText(parseSlice('10 20 30 40 / 1 2 3 4'))).toBe('10 20 30 40 / 1 2 3 4')
    expect(sliceText(parseSlice('25 30 / 5 8'))).toBe('25 30 / 5 8')
    expect(parseSlice('none')).toBeNull()
    expect(parseSlice('60 / 5')).toBeUndefined()
    expect(parseSlice('30')).toBeUndefined()
  })
  it('keeps the corners and stretches the rest', () => {
    const cells = sliceCells(
      { x: 0, y: 0, w: 60, h: 30 },
      { x: 0, y: 0, w: 100, h: 100 },
      { src: [0.2, 0.2, 0.2, 0.2], border: [5, 5, 5, 5] }
    )
    expect(cells).toHaveLength(9)
    expect(cells[0]).toEqual({ dst: { x: 0, y: 0, w: 5, h: 5 }, src: { x: 0, y: 0, w: 20, h: 20 } })
    expect(cells[4].dst).toEqual({ x: 5, y: 5, w: 50, h: 20 })
    expect(cells[8].src).toEqual({ x: 80, y: 80, w: 20, h: 20 })
  })
  it('shrinks the edges when the layer is too small', () => {
    const cells = sliceCells(
      { x: 0, y: 0, w: 8, h: 8 },
      { x: 0, y: 0, w: 10, h: 10 },
      { src: [0.5, 0.5, 0.5, 0.5], border: [5, 5, 5, 5] }
    )
    expect(cells.map((c) => c.dst.w)).toEqual([4, 4, 4, 4])
  })
})
