import { describe, expect, it } from 'vitest'
import { isGenericFont, markupFonts } from '../fonts'
import { leadingAttrs } from '../document'

describe('markupFonts', () => {
  it('trova i font scritti nel markup e negli stili', () => {
    const styles = { title: 'font=Cinzel size=+2', big: '.title' }
    expect(markupFonts('[Hi]{font=Open_Sans} and [there]{.big}', styles).sort()).toEqual([
      'Cinzel',
      'Open Sans'
    ])
  })

  it('negli stili il trattino basso del nome di una variabile resta tale', () => {
    const styles = { titolo: 'font={font_titoli} color=#822D08' }
    const variables = { font_titoli: { type: 'text' as const, text: 'Open Sans' } }
    expect(markupFonts('## [Scopo]{.titolo}', styles, variables)).toEqual(['Open Sans'])
  })

  it('font={variabile} negli attributi del paragrafo', () => {
    const variables = { font_titoli: { type: 'text' as const, text: 'Vollkorn' } }
    expect(markupFonts('{font={font_titoli} center} Testo', {}, variables)).toEqual(['Vollkorn'])
  })

  it('senza markup non trova nulla', () => {
    expect(markupFonts('**bold** text')).toEqual([])
  })
})

describe('isGenericFont', () => {
  it('riconosce le famiglie generiche del CSS', () => {
    expect(isGenericFont(' Serif ')).toBe(true)
    expect(isGenericFont('Nunito')).toBe(false)
  })
})

describe('leadingAttrs', () => {
  it('riconosce gli attributi del paragrafo con una variabile tra graffe', () => {
    expect(leadingAttrs('{font={font_titoli} center} Testo')).toEqual({
      text: '[Testo]{font={font_titoli}}',
      align: 'center'
    })
  })
})
