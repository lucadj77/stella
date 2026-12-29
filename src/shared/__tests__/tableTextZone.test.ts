import { describe, expect, it } from 'vitest'
import { parseTableSchema, schemaSource } from '../tableSchema'
import { setupLine } from '../model/setup'

const parse = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  let at = 0
  const starts = lines.map((l) => {
    const s = at
    at += l.length + 1
    return s
  })
  return parseTableSchema(lines, starts)
}

describe('table texts and off-table zones', () => {
  it('reads size, bold, italic and visible on a text, and writes them back', () => {
    const s = parse('text 0,0 width=80 size=200% bold italic visible "Mercato"')
    const it0 = s.areas[0].setup.items[0]
    expect(it0).toMatchObject({ kind: 'text', size: 2, bold: true, italic: true, visible: true })
    expect(setupLine(it0)).toBe('text 0,0 width=80 size=200% bold italic visible "Mercato"')
  })
  it('reads hidden on a zone as off the table, not as a leftover', () => {
    const s = parse('zone 0,0 60x40 hidden name=scarti "Scarti"')
    const z = s.areas[0].setup.items[0]
    expect(z).toMatchObject({ kind: 'zone', offTable: true, name: 'scarti' })
    expect(s.areas[0].extras[0]?.toBox).toBeFalsy()
    expect(schemaSource(s)).toContain('zone 0,0 60x40 hidden name=scarti "Scarti"')
  })
  it('keeps hidden on a deck as leftover', () => {
    const s = parse('deck Reperti/1 0,0 hidden')
    expect(s.areas[0].extras[0]?.toBox).toBe(true)
  })
})
