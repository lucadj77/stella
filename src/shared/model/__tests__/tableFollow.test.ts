import { describe, expect, it } from 'vitest'
import { followInGame, followInTable, renamedSets, type RefSnapshot } from '../docRefs'
import type { LoadedSet } from '../../project'

const set = (name: string, headers: string[]): LoadedSet => ({
  name,
  template: 't',
  data: { name, headers, rows: [['A', '1']] }
})

const before: RefSnapshot = {
  sets: [set('Personaggi', ['nome', 'punti']), set('Oggetti', ['nome', 'tipo'])],
  templates: [],
  variables: { oro: '#ffcc00' },
  styles: {}
}

describe('followInTable', () => {
  it('follows a renamed set everywhere but in quoted text', () => {
    const after = { ...before, sets: [set('Eroi', ['nome', 'punti']), before.sets[1]] }
    const src = [
      'deck Personaggi 10,10 shuffle=no',
      'card Personaggi/nome=A 20,20',
      'grid 0,0 3x3 cell=Personaggi,Oggetti',
      'zone "Personaggi" 5,5 accepts=Personaggi',
      'score "Eroi" =COUNT(area, set=Personaggi)',
      'bag 1,1 Personaggi/3*2 cube:red*10'
    ].join('\n')
    const r = followInTable(src, before, after)
    expect(r.text).toBe(
      [
        'deck Eroi 10,10 shuffle=no',
        'card Eroi/nome=A 20,20',
        'grid 0,0 3x3 cell=Eroi,Oggetti',
        'zone "Personaggi" 5,5 accepts=Eroi',
        'score "Eroi" =COUNT(area, set=Eroi)',
        'bag 1,1 Eroi/3*2 cube:red*10'
      ].join('\n')
    )
    expect(r.count).toBe(6)
  })

  it('encodes spaces and follows renamed columns', () => {
    const after = {
      ...before,
      sets: [set('Grandi eroi', ['titolo', 'punti']), before.sets[1]]
    }
    const r = followInTable(
      'card Personaggi/nome=A 1,1\ndeck Personaggi 2,2 where=nome=A',
      before,
      after
    )
    expect(r.text).toBe('card Grandi%20eroi/titolo=A 1,1\ndeck Grandi%20eroi 2,2 where=titolo=A')
  })

  it('follows renamed variables and leaves unrelated text alone', () => {
    const after = { ...before, variables: { denaro: '#ffcc00' } }
    const src = 'automation "x"\n  on turn.start\n  message "Hai {oro} monete"'
    const r = followInTable(src, before, after)
    expect(r.text).toContain('{denaro}')
    expect(followInTable(src, before, before).count).toBe(0)
  })
})

describe('followInGame', () => {
  it('renames sets of cards and row keys', () => {
    const after = { ...before, sets: [set('Eroi', ['nome', 'punti']), before.sets[1]] }
    const sets = renamedSets(before, after)
    const game = JSON.stringify({
      start: { pieces: [{ id: 'a', set: 'Personaggi', row: 0 }] },
      actions: [{ type: 'move', card: { set: 'Personaggi', row: 2 } }],
      rows: { Personaggi: ['x'] }
    })
    const out = JSON.parse(followInGame(game, sets) ?? 'null')
    expect(out.start.pieces[0].set).toBe('Eroi')
    expect(out.actions[0].card.set).toBe('Eroi')
    expect(Object.keys(out.rows)).toEqual(['Eroi'])
    expect(followInGame(game, new Map())).toBeNull()
  })
})
