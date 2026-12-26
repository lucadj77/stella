import { describe, expect, it as test } from 'vitest'
import { en, type MessageKey } from '../i18n/en'
import { it } from '../i18n/it'
import { fr } from '../i18n/fr'
import { es } from '../i18n/es'
import { de } from '../i18n/de'
import { isSingular } from '../i18n/context'
import { platformKeys } from '../../../shared/keys'

// Ogni lingua dell'interfaccia ha tutte le chiavi dell'inglese. Le traduzioni fatte dall'inglese
// hanno anche gli stessi segnaposto; l'italiano no, perché i suoi esempi sono in italiano ({nome})
const DICTIONARIES: Record<string, Record<MessageKey, string>> = { it, fr, es, de }
const FROM_ENGLISH = new Set(['fr', 'es', 'de'])
const BRACE_TEXTS = new Set<string>(['markup.unclosedBrace', 'app.markdownTypingHint'])

const placeholders = (s: string): string =>
  (s.match(/\{[^{}]*\}/g) ?? [])
    .map((p) => p.replace(/^\{(\w+):.*\}$/, '{$1:plural}'))
    .sort()
    .join(' ')

describe('interface languages', () => {
  for (const [lang, dict] of Object.entries(DICTIONARIES)) {
    test(`${lang} has every key with the same placeholders`, () => {
      const wrong = (Object.keys(en) as MessageKey[]).filter(
        (k) =>
          typeof dict[k] !== 'string' ||
          // testi che parlano di graffe ({nome} tradotto) non hanno segnaposto da confrontare
          (FROM_ENGLISH.has(lang) &&
            !BRACE_TEXTS.has(k) &&
            placeholders(dict[k]) !== placeholders(en[k]))
      )
      expect(wrong).toEqual([])
      expect(Object.keys(dict).filter((k) => !(k in en))).toEqual([])
    })
  }
  test('French uses the singular for 0 and 1', () => {
    expect(isSingular(0, 'fr')).toBe(true)
    expect(isSingular(1, 'fr')).toBe(true)
    expect(isSingular(2, 'fr')).toBe(false)
    expect(isSingular(0, 'en')).toBe(false)
  })
  test('shortcut pairs in French keep the system form only', () => {
    expect(platformKeys('⌘C et ⌘V / Ctrl+C et Ctrl+V', false, 'fr')).toBe('Ctrl+C et Ctrl+V')
    expect(platformKeys('⌘C et ⌘V / Ctrl+C et Ctrl+V', true, 'fr')).toBe('⌘C et ⌘V')
    expect(platformKeys('⇧⌘Z, ⌫', false, 'fr')).toBe('Ctrl+Maj+Z, Suppr')
    expect(platformKeys('⇧⌘Z, ⌫', false, 'de')).toBe('Strg+Umschalt+Z, Entf')
    expect(platformKeys('⌘S / Ctrl+S', false, 'de')).toBe('Strg+S')
  })
})
