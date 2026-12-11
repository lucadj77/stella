import { describe, expect, it } from 'vitest'
import {
  buildRecord,
  countKnown,
  deckOrder,
  describe as describeObj,
  dieFace,
  notebookAdditions,
  playtestJsonl,
  playtestMarkdown,
  tableRecordFromJsonl,
  playtestDieMemo,
  playtestMemo,
  type PlaytestCatalog,
  type PlaytestObj,
  type PlaytestEvent
} from '../playtest'

const FACE =
  'file:////Users/me/Library/Tabletop Simulator/Saves/Saved Objects/Gioco/images/carte_faces_1.png'
const catalog: PlaytestCatalog = {
  project: 'Gioco',
  sets: [
    {
      name: 'carte',
      stem: 'carte',
      rows: [
        { n: 1, id: 'A1', name: 'Alfa', count: 2 },
        { n: 2, id: 'B2', name: 'Beta', count: 0 },
        { n: 3, id: 'C3', name: 'Gamma', count: 1 }
      ]
    }
  ]
}
const card = (guid: string, slot: number): PlaytestObj => ({
  guid,
  type: 'Card',
  name: '',
  cardId: 100 + slot,
  face: FACE
})
const deck = (count: number): PlaytestObj => ({ guid: 'd1', type: 'Deck', name: 'carte', count })
let clock = Date.parse('2026-12-05T13:00:00Z')
const at = (): string => new Date((clock += 1000)).toISOString()
const ev = (e: Omit<PlaytestEvent, 'at'>): PlaytestEvent => ({ at: at(), ...e })

describe('riconoscimento dei componenti', () => {
  it('usa l’etichetta nascosta, poi l’immagine e la posizione nel foglio', () => {
    const memo = { guid: 'x', type: 'Card', memo: playtestMemo('Gioco', 'carte', 3) }
    expect(describeObj(memo, catalog, 'it').label).toBe('Gamma')
    // la posizione 1 è la seconda carta esportata: la riga 2 ha 0 copie e non c'è
    expect(describeObj(card('y', 1), catalog, 'it')).toMatchObject({
      ref: 'carte/C3',
      label: 'Gamma'
    })
    expect(describeObj({ guid: 'z', type: 'Dice', model: 'Die_6' }, catalog, 'it').label).toBe(
      'd6 z'
    )
    expect(describeObj({ guid: 'p', type: 'Figurine' }, catalog, 'it').label).toBe('meeple p')
  })

  it('riconosce i dadi esportati da Stella, dall’etichetta o dall’immagine', () => {
    const dice: PlaytestCatalog = {
      ...catalog,
      sets: [...catalog.sets, { name: 'Dado', stem: 'Dado', rows: [] }]
    }
    const byMemo = {
      guid: 'm',
      type: 'Dice',
      name: 'Dado',
      memo: playtestDieMemo('Gioco', 'Dado', 1)
    }
    expect(describeObj(byMemo, dice, 'it')).toMatchObject({
      ref: 'Dado/die1',
      label: 'Dado',
      kind: 'die',
      known: true
    })
    const url = FACE.replace('carte_faces_1', 'Dado_die_2')
    expect(describeObj({ guid: 'u', type: 'Dice', face: url }, dice, 'it')).toMatchObject({
      label: 'Dado 2',
      kind: 'die',
      known: true
    })
    expect(countKnown([{ face: url }], dice).sets).toEqual([{ name: 'Dado', count: 1 }])
  })

  it('pedine e meeple di Tabletop Simulator col loro colore', () => {
    const pawn = {
      guid: 'p1',
      type: 'Generic',
      model: 'PlayerPawn',
      tint: { r: 0.85, g: 0.1, b: 0.1 }
    }
    expect(describeObj(pawn, catalog, 'it').label).toBe('pedina rossa')
    expect(describeObj(pawn, catalog, 'en').label).toBe('red pawn')
    const meeple = { guid: 'm1', type: 'Figurine', tint: { r: 0.12, g: 0.53, b: 1 } }
    expect(describeObj(meeple, catalog, 'it').label).toBe('meeple blu')
    // con un nome dato in TTS vale il nome
    expect(describeObj({ ...pawn, name: 'Capitano' }, catalog, 'it').label).toBe('Capitano')
  })

  it('il lancio di un dado di Stella dà il nome della faccia', () => {
    const dice: PlaytestCatalog = {
      ...catalog,
      sets: [
        ...catalog.sets,
        {
          name: 'Die',
          stem: 'Die',
          die: 'd6',
          rows: ['wheat', 'carrot', 'corn', 'apple', 'grape', '6'].map((name, k) => ({
            n: k + 1,
            id: String(k + 1),
            name,
            count: 1
          }))
        }
      ]
    }
    const die = (value: number): PlaytestObj => ({
      guid: 'd',
      type: 'Dice',
      name: 'Die',
      memo: playtestDieMemo('Gioco', 'Die', 1),
      value
    })
    expect(dieFace(die(1), dice)).toBe('wheat')
    expect(dieFace(die(5), dice)).toBe('grape')
    // un nome che è solo un numero lascia il valore
    expect(dieFace(die(6), dice)).toBe('6')
    expect(dieFace({ guid: 'x', type: 'Dice', value: 3 }, dice)).toBe('3')
  })

  it('con l’ordine del mazzo salvato riconosce anche i fogli successivi', () => {
    const order = deckOrder({
      ObjectStates: [{ ContainedObjects: [{ CardID: 100 }, { CardID: 100 }, { CardID: 200 }] }]
    })
    expect(order).toEqual(['1:0', '2:0'])
    const c = { ...card('k', 0), cardId: 300, face: FACE.replace('_faces_1', '_faces_2') }
    expect(describeObj(c, { ...catalog, deckOrders: { carte: order } }, 'it').label).toBe('Gamma')
  })

  it('conta i componenti del progetto sul tavolo', () => {
    const other = { face: 'file:///altro/images/carte_faces_1.png', cardId: 100 }
    expect(countKnown([card('a', 0), card('b', 1), other], catalog).sets).toEqual([
      { name: 'carte', count: 2 }
    ])
  })
})

