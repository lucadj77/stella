import { describe, expect, it } from 'vitest'
import {
  applyVariants,
  cleanPicks,
  conditionOf,
  conditionsOf,
  isPicked,
  lineKey,
  parseVariantLine,
  variantLine,
  computeLine,
  hasVariants,
  effectiveTable,
  mergeEdited,
  parseWhenLine,
  variantsOf,
  type VariantChoice
} from '../tableVariants'

const text = [
  'players 2-4',
  'variant "Modalità" "Base" "Esperta"',
  'variant "Mercato ridotto"',
  'area common "Centro"',
  'grid mercato 0,0 3x3 cell=produzioni',
  'when players = 2',
  '  fill mercato 1,1-2,3 from=@produzioni',
  'when players >= 3',
  '  fill mercato all from=@produzioni',
  'when "Esperta" not "Mercato ridotto"',
  '  supply biglietti/valore=6 0,0',
  '  automation "Bonus"',
  '    on round.start',
  '    message "bonus"',
  'deck produzioni 236,0 name=produzioni'
].join('\n')

const choice = (players: number, picks: VariantChoice['picks'] = {}): VariantChoice => ({
  players,
  picks: cleanPicks(variantsOf(text), picks)
})

describe('table variants', () => {
  it('reads variants and when lines', () => {
    expect(variantsOf(text)).toEqual([
      { name: 'Modalità', options: ['Base', 'Esperta'] },
      { name: 'Mercato ridotto', options: [] }
    ])
    expect(parseWhenLine('when players>=3')).toEqual({
      players: [{ cmp: '>=', value: 3 }],
      on: [],
      off: []
    })
    expect(parseWhenLine('when banana')).toBeNull()
  })

  it('keeps only the lines of the chosen case', () => {
    const two = effectiveTable(text, choice(2)).lines
    expect(two).toContain('fill mercato 1,1-2,3 from=@produzioni')
    expect(two).not.toContain('fill mercato all from=@produzioni')
    expect(two.some((l) => l.startsWith('supply'))).toBe(false)
    expect(two.some((l) => l.startsWith('variant'))).toBe(false)
    const hard = effectiveTable(text, choice(3, { Modalità: 'Esperta' })).lines
    expect(hard).toContain('fill mercato all from=@produzioni')
    expect(hard).toContain('supply biglietti/valore=6 0,0')
    // l'automazione esce dal blocco con la sua rientranza
    expect(hard).toContain('automation "Bonus"')
    expect(hard).toContain('  on round.start')
    const off = effectiveTable(text, choice(3, { Modalità: 'Esperta', 'Mercato ridotto': true }))
    expect(off.lines.some((l) => l.startsWith('supply'))).toBe(false)
  })

  it('puts edited lines back in their blocks and keeps the other cases', () => {
    const c = choice(2)
    const eff = effectiveTable(text, c).lines
    const edited = eff
      .map((l) => (l.startsWith('fill') ? 'fill mercato 1,1-2,2 from=@produzioni' : l))
      .concat(['piece cube:red 10,10'])
      .join('\n')
    const out = mergeEdited(text, c, edited)
    expect(out).toContain('when players = 2\n  fill mercato 1,1-2,2 from=@produzioni')
    expect(out).toContain('when players >= 3\n  fill mercato all from=@produzioni')
    expect(out).toContain('variant "Modalità" "Base" "Esperta"')
    expect(out).toContain('    on round.start')
    expect(out).toContain('\npiece cube:red 10,10')
    // la scelta di prima letta di nuovo dà il testo modificato
    expect(effectiveTable(out, c).lines.join('\n')).toBe(edited)
  })

  it('moves a line into a when block (Only if…)', () => {
    const c = choice(3)
    const eff = effectiveTable(text, c).lines.join('\n')
    const out = mergeEdited(text, c, eff, (l) =>
      l.startsWith('deck produzioni') ? 'when "Esperta"' : undefined
    )
    expect(out).toContain('when "Esperta"\n  deck produzioni 236,0 name=produzioni')
  })
})

