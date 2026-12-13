import { describe, expect, it } from 'vitest'
import { renameInDefinitions, renameInText } from '../rename'
import { followProjectChanges } from '../docRefs'
import { numberParameters, renameParameter, renamedParameters, type Variables } from '../variables'
import { placeArguments } from '../bind'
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
