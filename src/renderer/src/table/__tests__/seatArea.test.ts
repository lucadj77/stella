import { describe, expect, it } from 'vitest'
import { parseTableSchema } from '../../../../shared/tableSchema'
import { seatArea } from '../start'

const area = (text: string): ReturnType<typeof parseTableSchema>['areas'][number] => {
  const lines = text.split('\n')
  return parseTableSchema(
    lines,
    lines.map(() => 0)
  ).areas[0]
}

describe('seatArea', () => {
  it('gives each seat its own set and its own rows', () => {
    const a = area(
      'area player\ndeck {seat:Rosso|Verde} 0,0\ndeck Carte 80,0 where=Giocatore={seat}\npiece cube:{color} 0,0'
    )
    const second = seatArea(a, 1, '#2f6fde')
    expect(second.setup.items[0]).toMatchObject({ card: 'Verde/1' })
    expect(second.extras[1]?.where?.value).toBe('2')
    expect(second.tokens[0]?.ref).toBe('@cube:#2f6fde')
    // oltre la lista il posto non ha niente
    expect(seatArea(a, 2, '').setup.items[0]).toMatchObject({ card: '/1' })
  })
})
