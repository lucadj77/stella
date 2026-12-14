import { describe, expect, it } from 'vitest'
import { navigate, placeArea, samePlace, START, type NavState } from '../navigation/navigation'

type Tab = 'sets' | 'styles'
const start = START as NavState<Tab>

describe('area', () => {
  it('ricava l’area dalla schermata', () => {
    expect(placeArea({ kind: 'set', index: 2 })).toBe('components')
    expect(placeArea({ kind: 'template', name: 'carta' })).toBe('components')
    expect(placeArea({ kind: 'document', name: 'regole' })).toBe('documents')
  })
  it('si parte dalla Panoramica', () => {
    expect(start.area).toBe('project')
  })
  it('aprire una schermata porta nella sua area', () => {
    const doc = navigate(start, { type: 'place', place: { kind: 'document', name: 'regole' } })
    expect(doc.area).toBe('documents')
    const tpl = navigate(doc, { type: 'go', target: { kind: 'template', name: 'carta' } })
    expect(tpl.area).toBe('components')
  })
  it('correggere la schermata con una funzione lascia l’area', () => {
    const s = navigate(start, { type: 'place', place: () => ({ kind: 'set', index: 2 }) })
    expect(s.area).toBe('project')
    expect(s.place).toEqual({ kind: 'set', index: 2 })
    expect(s.component).toEqual({ kind: 'set', index: 2 })
  })
  it('scegliere un’area non cambia la schermata, salvo tornare da un documento', () => {
    let s = navigate(start, { type: 'place', place: { kind: 'template', name: 'carta' } })
    s = navigate(s, { type: 'place', place: { kind: 'document', name: 'regole' } })
    expect(s.component).toEqual({ kind: 'template', name: 'carta' })
    const play = navigate(s, { type: 'area', area: 'playtest' })
    expect(play.area).toBe('playtest')
    expect(play.place).toEqual({ kind: 'document', name: 'regole' })
    const comp = navigate(play, { type: 'area', area: 'components' })
    expect(comp.place).toEqual({ kind: 'template', name: 'carta' })
    expect(navigate(comp, { type: 'area', area: 'components' })).toBe(comp)
  })
})

describe('componente del template', () => {
  it('ricorda il set da cui si è aperto il template', () => {
    let s = navigate(start, { type: 'place', place: { kind: 'set', index: 2 } })
    expect(s.owner).toBe(2)
    s = navigate(s, { type: 'go', target: { kind: 'template', name: 'carta' } })
    expect(s.owner).toBe(2)
    // una variante e un documento lasciano il componente com'è
    s = navigate(s, { type: 'place', place: { kind: 'template', name: 'carta-oro' } })
    expect(s.owner).toBe(2)
    s = navigate(s, { type: 'place', place: { kind: 'document', name: 'regole' } })
    expect(s.owner).toBe(2)
    s = navigate(s, { type: 'place', place: { kind: 'set', index: 0 } })
    expect(s.owner).toBe(0)
  })
  it('segue il set quando cambia posto', () => {
    const s = navigate(start, { type: 'place', place: { kind: 'set', index: 1 } })
    const t = navigate(s, { type: 'place', place: () => ({ kind: 'set', index: 4 }) })
    expect(t.owner).toBe(4)
  })
})

describe('samePlace', () => {
  it('confronta tipo e nome o indice', () => {
    expect(samePlace({ kind: 'set', index: 1 }, { kind: 'set', index: 1 })).toBe(true)
    expect(samePlace({ kind: 'set', index: 1 }, { kind: 'set', index: 2 })).toBe(false)
    expect(samePlace({ kind: 'template', name: 'a' }, { kind: 'document', name: 'a' })).toBe(false)
    expect(samePlace({ kind: 'document', name: 'a' }, { kind: 'document', name: 'a' })).toBe(true)
  })
})

