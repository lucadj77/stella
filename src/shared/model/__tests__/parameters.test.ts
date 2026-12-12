import { describe, expect, it } from 'vitest'
import { bindCard, rowToCard, substituteFields } from '../bind'
import { normalizeTemplate } from '../normalize'
import type { TextLayer } from '../template'
import { variableFields, type Variables } from '../variables'

const variables: Variables = {
  raccogli: { type: 'text', text: '[Raccogli {1}]{.keyword}: pesca {1} carte' },
  scambio: { type: 'text', text: 'Dai {1}, ricevi {2}' },
  doppio: { type: 'text', text: '{raccogli:{1}} e {scambio:{1}:{2}}' },
  moneta: { type: 'text', text: '[{1}]{bg=circle}' },
  pesca: { type: 'text', text: 'prendi {1} {1|carta|carte}' },
  dai: { type: 'text', text: '{1|una moneta|{1} monete|niente}, {2} {2|legno|legni}' }
}
const fields = { ...variableFields(variables), forza: '3' }

describe('variabili con parametri', () => {
  it('mette i parametri al posto di {1}, {2}', () => {
    expect(substituteFields('{raccogli:2}', fields)).toBe('[Raccogli 2]{.keyword}: pesca 2 carte')
    expect(substituteFields('A {scambio:3:1} B {moneta:5}', fields)).toBe(
      'A Dai 3, ricevi 1 B [5]{bg=circle}'
    )
  })

  it('accetta un campo come parametro e più usi nello stesso testo', () => {
    expect(substituteFields('{moneta:{forza}} {moneta:1}', fields)).toBe(
      '[3]{bg=circle} [1]{bg=circle}'
    )
  })

  it('richiama altre variabili con parametri', () => {
    expect(substituteFields('{doppio:4:2}', fields)).toBe(
      '[Raccogli 4]{.keyword}: pesca 4 carte e Dai 4, ricevi 2'
    )
  })

  it('{1|carta|carte} sceglie il singolare con 1, il plurale altrimenti', () => {
    expect(substituteFields('{pesca:1}', fields)).toBe('prendi 1 carta')
    expect(substituteFields('{pesca:3}', fields)).toBe('prendi 3 carte')
    // un parametro che non è un numero (la X di un glossario) prende il plurale
    expect(substituteFields('{pesca:X}', fields)).toBe('prendi X carte')
    // senza terza forma lo zero è plurale
    expect(substituteFields('{pesca:0}', fields)).toBe('prendi 0 carte')
    expect(substituteFields('{pesca:{forza}}', { ...fields, forza: '1' })).toBe('prendi 1 carta')
  })

  it('la terza forma vale per lo zero, e le forme possono contenere il parametro', () => {
    expect(substituteFields('{dai:1:1}', fields)).toBe('una moneta, 1 legno')
    expect(substituteFields('{dai:4:2}', fields)).toBe('4 monete, 2 legni')
    expect(substituteFields('{dai:0:2}', fields)).toBe('niente, 2 legni')
  })

  it('\\: è un due punti scritto', () => {
    expect(substituteFields('{scambio:a\\:b:c}', fields)).toBe('Dai a:b, ricevi c')
  })

  it('un parametro che manca resta vuoto e si segnala', () => {
    const missing: string[] = []
    expect(substituteFields('{scambio:3}', fields, {}, (n, i) => missing.push(`${n}${i}`))).toBe(
      'Dai 3, ricevi '
    )
    expect(substituteFields('{moneta}', fields, {}, (n, i) => missing.push(`${n}${i}`))).toBe(
      '[]{bg=circle}'
    )
    expect(missing).toEqual(['scambio2', 'moneta1'])
  })

  it('lascia stare i nomi sconosciuti e le immagini con attributi', () => {
    expect(substituteFields('{boh:2} {spada tint=red}', fields)).toBe('{boh:2} {spada tint=red}')
  })

  it('sulla carta segnala il parametro mancante', () => {
    const t = normalizeTemplate({
      name: 't',
      front: [{ type: 'text', name: 'testo', text: '{scambio:1}' }]
    })
    const bound = bindCard(t, rowToCard([], []), { variables })
    expect((bound.template.front[0] as TextLayer).text).toBe('Dai 1, ricevi ')
    expect(bound.problems.map((p) => p.key)).toContain('bind.missingParameter')
  })
})

describe("variabili con parametri nell'editor", () => {
  it('colora nome, due punti e parametri', async () => {
    const { highlightMarkup } = await import('../markupHighlight')
    const src = 'Fai {scambio:3:1}'
    const parts = highlightMarkup(src).map((p) => [src.slice(p.from, p.to), p.kind])
    expect(parts).toEqual([
      ['{', 'punct'],
      ['scambio', 'ref'],
      [':', 'punct'],
      ['3', 'value'],
      [':', 'punct'],
      ['1', 'value'],
      ['}', 'punct']
    ])
  })

  it('i parametri con spazi non sono attributi di immagine', async () => {
    const { markupProblems } = await import('../markup')
    expect(markupProblems('{cerca:spada di fuoco}')).toEqual([])
  })

  it('i suggerimenti propongono raccogli: per le variabili con parametri', async () => {
    const { suggestAt } = await import('../markupHelp')
    const r = suggestAt('{racc', 5, { fields: [], assets: [], styles: [], variables })
    expect(r?.items[0]).toMatchObject({ label: 'raccogli:…', insert: 'raccogli:' })
  })
})

