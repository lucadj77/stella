import { describe, expect, it } from 'vitest'
import { freshPieces, mergePiece, planUpdate, renumberDeck, type TtsData } from '../tableUpdate'

const memo = (set: string, n: number): string =>
  JSON.stringify({ stella: { project: 'P', set, n } })
const sheet = (face: string): TtsData => ({
  FaceURL: face,
  BackURL: 'back',
  NumWidth: 10,
  NumHeight: 7
})
const card = (n: number, extra: TtsData = {}): TtsData => ({
  Name: 'Card',
  Nickname: `Carta ${n}`,
  Description: '',
  CardID: 100 + n - 1,
  Memo: memo('Carte', n),
  CustomDeck: { '1': sheet('face1') },
  Transform: {
    posX: 0,
    posY: 1,
    posZ: 0,
    rotX: 0,
    rotY: 180,
    rotZ: 180,
    scaleX: 1,
    scaleY: 1,
    scaleZ: 1
  },
  ...extra
})
const how = { newDeckName: 'P: carte nuove', sets: ['Carte'], partial: false }

describe('aggiornare il tavolo aperto', () => {
  it('raccoglie le carte esportate per etichetta, anche dentro i mazzi', () => {
    const f = freshPieces([{ Name: 'Deck', ContainedObjects: [card(1), card(1), card(2)] }])
    expect(f.get(memo('Carte', 1))).toHaveLength(2)
    expect(f.get(memo('Carte', 2))![0].Nickname).toBe('Carta 2')
  })

  it('prende nome, tag, snap e scala nuovi, tiene posizione e GUID', () => {
    const old = card(1, {
      GUID: 'abc',
      Locked: true,
      Tags: ['vecchio'],
      Transform: { posX: 7, posY: 1, posZ: -3, rotY: 90, scaleX: 1, scaleY: 1, scaleZ: 1 }
    })
    const fresh = card(1, {
      Nickname: 'Nuovo nome',
      AttachedSnapPoints: [{ Position: { x: 0, y: 0, z: 0 } }],
      Transform: { posX: 0, posY: 1, posZ: 0, scaleX: 1.5, scaleY: 1, scaleZ: 1.5 },
      Locked: false
    })
    const m = mergePiece(old, fresh)
    expect(m.Nickname).toBe('Nuovo nome')
    expect(m.GUID).toBe('abc')
    expect(m.Locked).toBe(true)
    expect(m.Tags).toBeUndefined()
    expect(m.AttachedSnapPoints).toHaveLength(1)
    expect(m.Transform).toMatchObject({ posX: 7, posZ: -3, rotY: 90, scaleX: 1.5, scaleZ: 1.5 })
  })

  it('dà un numero solo allo stesso foglio e numeri diversi a fogli diversi', () => {
    const deck: TtsData = {
      Name: 'Deck',
      ContainedObjects: [
        card(1),
        { ...card(2), CardID: 101, CustomDeck: { '1': sheet('altro') } },
        card(3)
      ]
    }
    renumberDeck(deck)
    expect(deck.DeckIDs).toEqual([100, 201, 102])
    expect(Object.keys(deck.CustomDeck as object)).toEqual(['1', '2'])
  })

  it('aggiorna le carte nei mazzi, mette le nuove a parte e segnala le sparite', () => {
    const table: TtsData[] = [
      {
        Name: 'Deck',
        GUID: 'd1',
        Transform: { posX: 4 },
        ContainedObjects: [card(1), card(2), card(9)]
      },
      card(3, { GUID: 'c3' })
    ]
    const fresh = freshPieces([
      {
        Name: 'Deck',
        ContainedObjects: [card(1, { Nickname: 'Cambiata' }), card(2), card(3), card(4), card(5)]
      }
    ])
    const plan = planUpdate(table, fresh, how)
    expect(plan.updated).toBe(1)
    expect(plan.replace.map((r) => r.guid)).toEqual(['d1'])
    const deck = plan.replace[0].data
    expect((deck.ContainedObjects as TtsData[]).map((c) => c.Nickname)).toEqual([
      'Cambiata',
      'Carta 2',
      'Carta 9'
    ])
    expect(deck.DeckIDs).toEqual([100, 101, 108])
    expect(plan.missing).toEqual(['Carta 9'])
    expect(plan.addedCount).toBe(2)
    expect(plan.added).toHaveLength(1)
    expect(plan.added[0]).toMatchObject({ Name: 'Deck', Nickname: 'P: carte nuove' })
  })

  it('senza cambiamenti non tocca nulla', () => {
    const table = [card(1, { GUID: 'c1' })]
    const plan = planUpdate(table, freshPieces([card(1)]), how)
    expect(plan.replace).toEqual([])
    expect(plan.updated).toBe(0)
  })

  it('con un’esportazione parziale o di altri set nulla è sparito', () => {
    const table = [card(9, { GUID: 'c9' })]
    expect(planUpdate(table, freshPieces([card(1)]), { ...how, partial: true }).missing).toEqual([])
    expect(planUpdate(table, freshPieces([card(1)]), { ...how, sets: ['Altro'] }).missing).toEqual(
      []
    )
  })

  it('ricrea nello stesso posto un pezzo che cambia tipo', () => {
    const token = { Name: 'Custom_Token', Memo: memo('Carte', 1), Transform: { scaleX: 2 } }
    const table = [card(1, { GUID: 'c1', Transform: { posX: 5, posZ: 2, scaleX: 1 } })]
    const plan = planUpdate(table, freshPieces([token]), how)
    expect(plan.recreated).toBe(1)
    expect(plan.replace[0].data).toMatchObject({
      Name: 'Custom_Token',
      GUID: 'c1',
      Transform: { posX: 5, posZ: 2, scaleX: 2 }
    })
  })

  it('una carta uscita dal mazzo prende la faccia nuova anche se cambia casella nel foglio', () => {
    // sul tavolo: carta 3 da sola (mazzo aperto), casella 2 del foglio vecchio
    const table = [card(3, { GUID: 'c3' })]
    // la carta 2 è stata tolta: la 3 diventa la seconda carta del foglio nuovo
    const fresh = freshPieces([
      {
        Name: 'Deck',
        ContainedObjects: [
          card(1, { CustomDeck: { '1': sheet('nuovo') } }),
          card(3, { CardID: 101, CustomDeck: { '1': sheet('nuovo') } })
        ]
      }
    ])
    const plan = planUpdate(table, fresh, how)
    expect(plan.updated).toBe(1)
    expect(plan.replace[0].data).toMatchObject({
      GUID: 'c3',
      CardID: 101,
      CustomDeck: { '1': { FaceURL: 'nuovo' } }
    })
  })

  it('stesso foglio con un altro numero e stessa casella: niente da cambiare', () => {
    const table = [card(2, { GUID: 'c2', CardID: 301, CustomDeck: { '3': sheet('face1') } })]
    const plan = planUpdate(table, freshPieces([card(2)]), how)
    expect(plan.replace).toEqual([])
  })

  it('un mazzo con carte di misura nuova prende la scala nuova', () => {
    const table: TtsData[] = [
      {
        Name: 'Deck',
        GUID: 'd1',
        Transform: { posX: 4, scaleX: 1, scaleY: 1, scaleZ: 1 },
        ContainedObjects: [card(1), card(2)]
      }
    ]
    const big = { posX: 0, scaleX: 1.4, scaleY: 1, scaleZ: 1.4 }
    const fresh = freshPieces([
      { Name: 'Deck', ContainedObjects: [card(1, { Transform: big }), card(2, { Transform: big })] }
    ])
    const plan = planUpdate(table, fresh, how)
    expect(plan.replace[0].data.Transform).toMatchObject({ posX: 4, scaleX: 1.4, scaleZ: 1.4 })
  })
})