describe('dagli eventi alle mosse', () => {
  it('due pedine dello stesso colore: la seconda porta anche il GUID', () => {
    const pawn = (guid: string): PlaytestObj => ({
      guid,
      type: 'Generic',
      model: 'PlayerPawn',
      tint: { r: 0.85, g: 0.1, b: 0.1 }
    })
    const r = buildRecord(
      'Gioco',
      [
        ev({ ev: 'pickup', player: 'Red', obj: pawn('a1') }),
        ev({ ev: 'drop', player: 'Red', obj: pawn('a1') }),
        ev({ ev: 'pickup', player: 'Red', obj: pawn('b2') }),
        ev({ ev: 'drop', player: 'Red', obj: pawn('b2') })
      ],
      catalog,
      'it'
    )
    expect(r.actions.map((a) => a.label)).toEqual(['pedina rossa', 'pedina rossa b2'])
  })

  const events: PlaytestEvent[] = [
    ev({ ev: 'color', player: 'Red', pname: 'Luca' }),
    ev({ ev: 'leave', from: deck(3), obj: card('c1', 0) }),
    ev({ ev: 'leave', from: deck(3), obj: card('c1', 0) }),
    ev({ ev: 'drop', player: 'Red', obj: card('c1', 0) }),
    ev({ ev: 'randomize', player: 'Red', obj: deck(2) }),
    ev({ ev: 'randomize', player: 'Red', obj: deck(2) }),
    ev({ ev: 'leave', from: deck(2), obj: card('c2', 1) }),
    ev({ ev: 'enterZone', zoneType: 'Hand', zone: 'h1', obj: card('c2', 1) }),
    ev({ ev: 'note', player: 'Red', text: 'note: troppo forte', shared: false }),
    ev({ ev: 'roll', player: 'Red', obj: { guid: 'dd', type: 'Dice', model: 'Die_6', value: 4 } }),
    ev({ ev: 'notebook', tabs: [{ title: 'Red', color: 'Red', body: 'vecchio\nnuovo appunto' }] })
  ]
  events.unshift({
    at: events[0].at,
    ev: 'notebook-start',
    tabs: [{ title: 'Red', color: 'Red', body: 'vecchio' }]
  })
  const r = buildRecord('Gioco', events, catalog, 'it')

  it('pescate, mescolate, note e tiri in ordine', () => {
    expect(r.actions.map((a) => a.action)).toEqual([
      'draw',
      'shuffle',
      'draw',
      'note',
      'roll',
      'notebook'
    ])
    expect(r.actions[0].text).toBe(
      'Luca (Red) pesca «Alfa» dal mazzo carte e la mette sul tavolo (nel mazzo ne restano 2)'
    )
    expect(r.actions[2]).toMatchObject({ to: 'hand:Red', hidden: true })
    expect(r.actions[4].text).toBe('Luca (Red) tira d6 dd: esce 4')
    expect(r.actions[5].note).toBe('nuovo appunto')
    expect(r.hands).toEqual({ Red: ['Gamma (C3)'] })
    expect(r.names).toEqual({ Red: 'Luca' })
  })

  it('riassunto con le note anche tra le mosse', () => {
    const md = playtestMarkdown(r, 'x.jsonl', 'it')
    expect(md).toContain('## Note')
    expect(md).toContain('troppo forte [vai alla mossa 4](#mossa-4)')
    expect(md).toMatch(/^4\. \d\d:\d\d:\d\d 📝 Luca \(Red\), nota privata in chat: troppo forte$/m)
    expect(md).toContain('- Red: Gamma (C3)')
    expect(md).toContain('Giocatori: Luca (Red)')
    expect(md).toContain('| Luca (Red) |')
  })

  it('log: una riga per mossa, più inizio e fine', () => {
    const lines = playtestJsonl(r, 'Stella')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
    expect(lines).toHaveLength(r.actions.length + 2)
    expect(lines[0]).toMatchObject({ action: 'start', game: 'Gioco' })
    expect(lines[lines.length - 1].action).toBe('end')
  })
})

