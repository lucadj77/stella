import { describe, expect, it } from 'vitest'
import { copiesColumn, guessCopiesColumn, isCopiesName } from '../copies'
import { rowToCard } from '../bind'
import { countCards } from '../overview'
import { systemOfSet } from '../system'
import { addGenerated } from '../generate'
import { newSheet, setColumns, templateColumns } from '../sheet'
import { dieSheet } from '../dice'
import { sheetColumns } from '../columnTemplate'
import type { Template } from '../template'

const sheet = {
  name: 'Mostri',
  headers: ['nome', 'quantità', 'amount'],
  rows: [
    ['Drago', '2', '9'],
    ['Goblin', '', '9'],
    ['Orco', 'tre', '9']
  ]
}

describe('colonna delle copie', () => {
  it('di base è amount; si sceglie con copies', () => {
    expect(copiesColumn({})).toBe('amount')
    expect(copiesColumn({ copies: ' quantità ' })).toBe('quantità')
    expect(rowToCard(sheet.headers, sheet.rows[0]).amount).toBe(9)
    expect(rowToCard(sheet.headers, sheet.rows[0], 'quantità').amount).toBe(2)
    expect(rowToCard(sheet.headers, sheet.rows[1], 'quantità').amount).toBe(1)
  })
  it('conteggi e {set.cards} seguono la colonna scelta', () => {
    expect(countCards(sheet)).toBe(27)
    expect(countCards(sheet, 'quantità')).toBe(4)
    expect(systemOfSet('P', { name: 'Mostri', data: sheet, copies: 'quantità' })).toMatchObject({
      cards: 4,
      copies: 'quantità'
    })
    expect(systemOfSet('P', { name: 'Mostri', data: sheet }).cards).toBe(27)
    expect(systemOfSet('P', { name: 'Mostri', data: sheet }).copies).toBeUndefined()
  })
  it('propone amount, poi una colonna con un nome da copie', () => {
    expect(guessCopiesColumn(['nome', 'Qty', 'amount'])).toBe('amount')
    expect(guessCopiesColumn(['nome', 'Quantità'])).toBe('Quantità')
    expect(guessCopiesColumn(['nome', 'copie.color', 'costo'])).toBeNull()
    expect(guessCopiesColumn(['nome', 'Qty', 'copies'])).toBe('copies')
  })
  it('i fogli nuovi hanno la colonna copies', () => {
    expect(newSheet('S', null).headers).toEqual(['copies', 'name'])
    expect(isCopiesName('copies') && isCopiesName('amount') && !isCopiesName('nome')).toBe(true)
  })
  it('il generatore scrive le copie nella colonna scelta', () => {
    const out = addGenerated(
      { name: 'S', headers: ['nome', 'quantità'], rows: [] },
      { headers: ['nome', 'amount'], rows: [['A', '3']], total: 1, truncated: false },
      'append',
      'quantità'
    )
    expect(out.headers).toEqual(['nome', 'quantità'])
    expect(out.rows).toEqual([['A', '3']])
  })
  it('la colonna scelta prende il posto di amount tra le colonne del set e non è un livello', () => {
    const t = { front: [], back: [] } as unknown as Template
    expect(templateColumns(t, 'quantità')).toEqual(['quantità'])
    const s = { name: 'S', headers: ['nome', 'quantità'], rows: [] }
    expect(setColumns(s, t, [], 'quantità').map((c) => c.header)).toEqual(['nome', 'quantità'])
    expect(sheetColumns(s, [], 'quantità').map((c) => c.column)).toEqual(['nome'])
  })
})

describe('dadi nuovi', () => {
  it('una copia per faccia nella colonna copies', () => {
    const t = {
      name: 'd',
      kind: 'die',
      width: 16,
      height: 16,
      bleed: 0,
      front: [],
      back: []
    } as unknown as Template
    const s = dieSheet({ headers: ['copies', 'value'], rows: [] as string[][] }, t)
    expect(s.rows[0]).toEqual(['1', '1'])
  })
})
