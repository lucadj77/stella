import { describe, expect, it } from 'vitest'
import { buildSets } from '../exportJob'
import { cardTemplate, resolveTemplates } from '../model/inherit'
import { pageDocument } from '../model/pageDocument'
import { hasNoBack, isPageSet, type TextLayer } from '../model/template'
import { normalizeTemplate } from '../model/normalize'
import { pagePngNames, pagesHtml } from '../pagesExport'
import { playtestCatalog } from '../playtestCatalog'
import type { LoadedProject } from '../project'

// Documento avanzato: un set di pagine fatte con l'editor dei template

const texts = { title: 'Regole', subtitle: 'Il gioco', heading: 'Scopo', text: 'Vince chi…' }
const doc = pageDocument({ page: 'Pagina', cover: 'Copertina', sheet: 'Regole' }, 210, 297, texts)

const card = normalizeTemplate({
  name: 'carta',
  width: 63,
  height: 88,
  front: [{ type: 'text', name: 'nome', text: 'x' }],
  back: []
})

function project(): LoadedProject {
  return {
    folder: '/tmp/x',
    file: {
      formatVersion: 1,
      name: 'Prova',
      dataFile: 'data/carte.xlsx',
      sets: [
        { name: 'Carte', template: 'carta' },
        { name: 'Regole', template: 'Pagina' }
      ]
    },
    sets: [
      {
        name: 'Carte',
        template: 'carta',
        data: { name: 'Carte', headers: ['nome'], rows: [['A']] }
      },
      { name: 'Regole', template: 'Pagina', data: doc.sheet }
    ],
    unusedSheets: [],
    unusedData: [],
    templates: resolveTemplates([card, ...doc.templates]).templates,
    assets: [],
    fonts: [],
    sources: {},
    notes: []
  } as unknown as LoadedProject
}

describe('documento avanzato', () => {
  it('nasce con un template di pagina, la variante copertina e due pagine', () => {
    const [page, cover] = doc.templates
    expect(page.kind).toBe('page')
    expect([page.width, page.height]).toEqual([210, 297])
    expect(page.back).toEqual([])
    expect(hasNoBack(page)).toBe(true)
    expect(cover.extends).toBe('Pagina')
    expect(cover.variant).toBe(true)
    expect(Object.keys(cover.changes?.layers ?? {}).sort()).toEqual(['image', 'text', 'title'])
    expect(doc.sheet.headers).toEqual(['template', 'title', 'text', 'image'])
    expect(doc.sheet.rows.map((r) => r[0])).toEqual(['Copertina', 'Pagina'])
  })

  it('la colonna template sceglie la copertina per la prima pagina', () => {
    const [page, cover] = doc.templates
    const { headers, rows } = doc.sheet
    expect(cardTemplate(headers, rows[0], page, [page, cover]).template.name).toBe('Copertina')
    expect(cardTemplate(headers, rows[1], page, [page, cover]).template.name).toBe('Pagina')
  })

  it('resta fuori da esportazione dei componenti e tavolo, ma si esporta per nome', () => {
    const p = project()
    expect(isPageSet(p.sets[1], p.templates)).toBe(true)
    expect(buildSets(p, []).map((s) => s.name)).toEqual(['Carte'])
    const pages = buildSets(p, ['Regole'])
    expect(pages.map((s) => s.name)).toEqual(['Regole'])
    // nessun oggetto di Tabletop Simulator per le pagine
    expect(pages[0].kind).toBeUndefined()
    expect(
      (pages[0].cards[0].template.front.find((l) => l.name === 'title') as TextLayer).text
    ).toBe('Regole')
    expect(playtestCatalog(p).sets.map((s) => s.name)).toEqual(['Carte'])
  })

  it('il PDF ha un foglio per pagina della misura del template, senza margini', () => {
    const html = pagesHtml(
      ['<?xml version="1.0"?><svg id="a"/>', '<svg id="b"/>'],
      148,
      210,
      'A<b>'
    )
    expect(html).toContain('@page { size: 148mm 210mm; margin: 0 }')
    expect(html.match(/class="page"/g)).toHaveLength(2)
    expect(html).not.toContain('<?xml')
    expect(html).toContain('<title>A&#60;b&#62;</title>')
  })

  it('i PNG hanno il numero della pagina con gli zeri davanti', () => {
    expect(pagePngNames('Regole', 3)).toEqual([
      'Regole/Regole-01.png',
      'Regole/Regole-02.png',
      'Regole/Regole-03.png'
    ])
    expect(pagePngNames('R', 120)[0]).toBe('R/R-001.png')
  })
})