it('nove carte prese insieme, girate e posate: una riga sola', () => {
  const names = Array.from({ length: 9 }, (_, i) => ({
    n: i + 1,
    id: `P${i + 1}`,
    name: `Carta ${i + 1}`,
    count: 1
  }))
  const cat: PlaytestCatalog = {
    project: 'Gioco',
    sets: [{ name: 'carte', stem: 'carte', rows: names }]
  }
  const cards = names.map((_, i) => card(`g${i}`, i))
  const events: PlaytestEvent[] = [
    ...cards.map((c, i) => ev({ ev: 'leave', from: deck(69 - i), obj: c })),
    ...cards.map((c) => ev({ ev: 'flip', player: 'White', obj: c, flip: 0 })),
    ...cards.map((c) => ev({ ev: 'drop', player: 'White', obj: { ...c, down: false } }))
  ]
  // nella stessa frazione di secondo, come succede in TTS
  for (const e of events) e.at = events[0].at
  const r = buildRecord('Gioco', events, cat, 'it')
  expect(r.actions.map((a) => a.action)).toEqual(Array(9).fill('draw'))
  const md = playtestMarkdown(r, 'x.jsonl', 'it')
  expect(md).toContain(
    'White pesca 9 carte dal mazzo carte e le mette sul tavolo scoperte (nel mazzo ne restano 60): «Carta 1», «Carta 2»'
  )
  expect(md).toContain('(mosse 1–9)')
  expect(md).not.toMatch(/^2\. /m)
})

