import { describe, expect, it } from 'vitest'
import { bindCard, docCards, rowToCard, usesComponents, type ProjectCards } from '../bind'
import { normalizeTemplate } from '../normalize'
import type { ImageLayer, TextLayer } from '../template'
import type { LoadedSet } from '../../project'

// Livelli immagine che mostrano un componente del progetto (sorgente card:Set/…)

const hero = normalizeTemplate({
  name: 'Eroi',
  width: 63,
  height: 88,
  front: [{ type: 'text', name: 'nome', text: 'x' }],
  back: [{ type: 'text', name: 'retro', text: 'Retro' }]
})
const page = normalizeTemplate({
  name: 'Pagina',
  width: 210,
  height: 297,
  front: [{ type: 'image', name: 'carta', src: 'card:Eroi/nome=Maga' }]
})
const set = (name: string, template: string, headers: string[], rows: string[][]): LoadedSet => ({
  name,
  template,
  data: { name, headers, rows }
})
const cards = (extra: LoadedSet[] = []): ProjectCards => ({
  sets: [set('Eroi', 'Eroi', ['nome'], [['Guerriero'], ['Maga']]), ...extra],
  templates: [hero, page],
  project: 'Prova'
})
const image = (layers: { type: string }[]): ImageLayer => layers[0] as ImageLayer

describe('componenti nei livelli immagine', () => {
  it('lega il componente ai dati della sua riga', () => {
    const bound = bindCard(page, rowToCard([], []), { cards: cards() })
    const l = image(bound.template.front)
    expect(l.component?.side).toBe('front')
    expect((l.component?.template.front[0] as TextLayer).text).toBe('Maga')
    expect(bound.problems).toEqual([])
  })

  it('prende il riferimento da una colonna e sceglie il retro', () => {
    const bound = bindCard(page, rowToCard(['carta'], ['card:Eroi/1?side=back']), {
      cards: cards()
    })
    const l = image(bound.template.front)
    expect(l.component?.side).toBe('back')
    expect((l.component?.template.front[0] as TextLayer).text).toBe('Guerriero')
  })

  it('segnala il componente che non c’è', () => {
    const bound = bindCard(page, rowToCard(['carta'], ['card:Eroi/nome=Ladro']), {
      cards: cards()
    })
    expect(image(bound.template.front).component).toBeUndefined()
    expect(bound.problems.map((p) => p.key)).toEqual(['bind.component'])
    expect((bound.problems[0].params?.problem as { key: string }).key).toBe('doc.card.noValue')
  })

  it('senza le carte del progetto il livello resta vuoto, senza problemi', () => {
    const bound = bindCard(page, rowToCard([], []))
    expect(image(bound.template.front).component).toBeUndefined()
    expect(bound.problems).toEqual([])
  })

  it('ferma un componente che contiene se stesso', () => {
    const loop = normalizeTemplate({
      name: 'Giro',
      front: [{ type: 'image', name: 'dentro', src: 'card:Giri/1' }]
    })
    const c = cards([set('Giri', 'Giro', ['x'], [['1']])])
    c.templates.push(loop)
    const bound = bindCard(loop, rowToCard(['x'], ['1']), { cards: c, nesting: ['card:giri/1'] })
    expect(image(bound.template.front).component).toBeUndefined()
    expect((bound.problems[0].params?.problem as { key: string }).key).toBe('bind.component.loop')
    // dal di fuori: si disegna un livello, poi il giro si ferma
    const outer = bindCard(loop, rowToCard(['x'], ['1']), { cards: c })
    const inner = image(outer.template.front).component!.template
    expect(image(inner.front).component).toBeUndefined()
  })

  it('riconosce i progetti che mostrano componenti', () => {
    expect(usesComponents([], [hero])).toBe(false)
    expect(usesComponents([], [page])).toBe(true)
    expect(usesComponents([set('S', 'Eroi', ['carta'], [['card:Eroi/1']])], [hero])).toBe(true)
  })

  it('gives a page text only the sets it names, all of them for the contents of the box', () => {
    const cards = {
      sets: [{ name: 'Heroes' }, { name: 'Coins' }],
      templates: []
    } as unknown as ProjectCards
    expect(docCards('![](card:Heroes/1)', cards).sets.map((s) => s.name)).toEqual(['Heroes'])
    expect(docCards('Rules', cards).sets).toEqual([])
    expect(docCards('Rules\n\n```components\n```\n', cards).sets).toHaveLength(2)
  })
})
