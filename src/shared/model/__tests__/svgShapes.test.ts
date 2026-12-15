import { describe, expect, it } from 'vitest'
import { normalizeLayer } from '../normalize'
import {
  explodeImage,
  MAX_SHAPES,
  parsePathData,
  parseXml,
  readSvg,
  type ExplodeResult
} from '../svgShapes'
import type { GroupLayer, ImageLayer, Layer, ShapeLayer } from '../template'

const image = (extra: Record<string, unknown> = {}): ImageLayer =>
  normalizeLayer(
    {
      type: 'image',
      name: 'stemma',
      src: 'stemma.svg',
      x: 10,
      y: 10,
      w: 20,
      h: 20,
      fit: 'contain',
      ...extra
    },
    0
  ) as ImageLayer

const opts = {
  taken: new Set<string>(['stemma', 'titolo']),
  shapeName: 'forma',
  clipName: 'ritaglio'
}

const svg = (body: string, attrs = 'viewBox="0 0 10 10"'): string =>
  `<?xml version="1.0"?><!-- prova --><svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`

const explode = (body: string, extra?: Record<string, unknown>, attrs?: string): ExplodeResult =>
  explodeImage(image(extra), svg(body, attrs), opts)

const shapes = (g: GroupLayer): ShapeLayer[] =>
  g.children.filter((c): c is ShapeLayer => c.type === 'shape')

describe('parseXml', () => {
  it('legge elementi, attributi, testo e CDATA', () => {
    const root = parseXml(
      '<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x "y">]><svg a="1" b=\'&amp;\'><style><![CDATA[.a{fill:red}]]></style><g/></svg>'
    )
    expect(root?.attrs).toEqual({ a: '1', b: '&' })
    expect(root?.children.map((c) => c.name)).toEqual(['style', 'g'])
    expect(root?.children[0].text).toBe('.a{fill:red}')
  })
})

describe('parsePathData', () => {
  it('converte comandi relativi, H/V, quadratiche e archi con flag attaccati', () => {
    const p = parsePathData('m1 1h2v2H1zM0 0q5 0 5 5a2 2 0 012 2')
    expect(p).toHaveLength(2)
    expect(p[0].closed).toBe(true)
    expect(p[0].segs.map((s) => s.p)).toEqual([
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 }
    ])
    expect(p[1].segs[0].c).toBe('C')
    const end = p[1].segs[p[1].segs.length - 1].p
    expect(end.x).toBeCloseTo(7)
    expect(end.y).toBeCloseTo(7)
  })
})

