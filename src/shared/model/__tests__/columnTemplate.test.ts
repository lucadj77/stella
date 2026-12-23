import { describe, expect, it } from 'vitest'
import { columnLayers, sheetColumns } from '../columnTemplate'
import { normalizeLayer } from '../normalize'
import { templateColumns } from '../sheet'
import type { Template } from '../template'

const sheet = {
  headers: ['amount', 'name', 'art', 'cost', 'color', 'rules', 'name@en', 'name.color', 'template'],
  rows: [
    [
      '2',
      'Spada',
      'spada',
      '3',
      '#AA0000',
      'Infliggi 2 danni a una creatura che hai di fronte.',
      'Sword',
      '#000',
      ''
    ],
    ['1', 'Scudo', 'icone/scudo.png', '1', '#00AA00', 'Previeni 1 danno.', 'Shield', '', '']
  ]
}

describe('sheetColumns', () => {
  it('indovina il tipo e salta copie, proprietà, traduzioni e variante', () => {
    expect(sheetColumns(sheet, ['icone/spada.svg', 'icone/scudo.png'])).toEqual([
      { column: 'name', kind: 'text' },
      { column: 'art', kind: 'image' },
      { column: 'cost', kind: 'number' },
      { column: 'color', kind: 'color' },
      { column: 'rules', kind: 'longText' }
    ])
  })
  it('un nome da immagine con le celle vuote è un’immagine', () => {
    expect(sheetColumns({ headers: ['Immagine', 'titolo'], rows: [] })).toEqual([
      { column: 'Immagine', kind: 'image' },
      { column: 'titolo', kind: 'text' }
    ])
  })
  it('un nome senza estensione è un’immagine solo in una colonna con un nome da immagine', () => {
    const s = { headers: ['a', 'name', 'icona'], rows: [['https://x.it/a', 'spada', 'spada']] }
    expect(sheetColumns(s, ['spada.png']).map((c) => c.kind)).toEqual(['image', 'text', 'image'])
    expect(sheetColumns(s).map((c) => c.kind)).toEqual(['image', 'text', 'text'])
  })
})

describe('columnLayers', () => {
  const cols = sheetColumns(sheet, ['icone/spada.svg', 'icone/scudo.png'])
  const layers = columnLayers(cols, 63, 88, 3).map((l, i) => normalizeLayer(l, i))

  it('un livello per colonna, con il nome della colonna e dentro il margine', () => {
    expect(layers.map((l) => [l.name, l.type])).toEqual([
      ['art', 'image'],
      ['name', 'text'],
      ['cost', 'text'],
      ['color', 'shape'],
      ['rules', 'text']
    ])
    for (const l of layers) {
      expect(l.source).toEqual({ kind: 'column', column: null })
      expect(l.x).toBeGreaterThanOrEqual(3)
      expect(l.y).toBeGreaterThanOrEqual(3)
      expect(l.x + l.w).toBeLessThanOrEqual(60.01)
      expect(l.y + l.h).toBeLessThanOrEqual(85.01)
    }
  })
  it('le fasce non si sovrappongono', () => {
    const bands = layers.filter((l) => l.type !== 'image').sort((a, b) => a.y - b.y)
    for (let i = 1; i < bands.length; i++)
      expect(bands[i].y).toBeGreaterThanOrEqual(bands[i - 1].y + bands[i - 1].h)
  })
  it('il template legge proprio le colonne del foglio', () => {
    const t = { front: layers, back: [] } as unknown as Template
    // le forme con un colore per carta si aggiungono a mano: non creano colonne nuove
    expect(templateColumns(t)).toEqual(['amount', 'art', 'name', 'cost', 'rules'])
  })
})
