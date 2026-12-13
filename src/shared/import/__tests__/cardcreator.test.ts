import { describe, expect, it } from 'vitest'
import { normalizeTemplate } from '../../model/normalize'
import { convertCardCreatorProject, splitFont } from '../cardcreator'

// Un piccolo progetto inventato con la struttura dei file di Card Creator 2.x

const panel = (
  id: string,
  parent: string,
  type: string,
  min: string,
  max: string,
  data: Record<string, unknown> = {},
  extra: Record<string, unknown> = {}
): Record<string, unknown> => ({
  panel_id: id,
  name: '',
  enabled: true,
  rotation: 0,
  material_name: 'Blank',
  material_tint: '#000000FF',
  anchor_min: '0, 0',
  anchor_max: '1, 1',
  anchor_min_render: min,
  anchor_max_render: max,
  type,
  data,
  split_mode: 'none',
  parent_panel_id: parent,
  ...extra
})

const ROOT = '00000000-0000-0000-0000-000000000000'

const blueprint = {
  version: 2.12,
  blueprint_id: 'bp1',
  name: 'Mostro',
  layout_size: '50, 100',
  main_panel_id: 't1',
  front_layers: [
    {
      layer_id: 'l1',
      name: 'Fondo',
      panels: [
        panel(
          'bg',
          ROOT,
          'image',
          '0, 0',
          '1, 1',
          { uri: '', mask_uri: '', fit_mode: 'fit', zoom: 1, offset: '0, 0', tint: '#FF0000FF' },
          { material_name: 'Border' }
        )
      ]
    },
    {
      layer_id: 'l2',
      name: '',
      panels: [
        panel('split', ROOT, 'none', '0, 0', '1, 1'),
        panel('t1', 'split', 'text', '0, 0.8', '1, 1', {
          font_family: 'Dongle Bold',
          font_preferred_size: 50,
          line_spacing: 1,
          text_anchor: 'topleft',
          text: 'Nome',
          color: '#141414FF',
          outline_length: 1,
          outline_color: '#FFFFFF00'
        }),
        panel('img', 'split', 'image', '0, 0', '0.5, 0.8', {
          uri: '%PROJECT%/orco.png',
          mask_uri: '',
          fit_mode: 'fit',
          zoom: 1,
          offset: '0, 0',
          tint: '#FFFFFFFF'
        }),
        panel('ico', 'split', 'icon', '0.5, 0', '1, 0.8', {
          uri: 'Abstract/plain-arrow',
          color_tint: '#000000FF',
          color_background: '#00000000'
        })
      ]
    }
  ],
  back_layers: []
}

const cardset = {
  version: 2.12,
  cardset_id: 's1',
  name: 'Mostri',
  blueprint_id: 'bp1',
  hint_order_index: 1,
  cards: [
    { card_id: 'c1', amount: 2 },
    {
      card_id: 'c2',
      amount: 1,
      front_layers: [
        {
          blueprint_layer_id: 'l1',
          panels: [
            { blueprint_panel_id: 'bg', rotation: 0, type: 'image', data: { tint: '#00FF00FF' } }
          ]
        },
        {
          blueprint_layer_id: 'l2',
          panels: [
            { blueprint_panel_id: 't1', rotation: 0, type: 'text', data: { text: '<b>Troll</b>' } },
            {
              blueprint_panel_id: 'img',
              rotation: 0,
              type: 'image',
              data: { uri: '%PROJECT%/troll.png', offset: '0.1, 0.5', zoom: 1 }
            },
            { blueprint_panel_id: 'ico', enabled: false, rotation: 0 }
          ]
        }
      ]
    }
  ]
}

const convert = (): ReturnType<typeof convertCardCreatorProject> =>
  convertCardCreatorProject(
    {
      project: { name: 'Prova' },
      blueprints: [blueprint],
      cardsets: [cardset],
      variables: { variables: [] }
    },
    ['images/orco.png', 'images/troll.png']
  )

describe('Card Creator import', () => {
  it('splits font names into family, weight and italic', () => {
    expect(splitFont('Dongle Bold')).toEqual({ font: 'Dongle', weight: 700, italic: false })
    expect(splitFont('Open Sans SemiBold Italic')).toEqual({
      font: 'Open Sans',
      weight: 600,
      italic: true
    })
    expect(splitFont('Arial')).toEqual({ font: 'Arial', weight: 400, italic: false })
  })

  it('turns blueprints into templates with absolute positions (origin at the bottom)', () => {
    const r = convertCardCreatorProject({ blueprints: [blueprint], cardsets: [cardset] }, [
      'images/orco.png'
    ])
    const tpl = r.templates[0]
    expect(tpl).toMatchObject({ name: 'Mostro', width: 50, height: 100, labelField: 'text' })
    // il primo livello di Card Creator è in fondo: in Stella è l'ultimo dell'elenco
    const [second, fondo] = tpl.front!
    expect(fondo.name).toBe('Fondo')
    // immagine vuota con tinta: un rettangolo; il materiale Border aggiunge il contorno, sopra
    expect(fondo.children![0]).toMatchObject({ type: 'shape', name: 'image_border', fill: null })
    expect(fondo.children![1]).toMatchObject({ type: 'shape', fill: '#FF0000', x: 0, w: 50 })
    const [icon, image, text] = second.children!
    expect(text).toMatchObject({
      type: 'text',
      x: 0,
      y: 0,
      w: 50,
      h: 20,
      font: 'Dongle',
      weight: 700,
      align: 'left',
      valign: 'top',
      fit: 'shrink',
      size: 27.5,
      color: '#141414'
    })
    expect(image).toMatchObject({
      type: 'image',
      src: 'images/orco.png',
      x: 0,
      y: 20,
      w: 25,
      h: 80
    })
    expect(image.fit).toBe('cover')
    expect(icon).toMatchObject({ type: 'image', src: 'library/Abstract/plain-arrow', x: 25 })
    expect(r.libraryIcons).toEqual(['Abstract/plain-arrow'])
    for (const t of r.templates) normalizeTemplate(t)
  })

  it('puts only the properties changed by each card in the sheet', () => {
    const r = convert()
    expect(r.file).toMatchObject({ name: 'Prova', sets: [{ name: 'Mostri', template: 'Mostro' }] })
    const sheet = r.sheets[0]
    const cell = (row: number, h: string): string => sheet.rows[row][sheet.headers.indexOf(h)]
    expect(sheet.headers[0]).toBe('amount')
    expect(cell(0, 'amount')).toBe('2')
    expect(cell(0, 'text')).toBe('')
    expect(cell(1, 'image')).toBe('#00FF00')
    expect(cell(1, 'text')).toBe('**Troll**')
    expect(cell(1, 'image_2')).toBe('images/troll.png')
    // spostamento in frazioni del pannello, con y verso l'alto
    expect(cell(1, 'image_2.offsetX')).toBe('2.5')
    expect(cell(1, 'image_2.offsetY')).toBe('-40')
    expect(cell(1, 'icon.visible')).toBe('false')
    // lo zoom uguale a quello del blueprint non fa colonna
    expect(sheet.headers).not.toContain('image_2.zoom')
  })
})
