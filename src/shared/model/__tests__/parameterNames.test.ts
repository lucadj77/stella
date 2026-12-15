import { describe, expect, it } from 'vitest'
import { renameInDefinitions, renameInText } from '../rename'
import { followProjectChanges } from '../docRefs'
import {
  numberParameters,
  renameParameter,
  renamedParameters,
  variableFields,
  type Variables
} from '../variables'
import { placeArguments, substituteFields } from '../bind'
import { suggestAt } from '../markupHelp'
import { looksLikeAttrs, markupProblems } from '../markup'

describe('nomi dei parametri', () => {
  it('nel testo diventano numeri, anche nelle forme', () => {
    expect(numberParameters('{dai} {dai|una|{dai} carte} {altro} \\{dai}', ['dai'])).toBe(
      '{1} {1|una|{1} carte} {altro} \\{dai}'
    )
  })

  it('si rinominano nel testo della variabile', () => {
    expect(renameParameter('{dai} {dai|una|{dai} carte} {daino}', 'dai', 'offri')).toBe(
      '{offri} {offri|una|{offri} carte} {daino}'
    )
  })

  it('mette gli argomenti al loro posto', () => {
    expect(placeArguments(['ricevi=2', '1'], ['dai', 'ricevi'])).toEqual(['1', '2'])
    expect(placeArguments(['a=b'], [])).toEqual(['a=b'])
  })

  it('riconosce un parametro rinominato', () => {
    const a = { type: 'text' as const, text: '', params: ['dai', 'ricevi'] }
    expect(renamedParameters(a, { ...a, params: ['offri', 'ricevi'] })).toEqual([['dai', 'offri']])
    expect(renamedParameters(a, { ...a, params: ['dai'] })).toEqual([])
  })

  it('rinominare un parametro cambia i richiami con il nome', () => {
    const from = 'scambia:dai'
    const to = 'scambia:offri'
    expect(
      renameInText('{scambia:dai=3:ricevi=1} {scambia:3:1} {altra:dai=2}', 'parameter', from, to)
    ).toBe('{scambia:offri=3:ricevi=1} {scambia:3:1} {altra:dai=2}')
    expect(renameInText('{scambia: dai = {forza} : ricevi=a\\:b}', 'parameter', from, to)).toBe(
      '{scambia: offri = {forza} : ricevi=a\\:b}'
    )
    const vars: Variables = {
      x: { type: 'text', text: '{scambia:dai=1}', texts: { en: '{scambia:dai=2}' } }
    }
    const out = renameInDefinitions(vars, { s: 'color=dai' }, 'parameter', from, to)
    expect(out.variables.x).toEqual({
      type: 'text',
      text: '{scambia:offri=1}',
      texts: { en: '{scambia:offri=2}' }
    })
    expect(out.styles.s).toBe('color=dai')
  })

  it('i documenti seguono il parametro rinominato', () => {
    const before = {
      sets: [],
      templates: [],
      variables: { scambia: { type: 'text', text: '{dai}', params: ['dai'] } }
    }
    const after = {
      ...before,
      variables: { scambia: { type: 'text', text: '{offri}', params: ['offri'] } }
    }
    expect(followProjectChanges('Testo {scambia:dai=2}', before, after).text).toBe(
      'Testo {scambia:offri=2}'
    )
  })

  it('dopo {scambia: si propongono i parametri non ancora scritti', () => {
    const variables: Variables = {
      scambia: { type: 'text', text: '{dai} {ricevi}', params: ['dai', 'ricevi'] }
    }
    const text = '{scambia:dai=1:'
    const r = suggestAt(text, text.length, { fields: [], assets: [], variables, styles: [] })
    expect(r?.items.map((i) => i.label)).toEqual(['ricevi='])
  })
})

describe('richiamo con nomi a inizio riga', () => {
  it('non è preso per attributi del paragrafo', () => {
    expect(looksLikeAttrs('scambio:q1=1:m1=acqua:q2=2:m2=titanio')).toBe(false)
    expect(looksLikeAttrs('.flavor center')).toBe(true)
    expect(markupProblems('{scambio:q1=1:m1=acqua}')).toEqual([])
  })
})

