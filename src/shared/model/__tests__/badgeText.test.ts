import { describe, expect, it } from 'vitest'
import { isBadgeText, variableKind } from '../variables'

describe('testo con sfondo come icona', () => {
  it('riconosce un numero sopra un’immagine', () => {
    expect(isBadgeText({ type: 'text', text: '[{n}]{bg=oro color=white}', params: ['n'] })).toBe(
      true
    )
    expect(isBadgeText({ type: 'text', text: ' [3]{color=white bg=circle} ' })).toBe(true)
    expect(variableKind({ type: 'text', text: '[{n}]{bg=oro}' })).toBe('image')
  })
  it('un testo qualsiasi resta un testo', () => {
    expect(isBadgeText({ type: 'text', text: 'Paga [3]{bg=oro}' })).toBe(false)
    expect(isBadgeText({ type: 'text', text: '[3]{color=red}' })).toBe(false)
    expect(variableKind({ type: 'text', text: 'ciao' })).toBe('text')
    expect(variableKind({ type: 'image', src: 'a.png' })).toBe('image')
  })
})
