import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { LIBRARY_EXAMPLES, libraryExample, libraryLanguage, libraryNote } from '../exampleLibrary'

const ROOT = join(__dirname, '..', '..', '..', 'resources', 'library')

describe('libreria di esempi', () => {
  it('usa la copia italiana solo per l’italiano', () => {
    expect(libraryLanguage('it')).toBe('it')
    expect(libraryLanguage('en')).toBe('en')
    expect(libraryLanguage('fr')).toBe('en')
    expect(libraryLanguage(undefined)).toBe('en')
    expect(libraryNote('it')).toBe('Come è fatto')
    expect(libraryNote('de')).toBe("How it's made")
  })

  it('trova un esempio per nome, senza badare alle maiuscole', () => {
    expect(libraryExample('Poker-Deck')?.id).toBe('poker-deck')
    expect(libraryExample('nope')).toBeUndefined()
  })

  for (const e of LIBRARY_EXAMPLES)
    it(`${e.id}: due copie, ognuna con la sua lingua principale, le due note e l’anteprima`, () => {
      expect(existsSync(join(ROOT, 'previews', `${e.id}.png`))).toBe(true)
      for (const lang of ['en', 'it'] as const) {
        const dir = join(ROOT, lang, e.id)
        const project = JSON.parse(readFileSync(join(dir, 'stella.json'), 'utf8')) as {
          languages: string[]
        }
        expect(project.languages[0]).toBe(lang)
        expect(existsSync(join(dir, 'notes', "How it's made.md"))).toBe(true)
        expect(existsSync(join(dir, 'notes', 'Come è fatto.md'))).toBe(true)
      }
    })
})
