import { describe, expect, it } from 'vitest'
import {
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
})