describe('explodeImage', () => {
  it('ogni forma diventa un livello al suo posto, quella in cima per prima', () => {
    const r = explode(
      '<rect width="10" height="10" fill="#ff0000"/><circle id="sole" cx="5" cy="5" r="2.5" fill="blue"/>'
    )
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.group.name).toBe('stemma')
    expect(r.group.clip).toBe(false)
    const [sun, square] = shapes(r.group)
    expect(sun.name).toBe('sole')
    expect(sun.fill).toBe('#0000FF')
    expect(sun.x).toBeCloseTo(15)
    expect(sun.w).toBeCloseTo(10)
    expect(square.name).toBe('forma')
    expect(square.fill).toBe('#FF0000')
    expect(
      [square.x, square.y, square.w, square.h].map((n) => Math.round(n * 1000) / 1000)
    ).toEqual([10, 10, 20, 20])
    expect(square.path).toContain('M0,0')
  })

  it('i nomi non ripetono quelli del template', () => {
    const r = explodeImage(
      image(),
      svg('<rect id="titolo" width="5" height="5"/><rect width="5" height="5"/>'),
      opts
    )
    if (!r.ok) throw new Error(r.reason)
    expect(
      shapes(r.group)
        .map((s) => s.name)
        .sort()
    ).toEqual(['forma', 'titolo_2'])
  })

  it('stili da classi, attributo style, ereditati dai gruppi e currentColor', () => {
    const r = explode(
      '<style>.a { fill: #00ff00 } #b{fill:#123456}</style><g fill="#ff0000" color="#abcdef"><rect class="a" width="1" height="1"/><rect id="b" class="a" width="1" height="1"/><rect style="fill:currentColor" width="1" height="1"/><rect width="1" height="1"/></g>'
    )
    if (!r.ok) throw new Error(r.reason)
    expect(shapes(r.group).map((s) => s.fill)).toEqual(['#FF0000', '#ABCDEF', '#123456', '#00FF00'])
  })

  it('il contorno segue la scala e il riquadro diventa quadrato', () => {
    const r = explode(
      '<line x1="0" y1="5" x2="10" y2="5" stroke="black" stroke-width="1" stroke-dasharray="3 2"/>'
    )
    if (!r.ok) throw new Error(r.reason)
    const [line] = shapes(r.group)
    expect(line.fill).toBeNull()
    expect(line.stroke).toEqual({ color: '#000000', width: 2, dash: 'dashed' })
    expect(line.w).toBeCloseTo(line.h)
  })

  it('opacità e trasparenze del riempimento', () => {
    const r = explode(
      '<g opacity="0.5"><rect width="2" height="2" fill="red" fill-opacity="0.5"/></g>'
    )
    if (!r.ok) throw new Error(r.reason)
    const [s] = shapes(r.group)
    expect(s.opacity).toBe(0.5)
    expect(s.fill).toBe('#FF000080')
  })

  it('le trasformazioni finiscono nelle coordinate', () => {
    const r = explode('<g transform="translate(5 0) scale(0.5)"><rect width="10" height="10"/></g>')
    if (!r.ok) throw new Error(r.reason)
    const [s] = shapes(r.group)
    expect([s.x, s.y, s.w, s.h].map((n) => Math.round(n * 1000) / 1000)).toEqual([20, 10, 10, 10])
  })

  it('sfumature al colore medio, con un avviso', () => {
    const r = explode(
      '<defs><linearGradient id="g"><stop offset="0" stop-color="#000000"/><stop offset="1" style="stop-color:#ffffff"/></linearGradient></defs><rect width="10" height="10" fill="url(#g)"/>'
    )
    if (!r.ok) throw new Error(r.reason)
    expect(shapes(r.group)[0].fill).toBe('#808080')
    expect(r.warnings).toContain('gradient')
  })

  it('evenodd: il buco gira nel verso opposto', () => {
    const r = explode('<path fill-rule="evenodd" d="M0 0H10V10H0Z M2 2H8V8H2Z"/>')
    if (!r.ok) throw new Error(r.reason)
    const d = shapes(r.group)[0].path
    // il secondo quadrato, il buco, va ora al contrario del contorno
    expect(d).toBe('M0,0 L1,0 L1,1 L0,1 Z M0.2,0.8 L0.8,0.8 L0.8,0.2 L0.2,0.2 Z')
  })

  it('un ritaglio semplice diventa un gruppo ritagliato; quello che copre tutto si ignora', () => {
    const r = explode(
      '<defs><clipPath id="c"><circle cx="5" cy="5" r="3"/></clipPath><clipPath id="all"><rect width="10" height="10"/></clipPath></defs><g clip-path="url(#all)"><rect width="10" height="10" fill="red" clip-path="url(#c)"/><rect width="4" height="4"/></g>'
    )
    if (!r.ok) throw new Error(r.reason)
    expect(r.group.children.map((c) => c.type)).toEqual(['shape', 'group'])
    const g = r.group.children[1] as GroupLayer
    expect(g.clip).toBe(true)
    expect(g.children.map((c) => c.name)).toEqual(['forma', 'ritaglio'])
  })

  it('una maschera bianca vale come ritaglio, le altre no', () => {
    const ok = explode(
      '<mask id="m"><rect width="5" height="5" fill="white"/></mask><rect width="10" height="10" mask="url(#m)"/>'
    )
    expect(ok.ok).toBe(true)
    const no = explode(
      '<mask id="m"><rect width="5" height="5" fill="#888"/></mask><rect width="10" height="10" mask="url(#m)"/>'
    )
    expect(no).toEqual({ ok: false, reason: 'mask' })
  })

  it('riempi: quello che esce dal riquadro si ritaglia', () => {
    const r = explode('<rect width="20" height="10"/>', { fit: 'cover' }, 'viewBox="0 0 20 10"')
    if (!r.ok) throw new Error(r.reason)
    expect(r.group.clip).toBe(true)
    const mask = r.group.children[r.group.children.length - 1] as ShapeLayer
    expect([mask.shape, mask.x, mask.y, mask.w, mask.h]).toEqual(['rect', 10, 10, 20, 20])
    expect([r.group.x, r.group.w]).toEqual([10, 20])
  })

  it('ribaltamento, rotazione e tinta del livello', () => {
    const r = explode('<rect width="5" height="10" fill="red"/>', {
      flipH: true,
      tint: '#00FF00',
      rotation: 90
    })
    if (!r.ok) throw new Error(r.reason)
    const [s] = shapes(r.group)
    expect(s.fill).toBe('#00FF00')
    // ribaltata va a destra (x 20-30), ruotata di 90° intorno al centro (20,20) va in basso
    expect(Math.round(s.x)).toBe(10)
    expect(Math.round(s.y)).toBe(20)
    expect(Math.round(s.w)).toBe(20)
    expect(Math.round(s.h)).toBe(10)
  })

  it('use e simboli senza viewBox', () => {
    const r = explode(
      '<defs><path id="p" d="M0 0H2V2Z"/></defs><use href="#p" x="3"/><use xlink:href="#p" y="3"/>'
    )
    if (!r.ok) throw new Error(r.reason)
    expect(shapes(r.group)).toHaveLength(2)
  })

  it('rifiuta testi, immagini, filtri, motivi e troppe forme', () => {
    expect(explode('<text>ciao</text>')).toEqual({ ok: false, reason: 'text' })
    expect(explode('<image href="a.png"/>')).toEqual({ ok: false, reason: 'raster' })
    expect(explode('<rect width="1" height="1" filter="url(#f)"/>')).toEqual({
      ok: false,
      reason: 'filter'
    })
    expect(explode('<pattern id="p"/><rect width="1" height="1" fill="url(#p)"/>')).toEqual({
      ok: false,
      reason: 'pattern'
    })
    const many = '<rect width="1" height="1"/>'.repeat(MAX_SHAPES + 1)
    expect(explode(many)).toEqual({ ok: false, reason: 'tooMany', count: MAX_SHAPES + 1 })
    expect(explode('<rect width="1" height="1" fill="none"/>')).toEqual({
      ok: false,
      reason: 'empty'
    })
    expect(explodeImage(image({ src: '{stemma}' }), svg('<rect/>'), opts)).toEqual({
      ok: false,
      reason: 'field'
    })
    expect(explodeImage(image({ fit: 'tile' }), svg('<rect/>'), opts)).toEqual({
      ok: false,
      reason: 'tile'
    })
    expect(explode('<rect width="1" height="1"', {})).toEqual({ ok: false, reason: 'invalid' })
  })

  it('un tracciato con pezzi staccati diventa una forma per pezzo, con i suoi buchi', () => {
    const d = readSvg(
      '<svg viewBox="0 0 40 10"><path id="a" d="M0 0h10v10h-10z M20 0h10v10h-10z M2 2v6h6v-6z M32 2l4 4"/></svg>'
    )
    if ('refused' in d) throw new Error(d.refused)
    expect(d.items.map((i) => i.paths.length)).toEqual([2, 1, 1])
    expect(d.items.map((i) => i.id)).toEqual(['a', 'a-2', 'a-3'])
  })

  it('la misura naturale viene da width/height con il viewBox adattato', () => {
    const d = readSvg(
      '<svg width="20" height="10" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>'
    )
    if ('refused' in d) throw new Error(d.refused)
    expect(d.size).toEqual({ w: 20, h: 10 })
    // meet al centro: scala 1, spostato di 5
    expect(d.toNatural).toEqual([1, 0, 0, 1, 5, 0])
  })

  it('il gruppo tiene id, nome ed effetti del livello', () => {
    const l = image({ opacity: 0.4, shadow: { color: '#000000', x: 1, y: 1, blur: 1 } })
    const r = explodeImage(l, svg('<rect width="10" height="10"/>'), opts)
    if (!r.ok) throw new Error(r.reason)
    const g: Layer = r.group
    expect(g.id).toBe(l.id)
    expect(g.opacity).toBe(0.4)
    expect(g.shadow).toEqual(l.shadow)
  })
})
