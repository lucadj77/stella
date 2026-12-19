import { describe, expect, it } from 'vitest'
import type { Sheet } from '../../project'
import { changeSheet, missingColumns, sheetChoices, type SheetLinks } from '../changeSheet'

const sheet = (name: string, headers = ['amount', 'nome']): Sheet => ({
  name,
  headers,
  rows: [['1', name]]
})

function project(): SheetLinks {
  const defs = [
    { name: 'Eroi', template: 'carta' },
    { name: 'Mostri', template: 'carta', sheet: 'Foglio2' },
    { name: 'Mostri rossi', template: 'rossa', sheet: 'Foglio2' }
  ]
  return {
    file: { formatVersion: 1, name: 'Gioco', dataFile: 'dati.xlsx', sets: defs },
    sets: [
      { ...defs[0], data: sheet('Eroi') },
      { ...defs[1], data: sheet('Foglio2') },
      { ...defs[2], data: sheet('Foglio2') }
    ],
    unusedSheets: ['Vecchio'],
    unusedData: [sheet('Vecchio', ['amount', 'titolo'])]
  }
}

describe('changeSheet', () => {
  it('collega un foglio non collegato e lascia quello di prima tra i non collegati', () => {
    const p = project()
    const r = changeSheet(p, 0, 'Vecchio')!
    expect(r.file.sets[0]).toEqual({ name: 'Eroi', template: 'carta', sheet: 'Vecchio' })
    expect(r.sets[0].data?.name).toBe('Vecchio')
    expect(r.sets[0].sheet).toBe('Vecchio')
    expect(r.unusedSheets).toEqual(['Eroi'])
    expect(r.unusedData?.map((x) => x.name)).toEqual(['Eroi'])
    expect(r.left?.rows).toEqual([['1', 'Eroi']])
  })

  it('condivide il foglio di un altro set', () => {
    const r = changeSheet(project(), 0, 'Foglio2')!
    expect(r.sets[0].data).toBe(r.sets[1].data)
    expect(r.unusedSheets).toEqual(['Vecchio', 'Eroi'])
  })

  it('un foglio ancora usato da un altro set non passa tra i non collegati', () => {
    const r = changeSheet(project(), 1, 'Eroi')!
    expect(r.left).toBeNull()
    expect(r.unusedSheets).toEqual(['Vecchio'])
    expect(r.file.sets[1]).toEqual({ name: 'Mostri', template: 'carta', sheet: 'Eroi' })
  })

  it('il foglio con lo stesso nome del set non scrive sheet', () => {
    const p = changeSheet(project(), 0, 'Vecchio')!
    const back = changeSheet(p, 0, 'Eroi')!
    expect(back.file.sets[0]).toEqual({ name: 'Eroi', template: 'carta' })
    expect('sheet' in back.sets[0]).toBe(false)
    expect(back.unusedSheets).toEqual(['Vecchio'])
  })

  it('un set rinominato e non salvato lascia il foglio col nome che ha nel file', () => {
    const p = project()
    p.sets[0] = { ...p.sets[0], name: 'Eroine', data: { ...sheet('Eroine'), origin: 'Eroi' } }
    const r = changeSheet(p, 0, 'Vecchio')!
    expect(r.left?.name).toBe('Eroi')
    expect(r.left && 'origin' in r.left).toBe(false)
  })

  it('un set senza foglio ne riprende uno', () => {
    const p = project()
    p.sets[0] = { ...p.sets[0], data: null }
    const r = changeSheet(p, 0, 'Vecchio')!
    expect(r.left).toBeNull()
    expect(r.sets[0].data?.name).toBe('Vecchio')
  })

  it('niente da fare con lo stesso foglio o uno che non esiste', () => {
    expect(changeSheet(project(), 0, 'Eroi')).toBeNull()
    expect(changeSheet(project(), 0, 'Nessuno')).toBeNull()
  })
})

describe('sheetChoices e missingColumns', () => {
  it('elenca i fogli possibili senza il proprio', () => {
    expect(sheetChoices(project(), 1)).toEqual({
      unused: ['Vecchio'],
      used: [{ sheet: 'Eroi', set: 'Eroi' }]
    })
  })
  it('trova le colonne che mancano', () => {
    expect(missingColumns(['amount', 'nome', 'testo'], sheet('X'))).toEqual(['testo'])
    expect(missingColumns(['amount'], null)).toEqual(['amount'])
  })
})
