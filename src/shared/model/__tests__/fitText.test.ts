import { describe, expect, it } from 'vitest'
import { applyFitText, fitFrame, padFromLayout } from '../fitText'
import { normalizeLayer } from '../normalize'
import { renameFieldInTemplate } from '../renameLayer'
import type { ImageLayer, Layer, Template, TextLayer } from '../template'

const frame = (fitText: ImageLayer['fitText'], extra: Partial<ImageLayer> = {}): ImageLayer =>
  normalizeLayer(
    { type: 'image', name: 'Box', x: 5, y: 50, w: 40, h: 30, fitText, ...extra },
    0
  ) as ImageLayer
const rules = normalizeLayer(
  { type: 'text', name: 'Rules', x: 8, y: 53, w: 34, h: 24, text: 'Draw two cards' },
  1
) as TextLayer

describe('frame that fits its text', () => {
  const fit = { textLayer: 'Rules', pad: [3, 3, 3, 3], grow: 'up', min: null, max: null } as const

  it('keeps the setting when the layer is read back', () => {
    expect(frame({ ...fit, pad: [3, 3, 3, 3] }).fitText?.textLayer).toBe('Rules')
  })

  it('grows from the edge that stays still', () => {
    const up = fitFrame(frame({ ...fit, pad: [3, 3, 3, 3] }), 10)
    expect(up).toEqual({ x: 5, y: 64, w: 40, h: 16 })
    const down = fitFrame(frame({ ...fit, pad: [3, 3, 3, 3], grow: 'down' }), 40)
    expect(down).toEqual({ x: 5, y: 50, w: 40, h: 46 })
    const both = fitFrame(frame({ ...fit, pad: [3, 3, 3, 3], grow: 'both' }), 4)
    expect(both.y + both.h / 2).toBeCloseTo(65)
    expect(both.h).toBe(10)
  })

  it('never gets shorter than the 9-slice corners, nor taller than the maximum', () => {
    const sliced = frame(
      { ...fit, pad: [1, 1, 1, 1] },
      { slice: { src: [0.3, 0.3, 0.3, 0.3], border: [6, 6, 6, 6] } }
    )
    expect(fitFrame(sliced, 2).h).toBe(12)
    expect(fitFrame(frame({ ...fit, pad: [1, 1, 1, 1], min: 3 }), 0).h).toBe(3)
    expect(fitFrame(frame({ ...fit, pad: [1, 1, 1, 1], max: 20 }), 50).h).toBe(20)
  })

  it('stays as saved until the text is measured', () => {
    expect(fitFrame(frame({ ...fit, pad: [3, 3, 3, 3] }), null)).toEqual({
      x: 5,
      y: 50,
      w: 40,
      h: 30
    })
  })

  it('puts the text inside the frame, minus the space around', () => {
    const layers: Layer[] = [rules, frame({ ...fit, pad: [2, 4, 2, 4] })]
    const before = applyFitText(layers, {})
    expect([...before.measure]).toEqual([rules.id])
    expect(before.layers[0]).toMatchObject({ x: 9, y: 52, w: 32, h: 26 })
    const after = applyFitText(layers, { [rules.id]: 6 })
    expect(after.layers[1]).toMatchObject({ y: 70, h: 10 })
    expect(after.layers[0]).toMatchObject({ x: 9, y: 72, w: 32, h: 6 })
  })

  it('ignores a text that is not in the same list', () => {
    const lone = frame({ ...fit, pad: [3, 3, 3, 3], textLayer: 'Other' })
    const out = applyFitText([rules, lone], {})
    expect(out.measure.size).toBe(0)
    expect(out.layers[0]).toBe(rules)
  })

  it('reads the space around from where the text is now', () => {
    expect(padFromLayout(frame(null), rules)).toEqual([3, 3, 3, 3])
  })

  it('follows the text when it is renamed', () => {
    const tpl = {
      front: [rules, frame({ ...fit, pad: [3, 3, 3, 3] })],
      back: []
    } as unknown as Template
    const out = renameFieldInTemplate(tpl, 'Rules', 'Effect')
    expect((out.front[1] as ImageLayer).fitText?.textLayer).toBe('Effect')
  })
})