describe('separatori e virgolette', () => {
  const vars: Variables = {
    scambia: { type: 'text', text: 'Dai {dai}, ricevi {ricevi}', params: ['dai', 'ricevi'] },
    vecchia: { type: 'text', text: '{1}|{2}' }
  }
  const f = variableFields(vars)

  it('il punto e virgola divide come i due punti', () => {
    expect(substituteFields('{scambia:3;1}', f)).toBe('Dai 3, ricevi 1')
    expect(substituteFields('{scambia:ricevi=1; dai=3}', f)).toBe('Dai 3, ricevi 1')
    expect(substituteFields('{vecchia:a;b}', f)).toBe('a|b')
  })

  it('uno spazio divide solo prima di un argomento con il nome di un parametro', () => {
    expect(substituteFields('{scambia:dai=3 legno ricevi=1 pietra}', f)).toBe(
      'Dai 3 legno, ricevi 1 pietra'
    )
    expect(substituteFields('{vecchia:due parole:x}', f)).toBe('due parole|x')
  })

  it('le virgolette tengono insieme un argomento', () => {
    expect(substituteFields('{scambia:"a:b";"c; d"}', f)).toBe('Dai a:b, ricevi c; d')
    expect(substituteFields('{scambia:dai="x ricevi=2":ricevi=1}', f)).toBe(
      'Dai x ricevi=2, ricevi 1'
    )
    // tutto tra virgolette non ha nome: va in ordine
    expect(substituteFields('{scambia:"ricevi=2":5}', f)).toBe('Dai ricevi=2, ricevi 5')
    expect(substituteFields('{scambia:“a:b”:c}', f)).toBe('Dai a:b, ricevi c')
    expect(substituteFields('{vecchia:a\\;b:c}', f)).toBe('a;b|c')
  })

  it('la rinomina trova gli argomenti divisi da ; e spazi', () => {
    expect(
      renameInText(
        '{scambia:ricevi=1; dai=3} {scambia:ricevi=1 dai=2}',
        'parameter',
        'scambia:dai',
        'scambia:offri'
      )
    ).toBe('{scambia:ricevi=1; offri=3} {scambia:ricevi=1 offri=2}')
    expect(
      renameInText('{scambia:ricevi="dai=1"}', 'parameter', 'scambia:dai', 'scambia:offri')
    ).toBe('{scambia:ricevi="dai=1"}')
  })

  it('i suggerimenti dopo ; e dopo uno spazio', () => {
    const ctx = { fields: [], assets: [], variables: vars, styles: [] }
    const a = 'x {scambia:dai=1;'
    expect(suggestAt(a, a.length, ctx)?.items.map((i) => i.label)).toEqual(['ricevi='])
    const b = 'x {scambia:dai=1 ri'
    expect(suggestAt(b, b.length, ctx)?.items.map((i) => i.label)).toEqual(['ricevi='])
    const c = 'x {scambia:dai=1 '
    expect(suggestAt(c, c.length, ctx)?.items ?? []).toEqual([])
  })
})

describe('richiamo con un campo come argomento', () => {
  it('{colpo:forza={forza}} prende il valore del campo della carta', () => {
    const vars: Variables = {
      colpo: { type: 'text', text: 'Colpisce con forza {forza}', params: ['forza'] }
    }
    const fields = { ...variableFields(vars), forza: '3' }
    expect(substituteFields('A {colpo:forza={forza}} B', fields)).toBe('A Colpisce con forza 3 B')
  })
})

describe('valori base dei parametri', () => {
  const vars: Variables = {
    scambia: {
      type: 'text',
      text: 'Dai {dai}, ricevi {ricevi}',
      params: ['dai', 'ricevi'],
      defaults: { ricevi: '1' }
    }
  }
  it('valgono quando il richiamo non dà il parametro', () => {
    const fields = variableFields(vars)
    expect(substituteFields('{scambia:dai=3}', fields)).toBe('Dai 3, ricevi 1')
    expect(substituteFields('{scambia:3:2}', fields)).toBe('Dai 3, ricevi 2')
    expect(substituteFields('{scambia:ricevi=4}', fields)).toBe('Dai , ricevi 4')
  })

  it('valgono anche per le icone composte', async () => {
    const { iconArguments } = await import('../iconLayers')
    const v = {
      type: 'image' as const,
      src: '',
      params: ['n', 'colore'],
      defaults: { colore: 'oro' },
      layers: { width: 10, height: 10, layers: [] }
    }
    expect(iconArguments(v, 'n=3')).toEqual({ n: '3', colore: 'oro' })
    expect(iconArguments(v, 'colore=rosso')).toEqual({ n: '', colore: 'rosso' })
  })
})
