import { describe, expect, it } from 'vitest'
import { parseDocument, parseSpace, spaceBlock } from '../model/document'

// Il blocco spazio dei documenti

describe('blocco spazio', () => {
  it('legge righe e millimetri', () => {
    expect(parseSpace(['2']).height).toEqual({ lines: 2 })
    expect(parseSpace(['1,5 righe']).height).toEqual({ lines: 1.5 })
    expect(parseSpace(['height: 8mm']).height).toEqual({ mm: 8 })
    expect(parseSpace([]).height).toEqual({ lines: 1 })
    expect(parseSpace(['tanto']).bad).toEqual(['tanto'])
  })

  it('sta tra due paragrafi e si riscrive uguale', () => {
    const src = 'Primo.\n\n' + spaceBlock({ mm: 12 }) + '\n\nSecondo.'
    const blocks = parseDocument(src)
    expect(blocks.map((b) => b.kind)).toEqual(['paragraph', 'space', 'paragraph'])
    const space = blocks[1]
    if (space.kind !== 'space') throw new Error('manca lo spazio')
    expect(space.height).toEqual({ mm: 12 })
    expect(src.slice(space.from, space.to)).toBe('```space\n12mm\n```')
  })
})