describe('navigate', () => {
  it('cambia la schermata con un valore o con una funzione', () => {
    const a = navigate(start, { type: 'place', place: { kind: 'template', name: 'carta' } })
    expect(a.place).toEqual({ kind: 'template', name: 'carta' })
    const b = navigate(a, {
      type: 'place',
      place: (p) => (p.kind === 'template' ? { kind: 'set', index: 3 } : p)
    })
    expect(b.place).toEqual({ kind: 'set', index: 3 })
  })
  it('restituisce lo stesso stato quando non cambia nulla', () => {
    expect(navigate(start, { type: 'place', place: (p) => p })).toBe(start)
    expect(navigate(start, { type: 'table', open: false })).toBe(start)
    expect(navigate(start, { type: 'playtest', name: (v) => v })).toBe(start)
    expect(navigate(start, { type: 'managing', managing: null })).toBe(start)
    expect(
      navigate({ ...start, table: true }, { type: 'go', target: { kind: 'table' } }).table
    ).toBe(true)
  })
  it('tavolo, riassunto e gestione non toccano la schermata', () => {
    let s = navigate(start, { type: 'table', open: true })
    s = navigate(s, { type: 'playtest', name: 'partita 1' })
    s = navigate(s, { type: 'managing', managing: { tab: 'styles', focus: 'titolo' } })
    expect(s).toEqual({
      area: 'project',
      place: { kind: 'set', index: 0 },
      home: true,
      component: { kind: 'set', index: 0 },
      owner: 0,
      table: true,
      playtest: 'partita 1',
      managing: { tab: 'styles', focus: 'titolo' }
    })
    expect(
      navigate(s, { type: 'playtest', name: (v) => (v === 'partita 1' ? null : v) }).playtest
    ).toBe(null)
  })
  it('go verso una schermata chiude «Gestisci il progetto» e lascia il resto', () => {
    const open: NavState<Tab> = { ...start, table: true, managing: { tab: 'sets' } }
    const s = navigate(open, { type: 'go', target: { kind: 'document', name: 'regole' } })
    expect(s).toEqual({
      area: 'documents',
      place: { kind: 'document', name: 'regole' },
      home: false,
      component: { kind: 'set', index: 0 },
      owner: 0,
      table: true,
      playtest: null,
      managing: null
    })
  })
  it("un'area si apre sulla sua casa, anche quella già scelta", () => {
    const doc = navigate(start, { type: 'go', target: { kind: 'document', name: 'regole' } })
    expect(doc.home).toBe(false)
    const back = navigate(doc, { type: 'area', area: 'documents' })
    expect(back.home).toBe(true)
    expect(back.place).toEqual({ kind: 'document', name: 'regole' })
    expect(navigate(back, { type: 'area', area: 'documents' })).toBe(back)
    const comp = navigate(doc, { type: 'area', area: 'components' })
    expect(comp).toMatchObject({ area: 'components', home: true, place: { kind: 'set', index: 0 } })
  })
  it('go sulla stessa schermata dà comunque uno stato nuovo', () => {
    const target = { kind: 'set', index: 0 } as const
    const s = navigate(start, { type: 'go', target })
    expect(s).not.toBe(start)
    expect(s.place).toBe(target)
  })
  it('go verso un riassunto chiude «Gestisci il progetto»', () => {
    const open: NavState<Tab> = { ...start, managing: { tab: 'sets' } }
    const s = navigate(open, { type: 'go', target: { kind: 'playtest', name: 'partita 2' } })
    expect(s.playtest).toBe('partita 2')
    expect(s.managing).toBe(null)
    expect(navigate(s, { type: 'go', target: { kind: 'playtest', name: 'partita 2' } })).toBe(s)
  })
  it('go apre «Gestisci il progetto» su una scheda', () => {
    expect(
      navigate(start, { type: 'go', target: { kind: 'manage', tab: 'styles' } }).managing
    ).toEqual({ tab: 'styles' })
    expect(
      navigate(start, { type: 'go', target: { kind: 'manage', tab: 'sets', focus: 'mazzo' } })
        .managing
    ).toEqual({ tab: 'sets', focus: 'mazzo' })
  })
})