describe('calcoli', () => {
  const v = [
    { name: 'Modalità', options: ['Base', 'Esperta'] },
    { name: 'Mercato ridotto', options: [] }
  ]
  const ch = { players: 3, picks: { Modalità: 'Esperta', 'Mercato ridotto': true } }
  it('computes braces, formulas and variant fields', () => {
    expect(computeLine('supply cube:red 0,0 count={players * 3}', v, ch).text).toBe(
      'supply cube:red 0,0 count=9'
    )
    expect(computeLine('hand "Mano" from=@d count==IF({players} = 2; 4; 3)', v, ch).text).toBe(
      'hand "Mano" from=@d count=3'
    )
    expect(computeLine('deck E 0,0 where=modo={variant "Modalità"}', v, ch).text).toBe(
      'deck E 0,0 where=modo=Esperta'
    )
    expect(
      computeLine('  message "Si gioca {variant \\"Modalità\\"} in {players}"', v, ch).text
    ).toBe('  message "Si gioca Esperta in {players}"')
    expect(computeLine('count==IF({variant "Mercato ridotto"} = 1; 2; 5)', v, ch).text).toBe(
      'count=2'
    )
    expect(computeLine('  if hand >= =MAX(2; {round})', v, ch).text).toBe(
      '  if hand >= =MAX(2; {round})'
    )
    expect(hasVariants('supply x 0,0 count={players * 2}')).toBe(true)
    expect(hasVariants('  message "{players}"')).toBe(false)
  })
  it('keeps the calculations when the editor writes the values back', () => {
    const text =
      'players 2-4\nsupply cube:red 0,0 count={players * 3}\nround max==IF({players} = 2; 6; 5)'
    const choice = { players: 2, picks: {} }
    expect(effectiveTable(text, choice).lines).toEqual([
      'players 2-4',
      'supply cube:red 0,0 count=6',
      'round max=6'
    ])
    // invariato
    expect(mergeEdited(text, choice, 'players 2-4\nsupply cube:red 0,0 count=6\nround max=6')).toBe(
      text
    )
    // spostato: il calcolo resta
    expect(
      mergeEdited(text, choice, 'players 2-4\nsupply cube:red 10,5 count=6\nround max=6')
    ).toBe(
      'players 2-4\nsupply cube:red 10,5 count={players * 3}\nround max==IF({players} = 2; 6; 5)'
    )
  })
})

describe('editing the variants', () => {
  const text = [
    'players 2-4',
    'variant "Mode" "Base" "Expert"',
    'variant "Small market"',
    'when "Expert" not "Small market"',
    '  piece cube:red 0,0',
    'automation "A"',
    '  if variant "Expert"',
    '  message "{variant \\"Mode\\"}"',
    'deck X 0,0'
  ].join('\n')
  it('renames names and options where they are used', () => {
    const out = applyVariants(text, [
      { name: 'Level', options: ['Base', 'Hard'], was: 'Mode', wasOptions: ['Base', 'Expert'] },
      { name: 'Tiny market', options: [], was: 'Small market', wasOptions: [] },
      { name: 'Fast', options: [] }
    ])
    expect(out.split('\n')).toEqual([
      'players 2-4',
      'variant "Level" "Base" "Hard"',
      'variant "Tiny market"',
      'variant "Fast"',
      'when "Hard" not "Tiny market"',
      '  piece cube:red 0,0',
      'automation "A"',
      '  if variant "Hard"',
      '  message "{variant \\"Level\\"}"',
      'deck X 0,0'
    ])
  })
  it('finds the condition of each element line', () => {
    const conds = conditionsOf(text, {
      players: 2,
      picks: { Mode: 'Expert', 'Small market': false }
    })
    expect(conditionOf('piece cube:red 0,0', conds)).toBe('"Expert" not "Small market"')
    expect(conditionOf('piece cube:red 10,5', conds)).toBe('"Expert" not "Small market"')
    expect(conditionOf('deck X 0,0', conds)).toBeNull()
  })
  it('moves an element into a when block with place', () => {
    const t = 'players 2-4\ndeck X 0,0\npiece cube:red 0,0'
    const out = mergeEdited(
      t,
      { players: 2, picks: {} },
      'players 2-4\ndeck X 0,0\npiece cube:red 0,0',
      (l) => (l.startsWith('piece') ? 'when players = 2' : undefined)
    )
    expect(out).toBe('players 2-4\ndeck X 0,0\nwhen players = 2\n  piece cube:red 0,0')
  })
})

