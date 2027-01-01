import { describe, expect, it } from 'vitest'
import {
  cleanLexicon,
  lexiconFindings,
  oneTypoApart,
  plainText,
  projectTexts,
  type ProjectText
} from '../lexicon'

const card = (row: number, text: string): ProjectText => ({
  place: { kind: 'card', set: 'Cards', row, field: 'text' },
  text
})

describe('plainText', () => {
  it('drops variables, code blocks, comments and marks', () => {
    const out = plainText(
      'Draw {coin} **two** cards <!-- box -->\n```setup\ncard A 1,1\n```\n[rare]{.gold}'
    )
    expect(out).not.toMatch(/coin|setup|box|gold/)
    expect(out).toMatch(/Draw/)
    expect(out).toMatch(/two/)
    expect(out).toMatch(/rare/)
  })
})

describe('projectTexts', () => {
  const sets = [
    {
      name: 'Cards',
      data: {
        name: 'Cards',
        headers: ['name', 'amount', 'art', 'text', 'text@en', 'cost'],
        rows: [['Drago', '2', 'drago.png', 'Scarta una carta.', 'Discard a card.', '=1+2']]
      }
    }
  ]
  it('takes the text cells of the main language and the documents', () => {
    const out = projectTexts(sets, [{ name: 'Rules', text: 'Pesca due carte.' }])
    expect(out.map((x) => x.text)).toEqual(['Drago', 'Scarta una carta.', 'Pesca due carte.'])
    expect(out[1].place).toEqual({ kind: 'card', set: 'Cards', row: 1, field: 'text' })
  })
  it('takes the cells of another language when asked', () => {
    expect(projectTexts(sets, [], 'en').map((x) => x.text)).toEqual(['Discard a card.'])
  })
})

describe('lexiconFindings', () => {
  it('finds a word the lexicon says not to use', () => {
    const out = lexiconFindings(
      [
        card(1, 'Scarta una carta.'),
        card(2, 'Poi elimina una carta.'),
        card(3, 'Scarta due carte.')
      ],
      [{ term: 'scarta', avoid: ['elimina'] }]
    )
    const f = out.find((x) => x.kind === 'avoid')!
    expect(f.term).toBe('scarta')
    expect(f.other).toBe('elimina')
    expect(f.termCount).toBe(2)
    expect(f.uses).toHaveLength(1)
    expect(f.uses[0].place).toEqual({ kind: 'card', set: 'Cards', row: 2, field: 'text' })
  })
  it('finds a word written with and without a capital inside a sentence', () => {
    const out = lexiconFindings([
      card(1, 'Guadagni 2 Mana per turno.'),
      card(2, 'Spendi 1 Mana e pesca.'),
      card(3, 'Mana in più: spendi 1 mana.')
    ])
    const f = out.find((x) => x.kind === 'case')!
    expect(f.term).toBe('Mana')
    expect(f.other).toBe('mana')
    expect(f.termCount).toBe(2)
    expect(f.uses).toHaveLength(1)
  })
  it('does not count the capital at the start of a sentence', () => {
    const out = lexiconFindings([
      card(1, 'Pesca una carta. Pesca ancora.'),
      card(2, 'Poi pesca due carte.')
    ])
    expect(out.filter((x) => x.kind === 'case')).toHaveLength(0)
  })
  it('finds a rare word one typo away from a common one, but not a plural', () => {
    const out = lexiconFindings([
      card(1, 'Il mercante compra. Un mercante vende.'),
      card(2, 'Ogni mercante paga. I mercanti pagano.'),
      card(3, 'Il mercnate arriva.')
    ])
    const near = out.filter((x) => x.kind === 'near')
    expect(near).toHaveLength(1)
    expect(near[0].term).toBe('mercante')
    expect(near[0].other).toBe('mercnate')
  })
  it('leaves alone function words that look alike', () => {
    const out = lexiconFindings([
      card(1, 'Il costo della carta. Il bordo della plancia. Il retro della tessera.'),
      card(2, 'Pesca dalla riserva.')
    ])
    expect(out.filter((x) => x.kind === 'near')).toHaveLength(0)
  })
  it('does not read a capital at the start of a sentence, a line or a table cell', () => {
    const out = lexiconFindings([
      card(1, 'Prendi una gemma. Gemma rossa vale due.'),
      card(2, 'Scarta una gemma.\nGemma blu: pesca.'),
      card(3, '| Gemma | valore |\n| --- | --- |\n| una gemma | 2 |')
    ])
    expect(out.filter((x) => x.kind === 'case')).toHaveLength(0)
  })
  it('gives the words around each use and a few uses of the other form', () => {
    const out = lexiconFindings([
      card(1, 'Prendi una gemma dalla riserva.'),
      card(2, 'Scarta una gemma e poi una Gemma rossa.'),
      card(3, 'Ogni gemma vale un punto.')
    ])
    const f = out.find((x) => x.kind === 'case')!
    expect(f.other).toBe('Gemma')
    expect(f.uses[0]).toMatchObject({
      before: 'Scarta una gemma e poi una ',
      word: 'Gemma',
      after: ' rossa.'
    })
    expect(f.termUses.map((u) => u.word)).toEqual(['gemma', 'gemma', 'gemma'])
  })
  it('keeps asking for the capital the lexicon chose', () => {
    const out = lexiconFindings(
      [card(1, 'Hai 2 Mana e poi 1 mana.'), card(2, 'Spendi Mana.')],
      [{ term: 'Mana', avoid: [] }]
    )
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ kind: 'avoid', term: 'Mana', other: 'mana', termCount: 2 })
  })
  it('leaves alone a word that is fine both ways', () => {
    const out = lexiconFindings(
      [card(1, 'Hai 2 Mana e poi 1 mana.'), card(2, 'Spendi Mana.')],
      [{ term: 'Mana', avoid: [], anyCase: true }]
    )
    expect(out).toHaveLength(0)
  })
})

describe('oneTypoApart', () => {
  it('knows a changed, missing, extra or swapped letter', () => {
    expect(oneTypoApart('mercante', 'mercente')).toBe(true)
    expect(oneTypoApart('mercante', 'mercate')).toBe(true)
    expect(oneTypoApart('mercante', 'mercnate')).toBe(true)
    expect(oneTypoApart('mercante', 'mercato')).toBe(false)
    expect(oneTypoApart('mercante', 'mercante')).toBe(false)
  })
})

describe('cleanLexicon', () => {
  it('drops empty and repeated entries', () => {
    expect(
      cleanLexicon([
        { term: ' scarta ', avoid: ['elimina', ' elimina', 'Scarta', ''] },
        { term: 'Scarta', avoid: [] },
        { term: '', avoid: ['x'] }
      ])
    ).toEqual([{ term: 'scarta', avoid: ['elimina'] }])
  })
})
