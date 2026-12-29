import { describe, expect, it } from 'vitest'
import { refSetName, tableCardProblems, tableProblems } from '../tableCheck'
import type { LoadedSet } from '../project'
import type { VariantChoice } from '../tableVariants'

const SETS = ['Artigiani', 'Botteghe', 'Eventi', 'Carte rare']

describe('tableProblems', () => {
  it('finds nothing in a good table', () => {
    const text = `players 2-4
area common "Centro"
deck Artigiani 0,0
grid mercato 10,24 1x4 cell=Artigiani gap=6 snap
area player "Bottega"
card Botteghe/{seat} 0,0`
    expect(tableProblems(text, SETS)).toEqual([])
  })
  it('finds a grid on a component that is not in its area', () => {
    const text = `players 2-4
area common "Centro"
card Botteghe/1 0,0 name=tabellone
grid mercato 10,24 1x4 cell=Artigiani gap=6 on=@tabellone
area player "Bottega"
grid bottega 0,0 1x2 cell=Artigiani on=@plancia`
    expect(tableProblems(text, SETS)).toEqual([
      { line: 6, problem: 'grid "bottega": component "@plancia" not found in its area' }
    ])
  })
  it('checks every entry of a list per seat', () => {
    const text = `players 2-4
area player "Bottega"
deck {seat:Artigiani|Carte%20rare|Artigianni} 0,0`
    expect(tableProblems(text, SETS)).toEqual([
      { line: 3, problem: 'set "Artigianni" not found in the project' }
    ])
  })
  it('reports lines not understood and sets that do not exist', () => {
    const text = `players 2-4
area common "Centro"
deck Artigiani 0,0
deck Artigiano 70,0
frobnicate 3
die Eventi 140,0`
    expect(tableProblems(text, SETS)).toEqual([
      { line: 4, problem: 'set "Artigiano" not found in the project' },
      { line: 5, problem: 'line not understood' }
    ])
  })
  it('checks every variant and player count', () => {
    const text = `players 2-4
variant "Eventi"
area common "Centro"
when "Eventi"
  die Evento 0,0`
    expect(tableProblems(text, SETS).map((p) => p.problem)).toEqual([
      'set "Evento" not found in the project'
    ])
  })
  it('reads set names with spaces and rows', () => {
    expect(refSetName('Carte%20rare/3?side=back')).toBe('Carte rare')
    expect(refSetName('Artigiani')).toBe('Artigiani')
    expect(refSetName('@d6:red')).toBeNull()
  })
})

describe('tableProblems, filtri di pick', () => {
  const table = (pick: string): string => `players 2-4
area common "Mappa"
grid mappa 0,0 5x5 cell=10x10
deck Artigiani 80,0 name=pedina
automation "Muovi"
  ${pick}
  move @pedina to=@this`
  it('accepts good filters', () => {
    expect(
      tableProblems(table('pick @mappa near=@pedina dist=1..2 diag=yes if="{cell.row} > 1"'), SETS)
    ).toEqual([])
    expect(tableProblems(table('pick @mappa near=@this'), SETS)).toEqual([])
  })
  it('reports near, dist, diag and if written wrong', () => {
    const problems = tableProblems(
      table('pick @mappa near=@pedona dist=tanti diag=forse if="{cell.row} >"'),
      SETS
    ).map((p) => p.line + ' ' + p.problem)
    expect(problems).toHaveLength(4)
    expect(problems[0]).toBe('6 pick in "Muovi": near=@pedona: place not found')
    expect(problems.join('\n')).toMatch(/dist=tanti/)
    expect(problems.join('\n')).toMatch(/diag=forse/)
    expect(problems.join('\n')).toMatch(/if=\{cell.row\} >/)
  })
  it('dist without near', () => {
    expect(tableProblems(table('pick @mappa dist=2'), SETS)).toEqual([
      { line: 6, problem: 'pick in "Muovi": dist= and diag= need near=@piece' }
    ])
  })
})

describe('tableCardProblems', () => {
  const set = (name: string, headers: string[], rows: string[][]): LoadedSet => ({
    name,
    template: name,
    data: { name, headers, rows }
  })
  const SETS2: LoadedSet[] = [
    set('soffiate', ['Nome', 'amount'], [['Ladro', '2']]),
    set('Boards', ['Nome'], [['Rosso'], ['Blu']])
  ]
  const problems = (text: string, choice?: VariantChoice): string[] =>
    tableCardProblems(text, SETS2, choice).map(
      (p) => `${p.line} ${p.ref} ${p.message.key} ${JSON.stringify(p.message.params)}`
    )

  it('finds a card row that the set does not have', () => {
    const text = `players 2
area common "Centro"
card soffiate/1 0,0
card soffiate/2 599,6`
    expect(problems(text)).toEqual(['4 soffiate/2 doc.card.noRow {"set":"soffiate","n":2}'])
  })
  it('finds a card asked by a value that no row has, and a column that is not there', () => {
    const text = `players 2
area common "Centro"
card soffiate/Nome=Ladro 0,0
card soffiate/Nome=Spia 70,0
card soffiate/Ruolo=Spia 140,0`
    expect(problems(text).map((p) => p.split(' ').slice(0, 3).join(' '))).toEqual([
      '4 soffiate/Nome=Spia doc.card.noValue',
      '5 soffiate/Ruolo=Spia doc.card.noField'
    ])
  })
  it('reads {seat} for every seat of the players area', () => {
    const text = `players 2-3
area player "Plancia"
card Boards/{seat} 0,0`
    expect(problems(text)).toEqual(['3 Boards/3 doc.card.noRow {"set":"Boards","n":3}'])
    expect(problems(text, { players: 2, picks: {} })).toEqual([])
  })
  it('finds a card placed more times than its copies', () => {
    const text = `players 1-3
area player "Mano"
card soffiate/1 0,0`
    expect(problems(text)).toEqual([
      '3 soffiate/1 table.card.tooMany {"ref":"soffiate/1","n":3,"players":3,"copies":2}'
    ])
    expect(problems(text, { players: 2, picks: {} })).toEqual([])
  })
  it('leaves unknown sets and generic pieces to the other checks', () => {
    const text = `players 2
area common "Centro"
card Mancante/4 0,0
supply @cube 0,40
supply soffiate 50,40`
    expect(problems(text)).toEqual([])
  })
  it('checks supplies without counting them as cards on the table', () => {
    const text = `players 2
area common "Centro"
card soffiate/1 0,0
card soffiate/1 70,0
supply soffiate/1 0,100
supply Boards/5 70,100`
    expect(problems(text)).toEqual(['6 Boards/5 doc.card.noRow {"set":"Boards","n":5}'])
  })
})
