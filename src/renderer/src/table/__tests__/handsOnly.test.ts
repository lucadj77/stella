import { describe, expect, it } from 'vitest'
import { parseTableSchema } from '../../../../shared/tableSchema'
import { layoutTable } from '../start'

const schema = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  return parseTableSchema(
    lines,
    lines.map(() => 0)
  )
}

const layout = (text: string, players = 3): ReturnType<typeof layoutTable> =>
  layoutTable(schema(text), players, [], [], (n) => `P${n + 1}`)

describe('mani senza area del giocatore', () => {
  it('ogni posto ha la sua mano, senza riquadri sul tavolo', () => {
    const l = layout('hand "Mano" from=@carte count=5')
    expect(l.hands.map((h) => h.zone)).toEqual(['hand:0:Mano', 'hand:1:Mano', 'hand:2:Mano'])
    expect(l.frames).toEqual([])
    expect(l.deals.map((d) => [d.deck, d.spots.length, d.spots[0].zone])).toEqual([
      ['carte', 5, 'hand:0:Mano'],
      ['carte', 5, 'hand:1:Mano'],
      ['carte', 5, 'hand:2:Mano']
    ])
  })
  it("una mano in un'area comune con altro: l'area resta, le mani sono di tutti", () => {
    const l = layout('area common "Centro"\nzone 0,0 40x30\nhand "Mano"', 2)
    expect(l.frames).toHaveLength(1)
    expect(l.hands.map((h) => h.zone)).toEqual(['hand:0:Mano', 'hand:1:Mano'])
  })
  it("un'area del giocatore con solo la mano non disegna riquadri vuoti", () => {
    const l = layout('area common\nzone 0,0 40x30\narea player\nhand "Mano"', 2)
    expect(l.frames.map((f) => f.seat)).toEqual([null])
    expect(l.hands.map((h) => h.zone)).toEqual(['hand:0:Mano', 'hand:1:Mano'])
  })
  it("un'area del giocatore con altro resta com'era", () => {
    const l = layout('area player "Plancia"\nzone 0,0 40x30\nhand "Mano"', 2)
    expect(l.frames.map((f) => f.seat)).toEqual([0, 1])
    expect(l.hands.map((h) => h.zone)).toEqual(['hand:0:Mano', 'hand:1:Mano'])
  })
})