describe('lines with comments', () => {
  it('moves a commented element into its block and keeps the comment of a when line', () => {
    const t = 'players 2-4\narea player "Aia"\ngrid aia 0,0 3x3 cell=animali // aia\nhand "Mano"'
    const out = mergeEdited(t, { players: 2, picks: {} }, t, (l) =>
      lineKey(l) === 'grid aia 0,0 3x3 cell=animali' ? 'when players = 2' : undefined
    )
    expect(out).toBe(
      'players 2-4\narea player "Aia"\nwhen players = 2\n  grid aia 0,0 3x3 cell=animali // aia\nhand "Mano"'
    )
    const t2 = 'players 2-4\nwhen players = 2 // in due\n  piece cube:red 0,0 // rosso'
    expect(
      mergeEdited(t2, { players: 2, picks: {} }, 'players 2-4\npiece cube:red 0,0 // rosso')
    ).toBe(t2)
    const conds = conditionsOf(t2, { players: 2, picks: {} })
    expect(conditionOf('piece cube:red 0,0', conds)).toBe('players = 2')
  })
})

describe('variants tied to a number of players', () => {
  it('reads, writes and applies `when players` on a variant line', () => {
    const v = parseVariantLine('variant "Scopone" when players = 4 // solo in quattro')!
    expect(v).toEqual({ name: 'Scopone', options: [], when: 'players = 4' })
    expect(variantLine(v)).toBe('variant "Scopone" when players = 4')
    expect(parseVariantLine('variant "X" when "Y"')).toBeNull()
    const picks = { Scopone: true }
    expect(isPicked('Scopone', [v], { players: 4, picks })).toBe(true)
    expect(isPicked('Scopone', [v], { players: 2, picks })).toBe(false)
    const text =
      'players 2-4\nvariant "Scopone" when players = 4\nwhen "Scopone"\n  hand "Mano" from=@m count=9\nwhen not "Scopone"\n  hand "Mano" from=@m count=3'
    expect(effectiveTable(text, { players: 2, picks }).lines).toEqual([
      'players 2-4',
      'hand "Mano" from=@m count=3'
    ])
    expect(effectiveTable(text, { players: 4, picks }).lines).toEqual([
      'players 2-4',
      'hand "Mano" from=@m count=9'
    ])
  })
})

