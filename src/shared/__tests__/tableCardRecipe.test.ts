import { describe, expect, it } from 'vitest'
import { formulaRecipes, recipeFormula, type RecipeSet } from '../tableCardRecipe'

const round = (set: RecipeSet): RecipeSet => formulaRecipes(recipeFormula(set))

describe('card score recipes', () => {
  it('writes the Rising Stars sponsors and reads them back', () => {
    const ab: RecipeSet = {
      parts: [
        { kind: 'each', group: 'line', field: 'fmt', value: '{card.a}', points: '1' },
        { kind: 'each', group: 'line', field: 'fmt', value: '{card.b}', points: '1' }
      ],
      minZero: false
    }
    expect(recipeFormula(ab)).toBe('=COUNT(line, fmt={card.a}) + COUNT(line, fmt={card.b})')
    expect(round(ab)).toEqual(ab)
    const amb: RecipeSet = {
      parts: [
        { kind: 'each', group: 'line', field: 'fmt', value: '{card.a}', points: '2' },
        { kind: 'each', group: 'line', field: 'fmt', value: '{card.b}', points: '-1' }
      ],
      minZero: true
    }
    expect(recipeFormula(amb)).toBe(
      '=MAX(0; 2*COUNT(line, fmt={card.a}) - COUNT(line, fmt={card.b}))'
    )
    expect(round(amb)).toEqual(amb)
    const ud: RecipeSet = {
      parts: [{ kind: 'same', group: 'line', field: 'fmt', need: 3, same: '6', different: '3' }],
      minZero: false
    }
    expect(recipeFormula(ud)).toBe(
      '=IF(COUNT(line) < 3; 0; IF(DISTINCT(line.fmt) = 1; 6; IF(DISTINCT(line.fmt) = COUNT(line); 3; 0)))'
    )
    expect(round(ud)).toEqual(ud)
  })

  it('reads values, sets and points from the card', () => {
    const v: RecipeSet = {
      parts: [
        { kind: 'value', field: 'valore' },
        { kind: 'each', group: 'on', set: 'meeple', points: '{card.bonus}' },
        { kind: 'same', group: 'around', field: 'colore', need: 0, same: '5', different: '0' }
      ],
      minZero: false
    }
    expect(round(v)).toEqual(v)
  })

  it('keeps other formulas as free', () => {
    const r = formulaRecipes('=SUM(area.punti) * 2')
    expect(r.parts).toEqual([{ kind: 'free', formula: 'SUM(area.punti) * 2' }])
    expect(recipeFormula(r)).toBe('=SUM(area.punti) * 2')
  })
})