it('carte scoperte prese dal tavolo: nominate e in una riga', () => {
  const events: PlaytestEvent[] = []
  for (const [g, slot] of [
    ['t1', 0],
    ['t2', 1]
  ] as const) {
    events.push(ev({ ev: 'pickup', player: 'Red', obj: { ...card(g, slot), down: false } }))
    events.push(
      ev({ ev: 'enterZone', zoneType: 'Hand', zone: 'h', zoneColor: 'Red', obj: card(g, slot) })
    )
  }
  events.push(ev({ ev: 'pickup', player: 'Red', obj: { ...card('t3', 0), down: true } }))
  events.push(
    ev({ ev: 'enterZone', zoneType: 'Hand', zone: 'h', zoneColor: 'Red', obj: card('t3', 0) })
  )
  const md = playtestMarkdown(buildRecord('Gioco', events, catalog, 'it'), 'x.jsonl', 'it')
  expect(md).toContain('Red prende in mano 2 carte: «Alfa», «Gamma» (mosse 1–2)')
  expect(md).toMatch(/^3\. .* Red prende in mano una carta$/m)
})

it('notebook: solo il testo aggiunto durante la prova', () => {
  expect(
    notebookAdditions(
      [{ title: 'A', color: 'Red', body: 'uno' }],
      [
        { title: 'A', color: 'Red', body: 'uno' },
        { title: 'B', color: 'Blue', body: 'due' }
      ]
    )
  ).toEqual([{ color: 'Blue', title: 'B', text: 'due' }])
})

it('table automations are not players: own section in the summary', () => {
  const t = '2026-12-09T10:00:00.000Z'
  const md = playtestMarkdown(
    {
      game: 'Bottega',
      started: t,
      ended: t,
      table: 'Bottega',
      names: {},
      hands: {},
      actions: [
        { n: 1, time: t, player: 'Anna', action: 'draw', text: 'Anna pesca' },
        { n: 2, time: t, auto: 'Incasso', action: 'auto', text: '⚙ Incasso' },
        { n: 3, time: t, auto: 'Incasso', action: 'move', text: 'monete +2' },
        // log vecchi: l'automazione come giocatore
        { n: 4, time: t, player: '⚙ Riempi il mercato', action: 'move', text: 'carta' }
      ]
    },
    'x.jsonl',
    'it'
  )
  expect(md).toContain('Giocatori: Anna.')
  expect(md).not.toMatch(/^\| ⚙/m)
  expect(md).toContain('## Automazioni')
  expect(md).toContain('| Incasso | 1 | 1 |')
  expect(md).toContain('| Riempi il mercato | 0 | 1 |')
})

it('end-of-game answers: a table in the summary, kept in the log', () => {
  const t = '2026-12-12T10:00:00.000Z'
  const r = {
    game: 'Bottega',
    started: t,
    ended: t,
    table: 'Bottega',
    names: {},
    hands: {},
    actions: [
      { n: 1, time: t, player: 'Anna', action: 'feedback' as const, text: 'Anna ha risposto' }
    ],
    feedback: {
      questions: [
        { text: 'Divertente?', kind: 'scale' as const, min: 1, max: 5 },
        { text: 'Rigiocheresti?', kind: 'choice' as const, options: ['Sì', 'No'] },
        { text: 'Cosa cambieresti?', kind: 'text' as const }
      ],
      answers: [
        { player: 'Anna', values: [4, 'Sì', 'meno | carte'] },
        { player: 'Bruno', values: [3, null, null] }
      ]
    }
  }
  const md = playtestMarkdown(r, 'x.jsonl', 'it')
  expect(md).toContain('## Domande di fine partita')
  expect(md).toContain('| Domanda | Anna | Bruno | Media |')
  expect(md).toContain('| Divertente? (1-5) | 4 | 3 | 3.5 |')
  expect(md).toContain('| Rigiocheresti? | Sì | – | – |')
  expect(md).toContain('| Cosa cambieresti? | meno \\| carte | – | – |')
  // la mossa delle risposte non conta come spostamento
  expect(md).toContain('| Anna | 0 | 0 | 0 | 0 | 0 |')
  expect(tableRecordFromJsonl(playtestJsonl(r, 'Stella table'))?.feedback).toEqual(r.feedback)
})
