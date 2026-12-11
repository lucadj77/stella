import { describe, expect, it } from 'vitest'
import { changeLines, changesMarkdown, diffData, type PlaytestData } from '../playtestData'

const before: PlaytestData = {
  Artigiani: {
    headers: ['nome', 'costo', 'punti'],
    rows: [
      ['Fabbro', '3', '2'],
      ['Sarta', '2', '1'],
      ['Vetraio', '2', '1']
    ],
    names: ['Fabbro', 'Sarta', 'Vetraio']
  },
  Eventi: { headers: ['nome'], rows: [['Fiera']], names: ['Fiera'] }
}

describe('data changes between games', () => {
  it('finds changed, added and removed rows, also when rows moved', () => {
    const after: PlaytestData = {
      Artigiani: {
        headers: ['nome', 'costo', 'punti'],
        rows: [
          ['Sarta', '2', '1'],
          ['Fabbro', '4', '2'],
          ['Liutaio', '3', '3']
        ],
        names: ['Sarta', 'Fabbro', 'Liutaio']
      },
      Maestri: { headers: ['nome'], rows: [['Doge']], names: ['Doge'] }
    }
    const d = diffData(before, after, '2026-12-11 20.00 Bottega')
    expect(d.sets).toEqual({ added: ['Maestri'], removed: ['Eventi'] })
    expect(changeLines(d, 'it')).toEqual([
      'Set nuovo: Maestri.',
      'Set non più usato: Eventi.',
      'Artigiani, Fabbro (riga 2): costo 3 → 4',
      'Artigiani: aggiunta Liutaio (riga 3)',
      'Artigiani: tolta Vetraio'
    ])
    const md = changesMarkdown(d, 'en').join('\n')
    expect(md).toContain('## Data changes since the previous game')
    expect(md).toContain('- Artigiani, Fabbro (row 2): costo 3 → 4')
  })

  it('says so when nothing changed', () => {
    const d = diffData(before, before, 'x')
    expect(d.changes).toEqual([])
    expect(changesMarkdown(d, 'it').join('\n')).toContain('Nessun cambio')
  })
})
