import { describe, expect, it } from 'vitest'
import {
  PICTURES_AUTO,
  boxContents,
  contentsBlock,
  contentsText,
  contentsUnknown,
  parseContents
} from '../boxContents'
import { parseDocument, documentProblems } from '../document'
import type { LoadedSet } from '../../project'
import type { Template } from '../template'

const tpl = (name: string, over: Partial<Template> = {}): Template =>
  ({ name, width: 63, height: 88, front: [], back: [], ...over }) as unknown as Template
const set = (name: string, template: string, headers: string[], rows: string[][]): LoadedSet =>
  ({ name, template, data: { name, headers, rows } }) as unknown as LoadedSet

const templates = [
  tpl('card'),
  tpl('token', { width: 24, height: 24, kind: 'token' }),
  tpl('face', { kind: 'die' })
]
const sets = [
  set(
    'Specimens',
    'card',
    ['name', 'amount'],
    [
      ['Fox', '2'],
      ['Owl', ''],
      ['Bee', '0']
    ]
  ),
  set(
    'Florins',
    'token',
    ['value', 'amount'],
    [
      ['1', '20'],
      ['3', '8']
    ]
  ),
  set('Die', 'face', ['face'], [['a'], ['b'], ['c'], ['d'], ['e'], ['f']]),
  set('Orphans', 'missing', ['name'], [['x']])
]

