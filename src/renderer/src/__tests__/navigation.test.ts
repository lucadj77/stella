import { describe, expect, it } from 'vitest'
import {
  areaOf,
  navigate,
  placeArea,
  samePlace,
  START,
  type NavState
} from '../navigation/navigation'

type Tab = 'sets' | 'styles'
const start = START as NavState<Tab>

describe('area', () => {
  it('ricava l’area dalla schermata', () => {
    expect(placeArea({ kind: 'set', index: 2 })).toBe('components')
    expect(placeArea({ kind: 'template', name: 'carta' })).toBe('components')
    expect(placeArea({ kind: 'document', name: 'regole' })).toBe('documents')
  })
  it('ciò che sta sopra la schermata conta di più', () => {
    const doc: NavState<Tab> = { ...start, place: { kind: 'document', name: 'regole' } }
    expect(areaOf(doc)).toBe('documents')
    expect(areaOf({ ...doc, table: true })).toBe('playtest')
    expect(areaOf({ ...doc, playtest: 'partita 1' })).toBe('playtest')
    expect(areaOf({ ...doc, table: true, managing: { tab: 'sets' } })).toBe('project')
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
      place: { kind: 'set', index: 0 },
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
      place: { kind: 'document', name: 'regole' },
      table: true,
      playtest: null,
      managing: null
    })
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
