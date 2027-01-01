import { describe, expect, it } from 'vitest'
import {
  artName,
  artTemplate,
  fitArt,
  netLines,
  netOf,
  netSize,
  onPanel,
  panelText,
  seedLayers,
  STOCK_LAYER,
  type ArtPiece
} from '../boxArt'
import { newBoxSpec } from '../boxSpec'
import { denormalizeTemplate, normalizeTemplate } from '../normalize'

const piece = (name: string, w: number, h: number): ArtPiece => ({
  piece: name,
  width: w,
  height: h,
  cut: `M0 0H${w}V${h}H0Z`,
  folds: [],
  panels: [
    { id: `${name}.a`, rect: { x: 10, y: 10, w: 40, h: 60 }, base: 0 },
    { id: `${name}.b`, rect: { x: 50, y: 10, w: 20, h: 60 }, base: 90 }
  ]
})

describe('box artwork as a template', () => {
  it('lays the pieces side by side in one template', () => {
    const net = netOf([piece('lid', 100, 80), piece('base', 90, 70)], 'Box')
    expect(net.pieces.map((p) => p.x)).toEqual([0, 110])
    expect(netSize(net)).toEqual({ width: 200, height: 80 })
    // i lati del secondo pezzo sono nelle coordinate del template
    expect(net.pieces[1].panels[0].x).toBe(120)
  })

  it('puts the card stock under every layer and keeps the net in the file', () => {
    const pieces = [piece('tuck', 100, 80)]
    const tpl = artTemplate('Box', pieces, 'Box', '#ffeecc', [
      panelText('title', 'Hello', { x: 10, y: 10, w: 40, h: 60 }, 0, '#000000')
    ])
    expect(tpl.front.map((l) => l.name)).toEqual(['title', STOCK_LAYER])
    expect(tpl.net?.box).toBe('Box')
    const again = normalizeTemplate(JSON.parse(JSON.stringify(denormalizeTemplate(tpl))))
    expect(again.net?.pieces[0].panels.length).toBe(2)
  })

  it('turns a layer the way its side is read', () => {
    const flat = onPanel({ x: 50, y: 10, w: 20, h: 60 }, 90)
    expect([flat.w, flat.h, flat.rotation]).toEqual([60, 20, 90])
    // il centro resta quello del lato
    expect([flat.x + flat.w / 2, flat.y + flat.h / 2]).toEqual([60, 40])
  })

  it('moves a layer with its side when the box changes', () => {
    const tpl = artTemplate('Box', [piece('tuck', 100, 80)], 'Box', '', [
      panelText('on b', 'x', { x: 50, y: 10, w: 20, h: 60 }, 0, '#000000')
    ])
    const wider: ArtPiece = {
      ...piece('tuck', 130, 80),
      panels: [
        { id: 'tuck.a', rect: { x: 10, y: 10, w: 70, h: 60 }, base: 0 },
        { id: 'tuck.b', rect: { x: 80, y: 10, w: 20, h: 60 }, base: 90 }
      ]
    }
    const fitted = fitArt(tpl, [wider], 'Box')
    expect(fitted.width).toBe(130)
    expect(fitted.front.find((l) => l.name === 'on b')?.x).toBe(80)
    const stock = fitted.front.find((l) => l.name === STOCK_LAYER)
    expect([stock?.w, stock?.h]).toEqual([130, 80])
  })

  it('starts from what the sides carried before', () => {
    const spec = {
      ...newBoxSpec(['Cards']),
      sides: { 'tuck.a': { title: 'Side', subtitle: 'Under' } }
    }
    const net = netOf([piece('tuck', 100, 80)], 'Box')
    const layers = seedLayers(spec, net, {
      firstSet: 'Cards',
      firstHasBack: false,
      title: 'T',
      note: ''
    })
    expect(layers.map((l) => l.name)).toContain('tuck.a title')
    expect(layers.map((l) => l.name)).toContain('tuck.a subtitle')
  })

  it('names the template after the box, without taking a name in use', () => {
    expect(artName('Deck box', ['Cards'])).toBe('Deck box')
    expect(artName('Cards', ['Cards'])).not.toBe('Cards')
  })

  it('offers the folds and the straight cuts as lines to snap to', () => {
    const net = netOf(
      [
        {
          ...piece('tuck', 100, 80),
          cut: 'M0 0H100V80h-40l-10 -5H0Z',
          folds: [
            [30, 0, 30, 80],
            [0, 40, 100, 40]
          ]
        }
      ],
      'Box'
    )
    const lines = netLines(net)
    expect(lines.x).toEqual([0, 30, 100])
    // il tratto obliquo della linguetta non aggancia
    expect(lines.y).toEqual([0, 40, 75, 80])
  })
})