describe('changes made inside a case', () => {
  const t = [
    'players 2-4',
    'variant "Durata" "Normale" "Breve"',
    'grid mercato 0,0 1x4',
    'turns first=random',
    'round "Giorno" max=6',
    'step "Incassa"',
    'automation "Incasso"',
    '  on step.start "Incassa"',
    '  counter @monete +2'
  ].join('\n')
  const eff = (picks: Record<string, string | boolean>, players = 2): string =>
    effectiveTable(t, { players, picks }).lines.join('\n')
  it('splits a changed flow line between the case and the others', () => {
    const choice = { players: 2, picks: { Durata: 'Breve' } }
    const edited = eff({ Durata: 'Breve' }).replace('max=6', 'max=4')
    const out = mergeEdited(t, choice, edited, undefined, { cond: '"Breve"', neg: 'not "Breve"' })
    expect(out).toContain(
      'when not "Breve"\n  round "Giorno" max=6\nwhen "Breve"\n  round "Giorno" max=4'
    )
    expect(effectiveTable(out, { players: 2, picks: { Durata: 'Breve' } }).lines).toContain(
      'round "Giorno" max=4'
    )
    expect(effectiveTable(out, { players: 2, picks: { Durata: 'Normale' } }).lines).toContain(
      'round "Giorno" max=6'
    )
  })
  it('puts a new cell rule only in the case', () => {
    const choice = { players: 2, picks: {} }
    const edited = eff({}).replace(
      'grid mercato 0,0 1x4',
      'grid mercato 0,0 1x4\ncell mercato 1,4 accepts=none'
    )
    const out = mergeEdited(t, choice, edited, undefined, {
      cond: 'players = 2',
      neg: 'players >= 3'
    })
    expect(out).toContain('when players = 2\n  cell mercato 1,4 accepts=none')
    expect(effectiveTable(out, { players: 3, picks: {} }).lines.join('\n')).not.toContain(
      'cell mercato'
    )
  })
  it('keeps a removed line for the other cases, and a new automation whole', () => {
    const choice = { players: 2, picks: { Durata: 'Breve' } }
    const edited =
      eff({ Durata: 'Breve' }).replace('step "Incassa"\n', '') +
      '\nautomation "Breve"\n  on game.start\n  message "Partita breve"'
    const out = mergeEdited(t, choice, edited, undefined, { cond: '"Breve"', neg: 'not "Breve"' })
    expect(out).toContain('when not "Breve"\n  step "Incassa"')
    expect(out).toContain(
      'when "Breve"\n  automation "Breve"\n    on game.start\n    message "Partita breve"'
    )
    const short = effectiveTable(out, { players: 2, picks: { Durata: 'Breve' } }).lines
    expect(short).not.toContain('step "Incassa"')
    expect(short).toContain('  on game.start')
  })
  it('changes an indented automation line for every case', () => {
    const choice = { players: 2, picks: {} }
    const edited = eff({}).replace('+2', '+3')
    const out = mergeEdited(t, choice, edited, undefined, {
      cond: 'players = 2',
      neg: 'players >= 3'
    })
    expect(out).toContain('automation "Incasso"\n  on step.start "Incassa"\n  counter @monete +3')
    expect(out).not.toContain('when')
  })
  it('does not split a line the editor only writes differently', () => {
    const t2 = t.replace('turns first=random', 'turns first=random')
    const choice = { players: 2, picks: {} }
    const base = eff({}).replace('turns first=random', 'turns')
    const edited = base.replace(
      'grid mercato 0,0 1x4',
      'grid mercato 0,0 1x4\ncell mercato 1,4 accepts=none'
    )
    const out = mergeEdited(t2, choice, edited, undefined, {
      cond: 'players = 2',
      neg: 'players >= 3',
      base
    })
    expect(out).toContain('when players = 2\n  cell mercato 1,4 accepts=none')
    expect(out.match(/^\s*turns/gm)).toHaveLength(1)
    expect(out).not.toContain('players >= 3')
  })
  it('keeps the calculations of an element changed only in a case', () => {
    const t3 = `players 2-4
variant "Maestri"
area common "Centro"
deck Artigiani 300,24 name=artigiani where=giocatori<={players}`
    const choice = { players: 4, picks: { Maestri: true } }
    // l'editor scrive le due versioni: quella del caso e quella di prima per gli altri casi
    const edited = `players 2-4
area common "Centro"
deck Artigiani 300,24 name=artigiani where=giocatori<=4 with=Maestri
deck Artigiani 300,24 name=artigiani where=giocatori<=4`
    const out = mergeEdited(t3, choice, edited, (l) =>
      l.includes('with=') ? 'when "Maestri"' : 'when not "Maestri"'
    )
    expect(out).toContain(
      'when "Maestri"\n  deck Artigiani 300,24 name=artigiani where=giocatori<={players} with=Maestri'
    )
    expect(out).toContain(
      'when not "Maestri"\n  deck Artigiani 300,24 name=artigiani where=giocatori<={players}'
    )
  })

  it('does not duplicate a «Solo se…» element when its variant is off', () => {
    const file = [
      'players 2-4',
      'variant "Mecenati"',
      '',
      'area common "Mostra"',
      'card Tabellone/1 0,0',
      'when "Mecenati"',
      '  deck Mecenati/1?side=back 580,0 count=5 name=mecenati',
      'supply Gettoni/1 510,110 "Fiorini"',
      '',
      'area player "Sala"',
      'hand "Mano"',
      'when "Mecenati"',
      '  hand "Mecenate" from=@mecenati count=1'
    ].join('\n')
    // l'editor mostra anche gli elementi spenti, con il loro «Solo se…»
    const edited = file
      .split('\n')
      .filter((l) => !/^(variant|when)/.test(l))
      .map((l) => l.trim())
      .join('\n')
    const place = (l: string): string | undefined =>
      /Mecenat/.test(l) ? 'when "Mecenati"' : undefined
    for (const on of [true, false]) {
      let t = file
      for (let k = 0; k < 3; k++)
        t = mergeEdited(t, { players: 2, picks: { Mecenati: on } }, edited, place)
      expect(t).toBe(file)
    }
    // cambiato da spento: la riga si aggiorna al suo posto
    const moved = edited.replace('580,0', '600,0')
    const out = mergeEdited(file, { players: 2, picks: { Mecenati: false } }, moved, place)
    expect(out.match(/deck Mecenati/g)).toHaveLength(1)
    expect(out).toContain('when "Mecenati"\n  deck Mecenati/1?side=back 600,0')
  })
})
