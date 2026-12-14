import { describe, expect, it } from 'vitest'
import {
  distance,
  normalize,
  searchEntries,
  stem,
  wordMatch,
  type SearchEntry
} from '../commandSearch'

const entries: SearchEntry[] = [
  {
    id: 'export',
    kind: 'function',
    title: 'Esporta…',
    keywords: 'PDF immagini stampare impaginare'
  },
  { id: 'newSet', kind: 'function', title: 'Nuovo set', keywords: 'aggiungere carte componente' },
  {
    id: 'newTemplate',
    kind: 'function',
    title: 'Nuovo template',
    keywords: 'creare aspetto carta'
  },
  {
    id: 'images',
    kind: 'function',
    title: 'Gestisci le immagini',
    keywords: 'aggiungere immagine'
  },
  { id: 'backup', kind: 'function', title: 'Copia di sicurezza', where: 'Progetto › Sicurezza' },
  { id: 'g1', kind: 'guide', title: 'Esportare un documento', where: 'Guida · Documenti' },
  { id: 'v1', kind: 'video', title: 'Il tuo primo componente da zero', where: 'Video 2' }
]
const ids = (q: string): string[] => searchEntries(entries, q).map((h) => h.entry.id)

describe('normalize, stem, distance', () => {
  it('toglie accenti, maiuscole e punteggiatura', () => {
    expect(normalize('  Più Età… «Carte»!')).toBe('piu eta carte')
  })
  it('avvicina singolare e plurale', () => {
    expect(stem('carte')).toBe(stem('carta'))
    expect(stem('immagini')).toBe(stem('immagine'))
    expect(stem('images')).toBe(stem('image'))
    expect(stem('pdf')).toBe('pdf')
  })
  it('conta i refusi e si ferma oltre il massimo', () => {
    expect(distance('esporta', 'esprta', 2)).toBe(1)
    expect(distance('template', 'tempalte', 2)).toBe(1)
    expect(distance('carta', 'documento', 2)).toBe(3)
  })
})

describe('wordMatch', () => {
  it('ordina uguale, inizio, radice, refuso', () => {
    expect(wordMatch('set', 'set')).toBe(4)
    expect(wordMatch('esp', 'esporta')).toBe(3)
    expect(wordMatch('carte', 'carta')).toBe(2)
    expect(wordMatch('tempalte', 'template')).toBe(1)
    expect(wordMatch('esprta', 'esportare')).toBe(1)
    expect(wordMatch('set', 'sei')).toBe(0)
    expect(wordMatch('dadi', 'dati')).toBe(0)
    expect(wordMatch('dado', 'carta')).toBe(0)
  })
})

describe('searchEntries', () => {
  it('senza parole non trova nulla', () => {
    expect(ids('  ')).toEqual([])
  })
  it('trova nel titolo prima che nelle altre parole', () => {
    expect(ids('esporta')).toEqual(['export', 'g1'])
    expect(ids('immagini')[0]).toBe('images')
    expect(ids('immagini')).toContain('export')
  })
  it('vuole tutte le parole cercate', () => {
    expect(ids('nuovo template')).toEqual(['newTemplate'])
    expect(ids('nuovo dado')).toEqual([])
  })
  it('trova con le parole del gruppo di prova', () => {
    expect(ids('aggiungere immagine')[0]).toBe('images')
    expect(ids('creare nuovo template carta')).toEqual(['newTemplate'])
    expect(ids('impaginare pdf')).toEqual(['export'])
  })
  it('tollera refusi, accenti e maiuscole', () => {
    expect(ids('ESPRTA')).toContain('export')
    expect(ids('tempalte')).toEqual(['newTemplate'])
    expect(ids('sicurezza')).toEqual(['backup'])
  })
  it('rispetta il limite', () => {
    expect(searchEntries(entries, 'nuovo', 1)).toHaveLength(1)
  })
})
