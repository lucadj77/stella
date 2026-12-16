import { describe, expect, it } from 'vitest'
import { refSetName, tableProblems } from '../tableCheck'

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