describe('rinomina', () => {
  it('aggiorna i richiami con parametri', async () => {
    const { renameInText } = await import('../rename')
    expect(
      renameInText(
        '{raccogli:2} {raccogli:{forza}} {raccogliere:1}',
        'variable',
        'raccogli',
        'pesca'
      )
    ).toBe('{pesca:2} {pesca:{forza}} {raccogliere:1}')
  })
})

describe('variabili con nomi di sole cifre', () => {
  it('nel testo di una variabile {1} resta un parametro', () => {
    const vars: Variables = { ...variables, '1': { type: 'text', text: 'uno' } }
    const f = variableFields(vars)
    expect(substituteFields('{raccogli:2}', f)).toBe('[Raccogli 2]{.keyword}: pesca 2 carte')
    expect(substituteFields('{1}', f)).toBe('uno')
  })

  it('un nome nuovo non può essere di sole cifre', async () => {
    const { isValidVariableName } = await import('../variables')
    expect(isValidVariableName('1')).toBe(false)
    expect(isValidVariableName('d6')).toBe(true)
  })
})

describe('variabili di testo nei testi richiamati', () => {
  const vars: Variables = {
    pt: { type: 'text', text: '[{1}]{bg=circle}' },
    coppia: { type: 'text', text: '[AB]{color=#C00000}' },
    stellina: { type: 'image', src: 'icons/stella' },
    testo_var: { type: 'text', text: 'V: {pt:2} {coppia} {stellina}' },
    testo_par: { type: 'text', text: 'P: {pt:2} {coppia} {stellina}{1|}' }
  }
  const t = normalizeTemplate({
    name: 't',
    front: [
      { type: 'text', name: 'A', text: 'A: {pt:2} {coppia} {stellina}' },
      { type: 'text', name: 'B', text: '{A}' },
      { type: 'text', name: 'C', text: '{testo_var}' },
      { type: 'text', name: 'D', text: '{testo_par:x}' }
    ]
  })
  const bound = bindCard(t, rowToCard([], []), {
    variables: vars,
    assets: ['icons/stella.svg'],
    styles: {}
  })
  const text = (i: number): string => (bound.template.front[i] as TextLayer).text

  it('espande le variabili nel livello richiamato con {A}', () => {
    expect(text(0)).toBe('A: [2]{bg=circle} [AB]{color=#C00000} {stellina}')
    expect(text(1)).toBe(text(0))
  })

  it('espande le variabili con parametri in una variabile richiamata senza parametri', () => {
    expect(text(2)).toBe('V: [2]{bg=circle} [AB]{color=#C00000} {stellina}')
    expect(text(3)).toBe('P: [2]{bg=circle} [AB]{color=#C00000} {stellina}')
  })

  it('il controllo non segnala {pt:2} come campo sconosciuto', () => {
    expect(bound.problems).toEqual([])
  })
})

describe('parametri con nome', () => {
  const named: Variables = {
    scambia: { type: 'text', text: 'Dai {dai}, ricevi {ricevi}', params: ['dai', 'ricevi'] },
    pesca: {
      type: 'text',
      text: 'prendi {quante} {quante|una carta|{quante} carte|niente}',
      params: ['quante']
    },
    // un campo o una variabile con lo stesso nome non conta: nel testo vince il parametro
    dai: { type: 'value', value: 'NO' },
    doppio: { type: 'text', text: '{scambia:ricevi={n}:dai=1}', params: ['n'] }
  }
  const f = { ...variableFields(named), forza: '3' }

  it('in ordine o per nome, in qualsiasi ordine, è la stessa cosa', () => {
    expect(substituteFields('{scambia:1:2}', f)).toBe('Dai 1, ricevi 2')
    expect(substituteFields('{scambia:dai=1:ricevi=2}', f)).toBe('Dai 1, ricevi 2')
    expect(substituteFields('{scambia:ricevi=2:dai=1}', f)).toBe('Dai 1, ricevi 2')
    expect(substituteFields('{scambia: ricevi = 2 : dai=1}', f)).toBe('Dai 1, ricevi 2')
  })

  it('gli argomenti senza nome riempiono i posti liberi in ordine', () => {
    expect(substituteFields('{scambia:ricevi=2:1}', f)).toBe('Dai 1, ricevi 2')
  })

  it('il plurale e un campo come argomento', () => {
    expect(substituteFields('{pesca:quante=1}', f)).toBe('prendi 1 una carta')
    expect(substituteFields('{pesca:quante={forza}}', f)).toBe('prendi 3 3 carte')
    expect(substituteFields('{pesca:0}', f)).toBe('prendi 0 niente')
  })

  it('richiama altre variabili con nome', () => {
    expect(substituteFields('{doppio:n=5}', f)).toBe('Dai 1, ricevi 5')
  })

  it('un nome che la variabile non ha è un argomento come un altro', () => {
    expect(substituteFields('{pesca:x=1}', f)).toBe('prendi x=1 x=1 carte')
  })

  it('segnala il parametro mancante con il suo nome', () => {
    const missing: string[] = []
    substituteFields('{scambia:dai=1}', f, {}, (n, p) => missing.push(`${n}.${p}`))
    expect(missing).toEqual(['scambia.ricevi'])
  })
})
