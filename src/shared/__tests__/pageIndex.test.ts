import { describe, expect, it } from 'vitest'
import {
  DEFAULT_INDEX,
  indexBlock,
  indexEntries,
  type IndexOptions,
  pageEntries,
  parseIndexOptions,
  resolvePageRefs,
  usesPageIndex
} from '../model/pageIndex'
import { normalizeTemplate } from '../model/normalize'
import { parseDocument } from '../model/document'

// Indice e rimandi di un documento avanzato

const page = normalizeTemplate({
  name: 'Pagina',
  kind: 'page',
  width: 210,
  height: 297,
  labelField: 'title',
  front: [
    { type: 'text', name: 'title', text: '' },
    { type: 'text', name: 'text', text: '', blocks: true }
  ],
  back: []
})

const sheet = {
  headers: ['template', 'title', 'text'],
  rows: [
    ['Copertina', 'Regolamento', ''],
    ['', 'Indice', '```index\n```'],
    ['', 'Panoramica', '# Il turno\n\nTesto.\n\n## Le fasi\n\n### Troppo piccolo'],
    ['', '**Fine** partita', 'Vedi pagina {page:il  TURNO}.']
  ]
}

describe('indice delle pagine', () => {
  it('raccoglie i titoli delle pagine e tutti i titoli del testo avanzato', () => {
    expect(pageEntries(sheet, page)).toEqual([
      { level: 0, text: 'Regolamento', page: 1 },
      { level: 0, text: 'Indice', page: 2 },
      { level: 0, text: 'Panoramica', page: 3 },
      { level: 1, text: 'Il turno', page: 3 },
      { level: 2, text: 'Le fasi', page: 3 },
      { level: 3, text: 'Troppo piccolo', page: 3 },
      { level: 0, text: 'Fine partita', page: 4 }
    ])
  })

  it('elenca le pagine dopo la sua, fino al livello di # scelto', () => {
    const all = pageEntries(sheet, page)
    const shown = (o: Partial<IndexOptions>, at = 2): [string, number][] =>
      indexEntries(all, { ...DEFAULT_INDEX, ...o }, at).map((e) => [e.text, e.depth])
    expect(shown({ headings: 1 })).toEqual([
      ['Panoramica', 1],
      ['Il turno', 2],
      ['Fine partita', 1]
    ])
    expect(shown({ headings: 0, from: 1, to: 3 }).map(([, d]) => d)).toEqual([1, 1, 1])
    // senza i titoli delle pagine i titoli # salgono al primo grado
    expect(shown({ pages: false, headings: 3 })).toEqual([
      ['Il turno', 1],
      ['Le fasi', 2],
      ['Troppo piccolo', 3]
    ])
  })

  it('il rientro va per gradi tra i livelli che compaiono', () => {
    const bar = {
      headers: sheet.headers,
      rows: [['', 'Turno', '## Fasi\n\n#### Pesca\n\n##### Troppo piccolo']]
    }
    const entries = pageEntries(bar, page)
    expect(entries.map((e) => e.level)).toEqual([0, 2, 4, 5])
    expect(indexEntries(entries, { ...DEFAULT_INDEX, headings: 4 }, 0).map((e) => e.depth)).toEqual(
      [1, 2, 3]
    )
    expect(resolvePageRefs('{page:troppo piccolo}', entries)).toBe('1')
  })

  it('il blocco ```index legge le opzioni e segnala quelle sbagliate', () => {
    const [b] = parseDocument('```index\nfrom: 3\npages: no\nheadings: 9\ncolor: red\n```')
    expect(b.kind).toBe('index')
    if (b.kind !== 'index') return
    expect(b.options).toEqual({ from: 3, pages: false, headings: 6 })
    expect(b.bad).toEqual(['color: red'])
    expect(parseIndexOptions([]).options).toEqual(DEFAULT_INDEX)
  })

  it('{page:Titolo} diventa il numero della pagina, senza badare a maiuscole e spazi', () => {
    const all = pageEntries(sheet, page)
    const missing: string[] = []
    expect(resolvePageRefs(sheet.rows[3][2], all)).toBe('Vedi pagina 3.')
    expect(resolvePageRefs('p. {page:Nessuno}', all, (t) => missing.push(t))).toBe('p. ?')
    expect(missing).toEqual(['Nessuno'])
    expect(usesPageIndex('testo {page:X}')).toBe(true)
    expect(usesPageIndex('  ```index')).toBe(true)
    expect(usesPageIndex('{pagina}')).toBe(false)
  })

  it('scrive il blocco con le sole opzioni diverse da quelle di base', () => {
    expect(indexBlock(DEFAULT_INDEX)).toBe('```index\n```')
    expect(indexBlock({ pages: false, headings: 2, from: 3, to: 9 })).toBe(
      '```index\nfrom: 3\nto: 9\npages: no\nheadings: 2\n```'
    )
  })
})

describe('indice in un’altra lingua', () => {
  const bilingual = {
    headers: ['template', 'title', 'text', 'title@en', 'text@en'],
    rows: [
      ['', 'Panoramica', '# Il turno', 'Overview', '# The turn'],
      ['', 'Fine', '', '', '']
    ]
  }
  it('usa le colonne tradotte, e la principale dove la cella tradotta è vuota', () => {
    const en = pageEntries(bilingual, page, 'en')
    expect(en.map((e) => e.text)).toEqual(['Overview', 'The turn', 'Fine'])
    expect(resolvePageRefs('{page:The turn}', en)).toBe('1')
  })
  it('la lingua principale resta com’era', () => {
    expect(pageEntries(bilingual, page).map((e) => e.text)).toEqual([
      'Panoramica',
      'Il turno',
      'Fine'
    ])
  })
})
