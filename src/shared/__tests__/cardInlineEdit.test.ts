import { describe, expect, it } from 'vitest'
import { hasFlag, withAlign, withFlag, withParaAttrs } from '../model/cardInlineEdit'

describe('paragrafo e testo che non si spezza dalla barra', () => {
  it('cambia gli attributi del paragrafo tenendo elenco e stile', () => {
    expect(withParaAttrs('', (a) => withAlign(a, 'center'))).toBe('{center} ')
    expect(withParaAttrs('{.flavor right} - ', (a) => withAlign(a, 'justify'))).toBe(
      '{.flavor justify} - '
    )
    expect(withParaAttrs('{center} ', (a) => withAlign(a, 'left'))).toBe('')
    expect(withParaAttrs('{center} ', (a) => `${a} balance`)).toBe('{center balance} ')
  })
  it('mette e toglie nowrap', () => {
    expect(withFlag(null, 'nowrap', true)).toBe('nowrap')
    expect(withFlag('color=red nowrap', 'nowrap', false)).toBe('color=red')
    expect(hasFlag('color=red nowrap', 'nowrap')).toBe(true)
  })
})