describe('contents of the box', () => {
  it('counts the copies of each set and the dice of a set of faces', () => {
    const list = boxContents(sets, templates, parseContents([]).options)
    expect(list.map(contentsText)).toEqual(['3 Specimens', '28 Florins', '1 Die'])
  })

  it('reads labels, hidden sets and sizes from the block', () => {
    const { options, bad } = parseContents([
      'Specimens = Specimen cards',
      'hide: Die',
      'sizes: yes',
      'what is this'
    ])
    expect(bad).toEqual(['what is this'])
    expect(boxContents(sets, templates, options).map(contentsText)).toEqual([
      '3 Specimen cards (63 × 88 mm)',
      '28 Florins (24 × 24 mm)'
    ])
    expect(parseContents(contentsBlock(options).split('\n').slice(1, -1)).options).toEqual(options)
  })

  it('is a block of the document and reports names that are not sets', () => {
    const text = 'Intro\n\n```components\nhide: Nothing\n```\n\nAfter'
    const blocks = parseDocument(text)
    expect(blocks.map((b) => b.kind)).toEqual(['paragraph', 'components', 'paragraph'])
    const b = blocks[1]
    expect(b.kind === 'components' && contentsUnknown(sets, b.options)).toEqual(['Nothing'])
    const problems = documentProblems(text, { sets, templates })
    expect(
      problems.some(
        (p) => typeof p.message !== 'string' && p.message.key === 'docContents.unknownSet'
      )
    ).toBe(true)
  })
  it('shows a component of each set when pictures are asked', () => {
    const { options, bad } = parseContents([
      'pictures: 40',
      'picture: Deck = 2',
      'picture: Tokens = 99'
    ])
    expect(bad).toEqual([])
    expect(options.pictures).toBe(40)
    expect(parseContents(['pictures: yes']).options.pictures).toBe(PICTURES_AUTO)
    expect(parseContents(['pictures: yes', 'scale: same']).options.same).toBe(true)
    expect(parseContents(['pictures: no']).options.pictures).toBe(0)
    expect(contentsBlock({ pictures: PICTURES_AUTO, picture: { Deck: 2 } })).toBe(
      '```components\npictures: yes\npicture: Deck = 2\n```'
    )
  })
  it('gives each line the component to draw, all at one scale', () => {
    const o = { ...parseContents(['pictures: 44', 'picture: Specimens = 2']).options }
    const e = boxContents(sets, templates, o)
    // la carta, il più grande, ha il lato lungo di 44 mm; il segnalino resta in proporzione
    expect(e[0].picture).toEqual({ row: 2, width: 31.5 })
    const token = e.find((x) => x.set === 'Florins')!
    expect(token.picture!.width).toBe(12)
    // con un tabellone accanto le carte rimpiccioliscono, e un pezzo minuscolo si ferma a 5 mm
    const board = [...templates, tpl('board', { width: 600, height: 400 })]
    const more = [...sets, set('Board', 'board', ['name'], [['Board']])]
    const big = boxContents(more, board, parseContents(['pictures: 120']).options)
    expect(big.find((x) => x.set === 'Board')!.picture!.width).toBe(120)
    expect(big[0].picture!.width).toBe(12.6)
    expect(big.find((x) => x.set === 'Florins')!.picture!.width).toBe(5)
    // «scale: same»: tutte alte uguali, come se le misure vere non contassero
    const same = boxContents(
      sets,
      templates,
      parseContents(['pictures: 44', 'scale: same']).options
    )
    expect(same[0].picture!.width).toBe(31.5)
    expect(same.find((x) => x.set === 'Florins')!.picture!.width).toBe(44)
    // una riga che non c'è vale l'ultima che c'è, non lascia il set senza figura
    const far = boxContents(sets, templates, { ...o, picture: { Specimens: 99 } })
    expect(far[0].picture!.row).toBe(sets[0].data!.rows.length)
    expect(boxContents(sets, templates, parseContents([]).options)[0].picture).toBeUndefined()
  })
  it('orders the lines, narrows the block and puts text beside it', () => {
    const { options, bad } = parseContents([
      'order: Die',
      'order: Specimens',
      'width: 60%',
      'wrap: right',
      'Florins = {token|tokens} Florins'
    ])
    expect(bad).toEqual([])
    expect(options).toMatchObject({ order: ['Die', 'Specimens'], width: 0.6, wrap: 'right' })
    const e = boxContents(sets, templates, options)
    // prima i set nominati, poi gli altri com'è nel progetto
    expect(e.map((x) => x.set)).toEqual(['Die', 'Specimens', 'Florins'])
    expect(e.map((x) => x.kind)).toEqual(['die', 'card', 'token'])
    // il plurale segue il conteggio
    expect(contentsText(e[2])).toBe('28 tokens Florins')
    expect(contentsText({ ...e[2], count: 1 })).toBe('1 token Florins')
    // quello che si scrive si rilegge uguale
    expect(parseContents(contentsBlock(options).split('\n').slice(1, -1)).options).toEqual(options)
    expect(parseContents(['wrap: up', 'width: 300%']).bad).toEqual(['wrap: up', 'width: 300%'])
    expect(contentsUnknown(sets, parseContents(['order: Nope']).options)).toEqual(['Nope'])
  })
  it('lists materials that are not sets: standard ones and other', () => {
    const { options, bad } = parseContents([
      'item: 20 cube #d64541 = {red cube|red cubes}',
      'item: 4 pencil = {pencil|pencils}',
      'item: 1 other image=icons/hourglass one.png = hourglass',
      'item: 2 rocket = nope',
      'order: #2',
      'order: Florins',
      'pictures: yes'
    ])
    expect(bad).toEqual(['item: 2 rocket = nope'])
    expect(options.items).toEqual([
      { count: 20, kind: 'cube', label: '{red cube|red cubes}', color: '#d64541' },
      { count: 4, kind: 'pencil', label: '{pencil|pencils}' },
      { count: 1, kind: 'other', label: 'hourglass', image: 'icons/hourglass one.png' }
    ])
    const e = boxContents(sets, templates, options)
    // i materiali nominati nell'ordine vanno al loro posto, gli altri dopo i set
    expect(e.map((x) => x.set)).toEqual(['#2', 'Florins', 'Specimens', 'Die', '#1', '#3'])
    expect(contentsText(e[0])).toBe('4 pencils')
    expect(contentsText(e[4])).toBe('20 red cubes')
    expect(contentsText(e[5])).toBe('1 hourglass')
    // anche i materiali hanno la figura, alla stessa scala dei set
    expect(e[0].item?.kind).toBe('pencil')
    expect(e[0].picture!.width).toBeGreaterThan(0)
    expect(contentsUnknown(sets, options)).toEqual([])
    expect(contentsUnknown(sets, parseContents(['order: #4']).options)).toEqual(['#4'])
    // quello che si scrive si rilegge uguale
    expect(parseContents(contentsBlock(options).split('\n').slice(1, -1)).options).toEqual(options)
    // zero pezzi: la voce non compare
    expect(boxContents([], [], parseContents(['item: 0 meeple = meeple']).options)).toEqual([])
  })
})
