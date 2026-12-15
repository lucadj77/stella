import { describe, expect, it } from 'vitest'
import { bindCard } from '../bind'
import {
  groupTexts,
  groupToIcon,
  iconCall,
  iconImageLayer,
  iconArguments,
  iconLayersOf,
  iconTemplate,
  isLayeredIcon,
  splitCall,
  starterIcon
} from '../iconLayers'
import type { GroupLayer, ImageLayer, TextLayer, ShapeLayer } from '../template'
import { normalizeLayer } from '../normalize'
import type { Variable } from '../variables'

describe('icone composte', () => {
  const icon = starterIcon()
  const v: Variable = { type: 'image', src: '', layers: icon, params: ['n'] }

  it('parte da un cerchio con il numero', () => {
    const [text, circle] = iconTemplate('costo', icon).front as [TextLayer, ShapeLayer]
    expect(text.type).toBe('text')
    expect(text.name).toBe('n')
    expect(circle.shape).toBe('ellipse')
    expect(circle.fill).toBe('#B07A1E')
    expect(isLayeredIcon(v)).toBe(true)
    expect(isLayeredIcon({ type: 'image', src: 'spada' })).toBe(false)
  })

  it('legge gli argomenti per nome o in ordine', () => {
    expect(iconArguments(v, '3')).toEqual({ n: '3' })
    expect(iconArguments(v, 'n=5')).toEqual({ n: '5' })
    expect(iconArguments(v, undefined, () => 'x')).toEqual({ n: 'x' })
    expect(splitCall('costo:n=3')).toEqual({ name: 'costo', rest: 'n=3' })
    expect(splitCall('costo')).toEqual({ name: 'costo' })
  })

  it('il parametro arriva al livello con il suo nome', () => {
    const bound = bindCard(iconTemplate('costo', icon), { fields: { n: '7' }, amount: 1 })
    expect((bound.template.front[0] as TextLayer).text).toBe('7')
  })

  it("torna com'era dopo l'editor", () => {
    const t = iconTemplate('costo', icon)
    expect(iconTemplate('costo', iconLayersOf(t)).front.map((l) => l.name)).toEqual(['n', 'sfondo'])
  })

  it("un gruppo diventa un'icona e un livello immagine", () => {
    const g = normalizeLayer(
      {
        type: 'group',
        name: 'costo',
        x: 10,
        y: 20,
        w: 8,
        h: 8,
        children: [
          { type: 'text', name: 'n', text: '2', x: 10, y: 20, w: 8, h: 8 },
          { type: 'shape', shape: 'ellipse', name: 'tondo', x: 10, y: 20, w: 8, h: 8 }
        ]
      },
      0
    ) as GroupLayer
    expect(groupTexts(g)).toEqual([{ name: 'n', text: '{n}' }])
    const icon = groupToIcon(g, ['n'])
    expect(icon.width).toBe(8)
    const front = iconTemplate('costo', icon).front
    const inner = (front[0] as GroupLayer).children
    expect(inner[0].x).toBe(0)
    expect(inner[0].source).toEqual({ kind: 'column', column: null })
    const img = iconImageLayer(g, iconCall('moneta', [{ name: 'n', value: '2' }]))
    expect(img.type).toBe('image')
    expect((img as ImageLayer).src).toBe('moneta:n=2')
    expect(img.id).toBe(g.id)
    const variables = { moneta: { type: 'image' as const, src: '', layers: icon, params: ['n'] } }
    const t = { ...iconTemplate('carta', { width: 63, height: 88, layers: [] }), front: [img] }
    const bound = bindCard(t, { fields: {}, amount: 1 }, { variables, assets: [] })
    expect((bound.template.front[0] as ImageLayer).src).toBe('moneta:n=2')
    expect(bound.problems).toEqual([])
    expect(iconCall('x', [{ name: 'a', value: 'b c' }])).toBe('x:a="b c"')
  })
})

describe('icone composte richiamate con i parametri', () => {
  it("nell'editor i livelli che non sono parametri sono fissi", () => {
    const tpl = iconTemplate(
      'm',
      {
        width: 10,
        height: 10,
        layers: [
          { type: 'text', name: 'valore', text: '1' },
          { type: 'shape', name: 'disco', shape: 'ellipse' }
        ]
      },
      ['valore']
    )
    expect(tpl.front.map((l) => l.source.kind)).toEqual(['column', 'fixed'])
  })
})
