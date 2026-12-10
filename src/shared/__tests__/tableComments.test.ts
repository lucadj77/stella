import { describe, expect, it } from 'vitest'
import { parseTableSchema, schemaSource, splitComment } from '../tableSchema'

const tableFileSchema = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  const starts: number[] = []
  let at = 0
  for (const l of lines) {
    starts.push(at)
    at += l.length + 1
  }
  return parseTableSchema(lines, starts)
}

const TEXT = `# Rising Stars: 2-4 giocatori
players 2-4
color #2f6b4f // piano verde

// Il mercato
automation "Mercato"
  # si riempie dopo la presa
  on round.start
  message "Vai // non è un commento" // questo sì

area common "Centro"
# il mazzo
deck produzioni/1?side=back 0,0 count=5 name=produzioni # inline
grid mercato 50,0 3x3 cell=produzioni gap=3 snap
# fine`

describe('table comments', () => {
  it('splits inline comments outside quotes', () => {
    expect(splitComment('color #2f6b4f')).toEqual({ code: 'color #2f6b4f' })
    expect(splitComment('message "a // b" // c')).toEqual({
      code: 'message "a // b"',
      comment: 'c'
    })
    expect(splitComment('deck x 0,0 # nota')).toEqual({ code: 'deck x 0,0', comment: 'nota' })
  })
  it('parses commented lines without errors', () => {
    const s = tableFileSchema(TEXT)
    expect(s.bad).toEqual([])
    expect(s.color).toBe('#2f6b4f')
    expect(s.automations?.[0].lines).toEqual([
      'on round.start',
      'message "Vai // non è un commento"'
    ])
  })
  it('keeps comments when the editor rewrites the text', () => {
    const s = tableFileSchema(TEXT)
    const out = schemaSource(s)
    expect(out).toContain('# Rising Stars: 2-4 giocatori\nplayers 2-4')
    expect(out).toContain('color #2f6b4f // piano verde')
    expect(out).toContain(
      '// Il mercato\nautomation "Mercato"\n  # si riempie dopo la presa\n  on round.start'
    )
    expect(out).toContain('// questo sì')
    expect(out).toContain('# il mazzo\ndeck')
    expect(out).toContain('// inline')
    expect(out.trimEnd().endsWith('# fine')).toBe(true)
    // un elemento tolto: il suo commento sopra passa alla riga dopo
    s.areas[0].grids.length = 0
    const s2 = tableFileSchema(schemaSource(s))
    expect(s2.bad).toEqual([])
    expect(schemaSource(s2)).toContain('# fine')
  })
  it('keeps a comment above a line the editor writes shorter', () => {
    const s = tableFileSchema(`players 2-4
area common "Centro"
zone 0,0 40x30 "Scarti"

// Turni: sei giorni
turns first=random
round "Giorno" max=6
step "Incassa"`)
    const out = schemaSource(s)
    expect(out).toMatch(/\/\/ Turni: sei giorni\nturns/)
  })
})
