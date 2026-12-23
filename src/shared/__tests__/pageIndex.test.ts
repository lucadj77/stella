import { describe, expect, it } from 'vitest'
import {
  indexBlock,
  indexEntries,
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
      { level: 1, text: 'Regolamento', page: 1 },
      { level: 1, text: 'Indice', page: 2 },
      { level: 1, text: 'Panoramica', page: 3 },
      { level: 2, text: 'Il turno', page: 3 },
      { level: 3, text: 'Le fasi', page: 3 },
      { level: 4, text: 'Troppo piccolo', page: 3 },
      { level: 1, text: 'Fine partita', page: 4 }
    ])
  })

  it('elenca le pagine dopo la sua, fino al livello scelto', () => {
    const all = pageEntries(sheet, page)
    expect(indexEntries(all, { levels: 2 }, 2).map((e) => e.text)).toEqual([
      'Panoramica',
      'Il turno',
      'Fine partita'
    ])
    expect(indexEntries(all, { levels: 1, from: 1, to: 3 }, 2).map((e) => e.page)).toEqual([
      1, 2, 3
    ])
  })

  it('il blocco ```index legge le opzioni e segnala quelle sbagliate', () => {
    const [b] = parseDocument('```index\nfrom: 3\nlevels: 5\ncolor: red\n```')
    expect(b.kind).toBe('index')
    if (b.kind !== 'index') return
    expect(b.options).toEqual({ from: 3, levels: 3 })
    expect(b.bad).toEqual(['color: red'])
    expect(parseIndexOptions([]).options.levels).toBe(3)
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

  it('usa i livelli di titolo presenti: con la barra i titoli sono ## e ###', () => {
    const bar = {
      headers: sheet.headers,
      rows: [['', 'Turno', '## Fasi\n\n### Pesca\n\n#### Troppo piccolo']]
    }
    expect(pageEntries(bar, page).map((e) => [e.level, e.text])).toEqual([
      [1, 'Turno'],
      [2, 'Fasi'],
      [3, 'Pesca'],
      [4, 'Troppo piccolo']
    ])
    expect(resolvePageRefs('{page:troppo piccolo}', pageEntries(bar, page))).toBe('1')
  })

  it('scrive il blocco con le sole opzioni diverse da quelle di base', () => {
    expect(indexBlock({ levels: 3 })).toBe('```index\n```')
    expect(indexBlock({ levels: 1, from: 3, to: 9 })).toBe(
      '```index\nfrom: 3\nto: 9\nlevels: 1\n```'
    )
  })
})
