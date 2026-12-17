import { describe, expect, it } from 'vitest'
import { noteLines, noteSource } from '../noteLines'

describe('noteLines', () => {
  it('reads the kind of every line', () => {
    const lines = noteLines('# Title\n## Sub\n> quote\n- a\n* b\n1. one\n2) two\n---\ntext\n')
    expect(lines.map((l) => l.kind)).toEqual([
      'h1',
      'h2',
      'note',
      'bullet',
      'bullet',
      'number',
      'number',
      'rule',
      'p'
    ])
    expect(lines[0].body).toBe('Title')
    expect(lines[5].body).toBe('one')
  })

  it('keeps paragraph attributes apart, not variables', () => {
    expect(noteLines('{.flavor center} # Hi')[0]).toMatchObject({
      kind: 'h1',
      attrs: '.flavor center',
      body: 'Hi'
    })
    expect(noteLines('{coin} gold')[0]).toMatchObject({ kind: 'p', body: '{coin} gold' })
  })

  it('keeps tables, comments and continued lines as fixed blocks', () => {
    const src = 'a\n| x | y |\n|---|---|\n| 1 | 2 |\n<!-- one\ntwo -->\nb \\\nc\nd'
    const lines = noteLines(src)
    expect(lines.map((l) => l.kind)).toEqual(['p', 'raw', 'raw', 'raw', 'p'])
    expect(lines[1].src).toBe('| x | y |\n|---|---|\n| 1 | 2 |')
  })

  it('writes the lines back, renumbering lists', () => {
    expect(
      noteSource([
        { kind: 'h1', body: 'T', src: '' },
        { kind: 'number', body: 'a', src: '' },
        { kind: 'number', body: 'b', src: '' },
        { kind: 'p', body: '', src: '' },
        { kind: 'bullet', body: 'c', attrs: '.x', src: '' },
        { kind: 'raw', body: '', src: '| t |' }
      ])
    ).toBe('# T\n1. a\n2. b\n\n{.x} - c\n| t |')
  })

  it('round-trips a note read and written as raw lines', () => {
    const src = '# Title\n\n* one\n3. x\n{.big} text **b**\n| a |\n'
    const back = noteSource(noteLines(src).map((l) => ({ kind: 'raw', body: '', src: l.src })))
    expect(back + '\n').toBe(src)
  })
})
