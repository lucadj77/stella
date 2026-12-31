import { describe, expect, it } from 'vitest'
import type { ProjectVersion } from '../../project'
import { normalizeTemplate } from '../normalize'
import {
  versionChangeCount,
  versionChangeSections,
  versionChangeText,
  versionChanges
} from '../versionChanges'

const template = (
  extra: { type: 'text'; name: string }[] = [],
  width = 63
): ReturnType<typeof normalizeTemplate> =>
  normalizeTemplate({
    name: 'card',
    width,
    labelField: 'name',
    front: [{ type: 'text', name: 'name' }, { type: 'text', name: 'cost', fontSize: 10 }, ...extra]
  })

const version = (over: Partial<ProjectVersion> & { rows?: string[][] } = {}): ProjectVersion => ({
  file: {
    formatVersion: 1,
    name: 'P',
    dataFile: 'data.xlsx',
    sets: [{ name: 'Deck', template: 'card' }],
    variables: { gold: { type: 'text', text: 'G' } },
    styles: { strong: 'bold' }
  },
  templates: [template()],
  sets: [
    {
      name: 'Deck',
      template: 'card',
      data: {
        name: 'Deck',
        headers: ['name', 'cost'],
        rows: over.rows ?? [
          ['Knight', '3'],
          ['Farmer', '1']
        ]
      }
    }
  ],
  documents: [{ name: 'Rules', text: 'Draw two cards.\n' }],
  tables: [],
  ...over
})

describe('changes since a version of the project', () => {
  it('says nothing when nothing changed', () => {
    const c = versionChanges(version(), version(), 'v1')
    expect(versionChangeCount(c)).toBe(0)
    expect(versionChangeSections(c, 'en')).toEqual([])
    expect(versionChangeText(c, 'en', 'Changes since v1')).toBe('Changes since v1\n\nNo changes.\n')
  })

  it('lists cards, templates, variables, styles and documents', () => {
    const before = version()
    const now = version({
      rows: [
        ['Farmer', '1'],
        ['Knight', '4'],
        ['Witch', '2']
      ],
      templates: [template([{ type: 'text', name: 'rules' }], 70)],
      documents: [
        { name: 'Rules', text: 'Draw three cards.\n' },
        { name: 'Sell sheet', text: 'x' }
      ]
    })
    now.file = {
      ...now.file,
      variables: { gold: { type: 'text', text: 'Gold' } },
      styles: { strong: 'bold', soft: 'italic' }
    }
    const c = versionChanges(before, now, 'v1')
    const s = Object.fromEntries(versionChangeSections(c, 'en').map((x) => [x.title, x.lines]))
    expect(s.Components).toEqual(['Deck, Knight (row 2): cost 3 → 4', 'Deck: added Witch (row 3)'])
    expect(s.Templates).toEqual(['card: size or settings; new layers rules'])
    expect(s.Variables).toEqual(['gold: changed'])
    expect(s.Styles).toEqual(['soft: new'])
    expect(s.Documents).toEqual(['Rules: changed', 'Sell sheet: new'])
    expect(versionChangeCount(c)).toBe(7)
  })

  it('takes a renamed card as one changed card', () => {
    const before = version({
      rows: [
        ['Knight', '3'],
        ['Farmer', '1']
      ]
    })
    const now = version({
      rows: [
        ['Paladin', '3'],
        ['Farmer', '1'],
        ['Witch', '9']
      ]
    })
    const c = versionChanges(before, now, 'v1')
    expect(versionChangeSections(c, 'en')[0].lines).toEqual([
      'Deck, Paladin (row 1): name Knight → Paladin',
      'Deck: added Witch (row 3)'
    ])
  })

  it('names the layers changed or removed, also on the back', () => {
    const before = version({
      templates: [
        normalizeTemplate({
          name: 'card',
          front: [{ type: 'text', name: 'name' }],
          back: [{ type: 'text', name: 'name' }]
        })
      ]
    })
    const now = version({
      templates: [
        normalizeTemplate({ name: 'card', front: [{ type: 'text', name: 'name', fontSize: 30 }] })
      ]
    })
    const c = versionChanges(before, now, 'v1')
    expect(c.templates.changed[0].layers).toEqual({
      added: [],
      removed: ['↩ name'],
      changed: ['name']
    })
    expect(versionChangeText(c, 'it', 'Cambi')).toContain(
      '- card: livelli cambiati name; livelli tolti ↩ name'
    )
  })
})
