import { describe, expect, it } from 'vitest'
import { menuGroups } from '../shell/menuGroups'

const item = (label: string): { label: string; onClick(): void } => ({
  label,
  onClick: () => undefined
})

describe('menuGroups', () => {
  it('ogni titolo apre un gruppo con le voci che lo seguono', () => {
    const groups = menuGroups([
      { heading: 'Playtest' },
      item('Tavolo'),
      { heading: 'Progetto' },
      item('Informazioni'),
      'sep',
      item('Gestisci')
    ])
    expect(groups.map((g) => [g.heading, g.items.map((i) => i.label)])).toEqual([
      ['Playtest', ['Tavolo']],
      ['Progetto', ['Informazioni', 'Gestisci']]
    ])
  })
  it('salta i gruppi vuoti e le voci prima del primo titolo', () => {
    expect(
      menuGroups([item('Sola'), { heading: 'Vuoto' }, { heading: 'Dati' }, item('Ricarica')])
    ).toEqual([{ heading: 'Dati', items: [expect.objectContaining({ label: 'Ricarica' })] }])
  })
})
