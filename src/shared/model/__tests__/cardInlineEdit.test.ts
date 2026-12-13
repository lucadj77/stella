import { describe, expect, it } from 'vitest'
import {
  attrStyles,
  attrValue,
  cardLines,
  linesText,
  nameFromImage,
  numbersIn,
  numbersToParams,
  nextPrefix,
  prefixInfo,
  refOf,
  textVariableCall,
  withAttr,
  withStyle
} from '../cardInlineEdit'

const same = (text: string): string => linesText(cardLines(text))

describe('cardLines e linesText', () => {
  it('rileggono il testo com’era', () => {
    for (const text of [
      'Quando attacchi, **pesca** {pesca:2} e guadagna {moneta*2}.',
      'Prima riga\nSeconda riga',
      '{.flavor} Il castello non cadrà stanotte.',
      '{center} *Corsivo* e [parola]{.keyword}',
      '# Titolo\n- prima voce\n- seconda voce',
      '1. uno\n2. due',
      '> una nota',
      'continua \\\nsotto',
      '---',
      '',
      'a\n\nb',
      '{scambia:dai=1:ricevi=2} subito'
    ])
      expect(same(text)).toBe(text)
  })

  it('tengono da parte l’inizio della riga e il "\\" in fondo', () => {
    const [a, b] = cardLines('{.flavor center} - voce \\\nfine')
    expect(a.prefix).toBe('{.flavor center} - ')
    expect(a.suffix).toBe('\\')
    expect(b.prefix).toBe('')
  })

  it('un richiamo a inizio riga resta un gettone, non attributi', () => {
    const [l] = cardLines('{scambia:dai=1} ora')
    expect(l.prefix).toBe('')
    expect(l.nodes[0]).toEqual({ t: 'atom', raw: '{scambia:dai=1}' })
  })

  it('il testo scritto a inizio riga non diventa un titolo o un elenco', () => {
    expect(linesText([{ prefix: '', nodes: [{ t: 'text', text: '# no' }], suffix: '' }])).toBe(
      '\\# no'
    )
    // dopo il segno di un elenco non serve
    expect(linesText([{ prefix: '- ', nodes: [{ t: 'text', text: '# sì' }], suffix: '' }])).toBe(
      '- # sì'
    )
  })
})

describe('parte iniziale delle righe', () => {
  it('dice che cosa è', () => {
    expect(prefixInfo('{.flavor} ')).toEqual({ attrs: '.flavor', block: null })
    expect(prefixInfo('# ').block).toBe('h1')
    expect(prefixInfo('## ').block).toBe('h2')
    expect(prefixInfo('> ').block).toBe('note')
    expect(prefixInfo('{center} - ')).toEqual({ attrs: 'center', block: 'bullet' })
    expect(prefixInfo('3. ')).toEqual({ attrs: '', block: 'number', number: '3' })
    expect(prefixInfo('---').block).toBe('rule')
  })

  it('un elenco continua andando a capo', () => {
    expect(nextPrefix('- ')).toBe('- ')
    expect(nextPrefix('{center} 2. ')).toBe('3. ')
    expect(nextPrefix('{.flavor} ')).toBe('')
    expect(nextPrefix('# ')).toBe('')
  })
})

describe('attributi di una porzione', () => {
  it('cambia il colore e lo stile tenendo il resto', () => {
    expect(withAttr(null, 'color', 'red')).toBe('color=red')
    expect(withAttr('.keyword color=red', 'color', '#00f')).toBe('.keyword color=#00f')
    expect(withAttr('color=red', 'color', null)).toBeNull()
    expect(withStyle('.a size=+2', 'b')).toBe('.b size=+2')
    expect(withStyle('.a', null)).toBeNull()
    expect(attrValue('.a color=blu', 'color')).toBe('blu')
    expect(attrStyles('.a .b bold')).toEqual(['a', 'b'])
  })
})

describe('refOf', () => {
  it('legge il nome richiamato', () => {
    expect(refOf('{moneta}')).toEqual({ name: 'moneta', rest: '' })
    expect(refOf('{pesca:quante=2}')).toEqual({ name: 'pesca', rest: ':quante=2' })
    expect(refOf('{moneta*2}')).toEqual({ name: 'moneta', rest: '*2' })
    expect(refOf('![](x.png)')).toBeNull()
  })
})

describe('creare dal pannello', () => {
  it("ricava il nome di una nuova icona dall'immagine", () => {
    const taken = (n: string): boolean => n === 'spada'
    expect(nameFromImage('icons/Spada lunga.png', taken)).toBe('Spada_lunga')
    expect(nameFromImage('spada.svg', taken)).toBe('spada2')
    expect(nameFromImage('12.png', taken)).toBe('')
  })

  it('i campi del testo scelto diventano parametri del richiamo', () => {
    expect(
      textVariableCall('colpo', 'Colpisce con {forza} e {forza|un dado|dadi}', ['forza', 'nome'])
    ).toEqual({
      params: ['forza'],
      call: '{colpo:forza={forza}}'
    })
    expect(textVariableCall('t', '**Pesca** \\{forza}', ['forza'])).toEqual({
      params: [],
      call: '{t}'
    })
  })
})

describe('numeri che diventano parametri', () => {
  it('trova i numeri fuori dalle graffe', () => {
    const text = '[3]{bg=moneta stroke=black/0.3 weight=800} e {spada*2} x2 1,5'
    expect(numbersIn(text).map((n) => n.value)).toEqual(['3', '1,5'])
  })

  it('mette i parametri al posto dei numeri scelti e li passa nel richiamo', () => {
    const text = '[3]{bg=moneta color=white}'
    const [n] = numbersIn(text)
    const out = numbersToParams(text, [{ ...n, name: 'n' }])
    expect(out).toBe('[{n}]{bg=moneta color=white}')
    expect(textVariableCall('soldi', out, ['forza'], { n: '3' })).toEqual({
      params: ['n'],
      call: '{soldi:n=3}'
    })
  })
})
