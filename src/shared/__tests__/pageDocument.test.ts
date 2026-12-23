import { describe, expect, it } from 'vitest'
import { buildSets } from '../exportJob'
import { cardTemplate, resolveTemplates } from '../model/inherit'
import { pageDocument } from '../model/pageDocument'
import { hasNoBack, isPageSet, type TextLayer } from '../model/template'
import { normalizeTemplate } from '../model/normalize'
import { pagePngNames, pagesHtml } from '../pagesExport'
import { docCards, usesComponents } from '../model/bind'
import { docLayerBox } from '../model/document'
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

  it('il testo della pagina è un testo del documento, con le carte dei set che nomina', () => {
    const p = project()
    const page = p.templates.find((x) => x.name === 'Pagina')!
    const text = page.front.find((l) => l.name === 'text') as TextLayer
    expect(text.blocks).toBe(true)
    // un testo del documento basta perché le carte del progetto arrivino ai livelli
    expect(usesComponents(p.sets, p.templates)).toBe(true)
    const regole = { ...p.sets[1] }
    regole.data = {
      ...doc.sheet,
      rows: [doc.sheet.rows[0], ['Pagina', 'Scopo', '![](card:Carte/1)', '']]
    }
    const pages = buildSets({ ...p, sets: [p.sets[0], regole] }, ['Regole'])
    const bound = pages[0].cards[1].template.front.find((l) => l.name === 'text') as TextLayer
    expect(bound.text).toBe('![](card:Carte/1)')
    expect(bound.docCards?.sets.map((s) => s.name)).toEqual(['Carte'])
    expect(docCards('niente', { sets: p.sets, templates: p.templates }).sets).toEqual([])
  })

  it('il riquadro del testo del documento toglie i margini interni e usa corpo e font', () => {
    const l = normalizeTemplate({
      name: 't',
      width: 100,
      height: 100,
      front: [
        {
          type: 'text',
          name: 'testo',
          w: 80,
          h: 60,
          paddingSides: [1, 2, 3, 4],
          size: 9,
          font: 'Lora',
          align: 'center',
          blocks: true
        }
      ],
      back: []
    }).front[0] as TextLayer
    const box = docLayerBox(l)
    expect([box.width, box.height]).toEqual([74, 56])
    expect(box.settings.size).toBe(9)
    expect(box.settings.font).toBe('Lora')
    expect(box.settings.align).toBe('left')
  })
})

describe('varianti pronte del documento avanzato', () => {
  const full = pageDocument(
    {
      page: 'Pagina',
      cover: 'Copertina',
      side: 'Laterale',
      picture: 'Figura',
      back: 'Retro',
      sheet: 'Regole'
    },
    210,
    297,
    texts
  )
  const resolved = resolveTemplates(full.templates).templates
  const layer = (tpl: string, name: string): TextLayer =>
    resolved.find((t) => t.name === tpl)!.front.find((l) => l.name === name) as TextLayer
  it('crea pagina, copertina e le tre varianti', () => {
    expect(full.templates.map((t) => t.name)).toEqual([
      'Pagina',
      'Copertina',
      'Laterale',
      'Figura',
      'Retro'
    ])
  })
  it('il testo della pagina continua nelle pagine dopo', () => {
    expect(layer('Pagina', 'text').flow).toBe(true)
    expect(layer('Laterale', 'text').flow).toBe(true)
    expect(layer('Retro', 'text').flow).toBe(false)
  })
  it('nella variante laterale testo e immagine stanno affiancati', () => {
    const text = layer('Laterale', 'text')
    const image = resolved
      .find((t) => t.name === 'Laterale')!
      .front.find((l) => l.name === 'image')!
    expect(text.x + text.w).toBeLessThan(image.x)
  })
})
